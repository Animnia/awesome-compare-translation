import * as vscode from 'vscode';
import { TranslationResult } from '../types';

/**
 * 翻译历史记录条目
 */
interface HistoryEntry {
    originalText: string;
    translatedText: string;
    sourceLanguage: string;
    targetLanguage: string;
    engine: string;
    timestamp: number;
}

/**
 * 翻译历史管理器
 */
export class TranslationHistoryManager {
    private context: vscode.ExtensionContext;
    private readonly HISTORY_KEY = 'awesomeCompareTranslation.history';
    private readonly MAX_HISTORY_SIZE = 100;

    constructor(context: vscode.ExtensionContext) {
        this.context = context;
    }

    /**
     * 添加翻译记录
     */
    addEntry(result: TranslationResult): void {
        const history = this.getHistory();
        
        const entry: HistoryEntry = {
            originalText: result.originalText,
            translatedText: result.translatedText,
            sourceLanguage: result.sourceLanguage,
            targetLanguage: result.targetLanguage,
            engine: result.engine,
            timestamp: Date.now()
        };

        // 检查是否已存在相同记录
        const existingIndex = history.findIndex(
            h => h.originalText === entry.originalText && 
                 h.targetLanguage === entry.targetLanguage
        );

        if (existingIndex !== -1) {
            // 更新已有记录
            history.splice(existingIndex, 1);
        }

        // 添加到开头
        history.unshift(entry);

        // 限制大小
        if (history.length > this.MAX_HISTORY_SIZE) {
            history.pop();
        }

        this.saveHistory(history);
    }

    /**
     * 获取历史记录
     */
    getHistory(): HistoryEntry[] {
        return this.context.globalState.get<HistoryEntry[]>(this.HISTORY_KEY, []);
    }

    /**
     * 保存历史记录
     */
    private saveHistory(history: HistoryEntry[]): void {
        this.context.globalState.update(this.HISTORY_KEY, history);
    }

    /**
     * 清除历史记录
     */
    clearHistory(): void {
        this.context.globalState.update(this.HISTORY_KEY, []);
    }

    /**
     * 显示历史记录选择器
     */
    async showHistoryPicker(): Promise<void> {
        const history = this.getHistory();

        if (history.length === 0) {
            vscode.window.showInformationMessage('暂无翻译历史记录');
            return;
        }

        const items = history.map(entry => ({
            label: entry.originalText.substring(0, 50) + (entry.originalText.length > 50 ? '...' : ''),
            description: entry.translatedText.substring(0, 50) + (entry.translatedText.length > 50 ? '...' : ''),
            detail: `${entry.sourceLanguage} → ${entry.targetLanguage} | ${entry.engine} | ${new Date(entry.timestamp).toLocaleString()}`,
            entry
        }));

        const selected = await vscode.window.showQuickPick(items, {
            placeHolder: '选择历史记录',
            title: '翻译历史'
        });

        if (selected) {
            // 在新面板中显示翻译结果
            const doc = await vscode.workspace.openTextDocument({
                content: selected.entry.translatedText,
                language: 'plaintext'
            });
            await vscode.window.showTextDocument(doc, {
                viewColumn: vscode.ViewColumn.Beside,
                preview: true
            });
        }
    }
}
