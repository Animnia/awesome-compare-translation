import * as vscode from 'vscode';
import { i18n } from '../utils';

/**
 * 状态栏管理器
 */
export class StatusBarManager {
    private statusBarItem: vscode.StatusBarItem;
    private isCompareEnabled: boolean = false;

    constructor() {
        this.statusBarItem = vscode.window.createStatusBarItem(
            vscode.StatusBarAlignment.Right,
            100
        );
        this.updateStatusBar();
        this.statusBarItem.show();
    }

    /**
     * 更新状态栏显示
     */
    updateStatusBar(): void {
        if (this.isCompareEnabled) {
            this.statusBarItem.text = `$(globe) ${i18n.t('statusBarEnabled')}`;
            this.statusBarItem.backgroundColor = new vscode.ThemeColor('statusBarItem.warningBackground');
        } else {
            this.statusBarItem.text = `$(globe) ${i18n.t('statusBarDisabled')}`;
            this.statusBarItem.backgroundColor = undefined;
        }
        
        this.statusBarItem.tooltip = i18n.t('statusBarTooltip');
        this.statusBarItem.command = 'awesomeCompareTranslation.toggleCompareTranslation';
    }

    /**
     * 设置对照翻译状态
     */
    setCompareEnabled(enabled: boolean): void {
        this.isCompareEnabled = enabled;
        this.updateStatusBar();
    }

    /**
     * 获取对照翻译状态
     */
    getCompareEnabled(): boolean {
        return this.isCompareEnabled;
    }

    /**
     * 显示翻译中状态
     */
    showTranslating(): void {
        this.statusBarItem.text = `$(sync~spin) ${i18n.t('msgTranslating')}`;
    }

    /**
     * 恢复正常状态
     */
    restoreStatus(): void {
        this.updateStatusBar();
    }

    /**
     * 释放资源
     */
    dispose(): void {
        this.statusBarItem.dispose();
    }
}
