import * as vscode from 'vscode';
import { TranslationServiceFactory } from '../services';
import { i18n } from '../utils';

/**
 * 翻译剪贴板内容命令处理器
 * 用于翻译 VS Code 中任意可选中复制的文本（如扩展介绍、更新日志等）
 */
export class TranslateClipboardCommand {
    private factory: TranslationServiceFactory;

    constructor(factory: TranslationServiceFactory) {
        this.factory = factory;
    }

    /**
     * 注册命令
     */
    register(context: vscode.ExtensionContext): vscode.Disposable {
        return vscode.commands.registerCommand(
            'awesomeCompareTranslation.translateClipboard',
            () => this.execute()
        );
    }

    /**
     * 执行翻译剪贴板内容
     */
    async execute(): Promise<void> {
        try {
            // 读取剪贴板内容
            const clipboardText = await vscode.env.clipboard.readText();

            if (!clipboardText || clipboardText.trim() === '') {
                vscode.window.showWarningMessage(i18n.t('msgNoClipboardContent'));
                return;
            }

            const config = vscode.workspace.getConfiguration('awesomeCompareTranslation');
            const targetLanguage = config.get<string>('targetLanguage', 'zh-CN');
            const sourceLanguage = config.get<string>('sourceLanguage', 'auto');

            // 显示加载提示并翻译
            const result = await vscode.window.withProgress(
                {
                    location: vscode.ProgressLocation.Notification,
                    title: i18n.t('msgTranslatingClipboard'),
                    cancellable: false
                },
                async () => {
                    return await this.factory.translateWithCache({
                        text: clipboardText,
                        sourceLanguage,
                        targetLanguage
                    });
                }
            );

            // 显示翻译结果面板（只显示译文）
            await this.showTranslationPanel(result.translatedText);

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
}
