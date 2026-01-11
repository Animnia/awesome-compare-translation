import * as vscode from 'vscode';
import { i18n } from '../utils';

/**
 * API Key 配置向导命令
 */
export class SetApiKeyCommand {
    /**
     * 注册命令
     */
    register(context: vscode.ExtensionContext): vscode.Disposable {
        return vscode.commands.registerCommand(
            'awesomeCompareTranslation.setApiKey',
            () => this.execute()
        );
    }

    /**
     * 执行 API Key 设置向导
     */
    async execute(): Promise<void> {
        // 选择翻译引擎
        const engines = [
            { label: i18n.t('engineGoogle'), value: 'google' },
            { label: i18n.t('engineMicrosoft'), value: 'microsoft' },
            { label: i18n.t('engineOpenAI'), value: 'openai' },
            { label: i18n.t('engineDeepSeek'), value: 'deepseek' },
            { label: i18n.t('engineGLM'), value: 'glm' }
        ];

        const selectedEngine = await vscode.window.showQuickPick(engines, {
            placeHolder: i18n.t('msgSelectEngine'),
            title: i18n.t('cmdSetApiKey')
        });

        if (!selectedEngine) {
            return;
        }

        // 输入 API Key
        const apiKey = await vscode.window.showInputBox({
            prompt: i18n.t('msgEnterApiKey', selectedEngine.label),
            password: true,
            placeHolder: 'API Key',
            ignoreFocusOut: true,
            validateInput: (value) => {
                if (!value || value.trim() === '') {
                    return i18n.t('msgApiKeyEmpty');
                }
                return null;
            }
        });

        if (!apiKey) {
            return;
        }

        // 保存配置
        const config = vscode.workspace.getConfiguration('awesomeCompareTranslation');
        
        await config.update('engine', selectedEngine.value, vscode.ConfigurationTarget.Global);
        await config.update('apiKey', apiKey.trim(), vscode.ConfigurationTarget.Global);

        vscode.window.showInformationMessage(
            i18n.t('msgApiKeyConfigured', selectedEngine.label)
        );
    }
}
