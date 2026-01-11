import * as vscode from 'vscode';
import { TranslationServiceFactory } from '../services';
import { i18n } from '../utils';

/**
 * 翻译选中文本命令处理器
 * 支持编辑器内选中翻译，以及在无选中时使用剪贴板内容
 */
export class TranslateSelectionCommand {
    private factory: TranslationServiceFactory;
    private lastTranslation: { original: string; translated: string } | null = null;

    constructor(factory: TranslationServiceFactory) {
        this.factory = factory;
    }

    /**
     * 注册命令
     */
    register(context: vscode.ExtensionContext): vscode.Disposable {
        return vscode.commands.registerCommand(
            'awesomeCompareTranslation.translateSelection',
            () => this.execute()
        );
    }

    /**
     * 执行翻译
     */
    async execute(): Promise<void> {
        let textToTranslate: string | undefined;
        let isFromClipboard = false;

        // 尝试从编辑器获取选中文本
        const editor = vscode.window.activeTextEditor;
        if (editor) {
            const selection = editor.selection;
            textToTranslate = editor.document.getText(selection);
        }

        // 如果编辑器中没有选中文本，尝试使用剪贴板
        if (!textToTranslate || textToTranslate.trim() === '') {
            textToTranslate = await vscode.env.clipboard.readText();
            isFromClipboard = true;
        }

        // 如果仍然没有文本，显示提示
        if (!textToTranslate || textToTranslate.trim() === '') {
            const action = await vscode.window.showWarningMessage(
                i18n.t('msgNoTextSelected'),
                i18n.t('cmdTranslateClipboard')
            );
            if (action === i18n.t('cmdTranslateClipboard')) {
                await vscode.commands.executeCommand('awesomeCompareTranslation.translateClipboard');
            }
            return;
        }

        try {
            const config = vscode.workspace.getConfiguration('awesomeCompareTranslation');
            const targetLanguage = config.get<string>('targetLanguage', 'zh-CN');
            const sourceLanguage = config.get<string>('sourceLanguage', 'auto');

            // 显示加载提示
            const source = isFromClipboard ? i18n.t('msgFromClipboard') : i18n.t('msgFromSelection');
            const result = await vscode.window.withProgress(
                {
                    location: vscode.ProgressLocation.Notification,
                    title: i18n.t('msgTranslating'),
                    cancellable: false
                },
                async () => {
                    return await this.factory.translateWithCache({
                        text: textToTranslate!,
                        sourceLanguage,
                        targetLanguage
                    });
                }
            );

            // 存储最后的翻译结果（用于 Hover 显示）
            this.lastTranslation = {
                original: textToTranslate,
                translated: result.translatedText
            };

            // 根据文本长度选择显示方式
            if (result.translatedText.length > 100 || textToTranslate.includes('\n')) {
                // 长文本：在新面板中显示（只显示译文）
                await this.showTranslationPanel(result.translatedText);
            } else {
                // 短文本：弹窗显示
                vscode.window.showInformationMessage(result.translatedText);
            }

        } catch (error) {
            const message = error instanceof Error ? error.message : 'Unknown error';
            vscode.window.showErrorMessage(i18n.t('msgTranslationFailed', message));
        }
    }

    /**
     * 在新面板中显示翻译结果（只显示译文）
     */
    private async showTranslationPanel(translated: string): Promise<void> {
        const doc = await vscode.workspace.openTextDocument({
            content: translated,
            language: 'plaintext'
        });

        await vscode.window.showTextDocument(doc, {
            viewColumn: vscode.ViewColumn.Beside,
            preview: true,
            preserveFocus: false
        });
    }

    /**
     * 获取最后的翻译结果
     */
    getLastTranslation(): { original: string; translated: string } | null {
        return this.lastTranslation;
    }
}
