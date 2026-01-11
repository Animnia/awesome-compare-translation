import * as vscode from 'vscode';
import { CompareTranslationDecorationProvider } from '../providers/decorationProvider';
import { i18n } from '../utils';

/**
 * 切换对照翻译命令处理器
 */
export class ToggleCompareTranslationCommand {
    private decorationProvider: CompareTranslationDecorationProvider;

    constructor(decorationProvider: CompareTranslationDecorationProvider) {
        this.decorationProvider = decorationProvider;
    }

    /**
     * 注册命令
     */
    register(context: vscode.ExtensionContext): vscode.Disposable {
        return vscode.commands.registerCommand(
            'awesomeCompareTranslation.toggleCompareTranslation',
            () => this.execute()
        );
    }

    /**
     * 执行切换
     */
    async execute(): Promise<void> {
        const editor = vscode.window.activeTextEditor;
        if (!editor) {
            vscode.window.showWarningMessage(i18n.t('msgPleaseOpenFile'));
            return;
        }

        await this.decorationProvider.toggle(editor);

        const msg = this.decorationProvider.getEnabled() 
            ? i18n.t('msgCompareTranslationOn')
            : i18n.t('msgCompareTranslationOff');
        vscode.window.showInformationMessage(msg);
    }
}
