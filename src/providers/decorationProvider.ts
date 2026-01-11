import * as vscode from 'vscode';
import { TranslationServiceFactory } from '../services';
import { CommentParser, CommentBlock } from '../utils/commentParser';
import { MarkdownParser, MarkdownBlock } from '../utils/markdownParser';
import { i18n } from '../utils';

/**
 * 翻译装饰类型
 */
interface TranslationDecoration {
    range: vscode.Range;
    originalText: string;
    translatedText?: string;
}

/**
 * 对照翻译装饰器
 */
export class CompareTranslationDecorationProvider {
    private factory: TranslationServiceFactory;
    private translationDecorationType: vscode.TextEditorDecorationType;
    private decorations: Map<string, TranslationDecoration[]> = new Map();
    private isEnabled: boolean = false;

    constructor(factory: TranslationServiceFactory) {
        this.factory = factory;
        this.translationDecorationType = this.createTranslationDecorationType();
    }

    /**
     * 创建翻译行装饰类型
     */
    private createTranslationDecorationType(): vscode.TextEditorDecorationType {
        const config = vscode.workspace.getConfiguration('awesomeCompareTranslation.displayStyle');
        const opacity = config.get<number>('opacity', 0.8);
        const color = config.get<string>('color', '');
        
        return vscode.window.createTextEditorDecorationType({
            after: {
                // 在原文后面内联显示，添加左边距分隔
                margin: '0 0 0 2em',
                textDecoration: 'none',
                color: color || new vscode.ThemeColor('editorCodeLens.foreground'),
                fontStyle: 'italic'
            }
        });
    }

    /**
     * 切换对照翻译状态
     */
    async toggle(editor: vscode.TextEditor): Promise<void> {
        this.isEnabled = !this.isEnabled;

        if (this.isEnabled) {
            await this.translateDocument(editor);
        } else {
            this.clearDecorations(editor);
        }
    }

    /**
     * 翻译整个文档
     */
    async translateDocument(editor: vscode.TextEditor): Promise<void> {
        const document = editor.document;
        const text = document.getText();
        const languageId = document.languageId;

        // 解析文本块
        let blocks: { startLine: number; endLine: number; text: string }[];

        if (languageId === 'markdown') {
            blocks = MarkdownParser.parseBlocks(text);
        } else {
            blocks = CommentParser.parseComments(text, languageId);
        }

        if (blocks.length === 0) {
            vscode.window.showInformationMessage(i18n.t('msgNoContent'));
            return;
        }

        // 获取配置
        const config = vscode.workspace.getConfiguration('awesomeCompareTranslation');
        const targetLanguage = config.get<string>('targetLanguage', 'zh-CN');
        const sourceLanguage = config.get<string>('sourceLanguage', 'auto');

        // 批量翻译
        const decorationsArray: vscode.DecorationOptions[] = [];

        await vscode.window.withProgress(
            {
                location: vscode.ProgressLocation.Notification,
                title: i18n.t('msgTranslatingDocument'),
                cancellable: true
            },
            async (progress, token) => {
                const total = blocks.length;
                let completed = 0;

                for (const block of blocks) {
                    if (token.isCancellationRequested) {
                        break;
                    }

                    try {
                        const result = await this.factory.translateWithCache({
                            text: block.text,
                            sourceLanguage,
                            targetLanguage
                        });

                        // 格式化译文，支持多行自动换行
                        const formattedTranslation = this.formatTranslation(
                            document,
                            block,
                            result.translatedText
                        );

                        // 在原文最后一行创建装饰，译文会显示在下方
                        const line = document.lineAt(block.endLine);
                        const range = new vscode.Range(
                            block.endLine,
                            0,
                            block.endLine,
                            line.text.length
                        );

                        decorationsArray.push({
                            range,
                            renderOptions: {
                                after: {
                                    contentText: `📝 ${formattedTranslation}`,
                                    color: new vscode.ThemeColor('editorCodeLens.foreground'),
                                    fontStyle: 'italic'
                                }
                            }
                        });
                    } catch (error) {
                        console.error('翻译失败:', error);
                    }

                    completed++;
                    progress.report({
                        increment: (100 / total),
                        message: `${completed}/${total}`
                    });
                }
            }
        );

        // 应用装饰
        editor.setDecorations(this.translationDecorationType, decorationsArray);

        // 存储装饰信息
        this.decorations.set(document.uri.toString(), 
            decorationsArray.map(d => ({
                range: d.range,
                originalText: '',
                translatedText: (d.renderOptions?.after as any)?.contentText || ''
            }))
        );

        vscode.window.showInformationMessage(i18n.t('msgTranslationComplete', decorationsArray.length));
    }

    /**
     * 格式化译文，支持多行自动换行
     */
    private formatTranslation(
        document: vscode.TextDocument,
        block: { startLine: number; endLine: number; text: string },
        translatedText: string
    ): string {
        // 获取原文的缩进
        const firstLine = document.lineAt(block.startLine);
        const indent = firstLine.text.match(/^(\s*)/)?.[1] || '';
        
        // 如果是多行注释，保持译文简洁
        const lineCount = block.endLine - block.startLine + 1;
        
        if (lineCount === 1) {
            // 单行：直接返回译文
            return translatedText;
        }
        
        // 多行：保留换行，让 CSS 处理自动换行
        return translatedText.trim();
    }

    /**
     * 清除装饰
     */
    clearDecorations(editor: vscode.TextEditor): void {
        editor.setDecorations(this.translationDecorationType, []);
        this.decorations.delete(editor.document.uri.toString());
    }

    /**
     * 获取启用状态
     */
    getEnabled(): boolean {
        return this.isEnabled;
    }

    /**
     * 刷新装饰类型（配置更改时调用）
     */
    refreshDecorationType(): void {
        this.translationDecorationType.dispose();
        this.translationDecorationType = this.createTranslationDecorationType();
    }

    /**
     * 释放资源
     */
    dispose(): void {
        this.translationDecorationType.dispose();
    }
}
