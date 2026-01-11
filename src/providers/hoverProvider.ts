import * as vscode from 'vscode';
import { TranslationServiceFactory } from '../services';
import { i18n } from '../utils';

/**
 * 翻译悬浮提供器
 */
export class TranslationHoverProvider implements vscode.HoverProvider {
    private factory: TranslationServiceFactory;
    private translationCache: Map<string, string> = new Map();

    constructor(factory: TranslationServiceFactory) {
        this.factory = factory;
    }

    async provideHover(
        document: vscode.TextDocument,
        position: vscode.Position,
        token: vscode.CancellationToken
    ): Promise<vscode.Hover | undefined> {
        const editor = vscode.window.activeTextEditor;
        if (!editor || editor.document !== document) {
            return undefined;
        }

        const selection = editor.selection;
        if (selection.isEmpty) {
            return undefined;
        }

        // 检查鼠标位置是否在选中范围内
        if (!selection.contains(position)) {
            return undefined;
        }

        const selectedText = document.getText(selection);
        if (!selectedText || selectedText.trim() === '') {
            return undefined;
        }

        // 检查本地缓存
        const cacheKey = selectedText.trim();
        let translatedText = this.translationCache.get(cacheKey);

        if (!translatedText) {
            try {
                const config = vscode.workspace.getConfiguration('awesomeCompareTranslation');
                const targetLanguage = config.get<string>('targetLanguage', 'zh-CN');
                const sourceLanguage = config.get<string>('sourceLanguage', 'auto');

                const result = await this.factory.translateWithCache({
                    text: selectedText,
                    sourceLanguage,
                    targetLanguage
                });

                translatedText = result.translatedText;
                this.translationCache.set(cacheKey, translatedText);
            } catch (error) {
                return undefined;
            }
        }

        // 构建 Hover 内容
        const markdown = new vscode.MarkdownString();
        markdown.appendMarkdown(`**${i18n.t('hoverTranslationResult')}**\n\n`);
        markdown.appendMarkdown(`${translatedText}\n\n`);
        markdown.appendMarkdown(`---\n`);
        markdown.appendMarkdown(`*${i18n.t('hoverOriginal')}: ${selectedText.substring(0, 50)}${selectedText.length > 50 ? '...' : ''}*`);

        return new vscode.Hover(markdown, selection);
    }

    /**
     * 清除缓存
     */
    clearCache(): void {
        this.translationCache.clear();
    }
}
