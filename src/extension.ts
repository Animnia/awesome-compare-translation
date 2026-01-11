import * as vscode from 'vscode';
import { TranslationServiceFactory } from './services';
import { 
    TranslateSelectionCommand, 
    ToggleCompareTranslationCommand, 
    SetApiKeyCommand,
    ShowHistoryCommand,
    ClearHistoryCommand,
    TranslateClipboardCommand
} from './commands';
import { 
    TranslationHoverProvider, 
    CompareTranslationDecorationProvider,
    StatusBarManager
} from './providers';
import { TranslationHistoryManager, i18n } from './utils';

let factory: TranslationServiceFactory;
let decorationProvider: CompareTranslationDecorationProvider;
let statusBarManager: StatusBarManager;
let historyManager: TranslationHistoryManager;

export function activate(context: vscode.ExtensionContext) {
    console.log('超棒的对照翻译插件已激活');

    // 初始化翻译服务工厂
    factory = new TranslationServiceFactory(context);

    // 初始化装饰器提供者
    decorationProvider = new CompareTranslationDecorationProvider(factory);

    // 初始化状态栏管理器
    statusBarManager = new StatusBarManager();
    context.subscriptions.push({ dispose: () => statusBarManager.dispose() });

    // 初始化历史管理器
    historyManager = new TranslationHistoryManager(context);

    // 注册选中翻译命令
    const translateSelectionCommand = new TranslateSelectionCommand(factory);
    context.subscriptions.push(
        translateSelectionCommand.register(context)
    );

    // 注册剪贴板翻译命令
    const translateClipboardCommand = new TranslateClipboardCommand(factory);
    context.subscriptions.push(
        translateClipboardCommand.register(context)
    );

    // 注册对照翻译切换命令
    const toggleCompareTranslationCommand = new ToggleCompareTranslationCommand(decorationProvider);
    context.subscriptions.push(
        toggleCompareTranslationCommand.register(context)
    );

    // 注册 API Key 设置命令
    const setApiKeyCommand = new SetApiKeyCommand();
    context.subscriptions.push(
        setApiKeyCommand.register(context)
    );

    // 注册历史记录命令
    const showHistoryCommand = new ShowHistoryCommand(historyManager);
    context.subscriptions.push(
        showHistoryCommand.register(context)
    );

    const clearHistoryCommand = new ClearHistoryCommand(historyManager);
    context.subscriptions.push(
        clearHistoryCommand.register(context)
    );

    // 注册 Hover Provider
    const hoverProvider = new TranslationHoverProvider(factory);
    context.subscriptions.push(
        vscode.languages.registerHoverProvider({ scheme: '*' }, hoverProvider)
    );

    // 监听编辑器切换，清除装饰
    context.subscriptions.push(
        vscode.window.onDidChangeActiveTextEditor(editor => {
            if (editor && decorationProvider.getEnabled()) {
                decorationProvider.clearDecorations(editor);
            }
        })
    );

    // 监听配置变更
    context.subscriptions.push(
        vscode.workspace.onDidChangeConfiguration(e => {
            if (e.affectsConfiguration('awesomeCompareTranslation.displayStyle')) {
                decorationProvider.refreshDecorationType();
            }
        })
    );

    // 添加到订阅中以便清理
    context.subscriptions.push({
        dispose: () => decorationProvider.dispose()
    });
}

export function deactivate() {}
