import * as vscode from 'vscode';
import { TranslationHistoryManager } from '../utils/historyManager';
import { i18n } from '../utils';

/**
 * 显示翻译历史命令
 */
export class ShowHistoryCommand {
    private historyManager: TranslationHistoryManager;

    constructor(historyManager: TranslationHistoryManager) {
        this.historyManager = historyManager;
    }

    /**
     * 注册命令
     */
    register(context: vscode.ExtensionContext): vscode.Disposable {
        return vscode.commands.registerCommand(
            'awesomeCompareTranslation.showHistory',
            () => this.execute()
        );
    }

    /**
     * 执行显示历史
     */
    async execute(): Promise<void> {
        await this.historyManager.showHistoryPicker();
    }
}

/**
 * 清除翻译历史命令
 */
export class ClearHistoryCommand {
    private historyManager: TranslationHistoryManager;

    constructor(historyManager: TranslationHistoryManager) {
        this.historyManager = historyManager;
    }

    /**
     * 注册命令
     */
    register(context: vscode.ExtensionContext): vscode.Disposable {
        return vscode.commands.registerCommand(
            'awesomeCompareTranslation.clearHistory',
            () => this.execute()
        );
    }

    /**
     * 执行清除历史
     */
    async execute(): Promise<void> {
        const confirmText = i18n.t('msgConfirm');
        const confirm = await vscode.window.showWarningMessage(
            i18n.t('msgConfirmClearHistory'),
            { modal: true },
            confirmText
        );

        if (confirm === confirmText) {
            this.historyManager.clearHistory();
            vscode.window.showInformationMessage(i18n.t('msgHistoryCleared'));
        }
    }
}
