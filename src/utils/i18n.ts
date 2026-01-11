import * as vscode from 'vscode';

/**
 * 支持的语言
 */
export type UILanguage = 'zh-CN' | 'en';

/**
 * 国际化文本定义
 */
interface I18nStrings {
    // 插件名称
    extensionName: string;
    extensionDescription: string;
    
    // 命令
    cmdTranslateSelection: string;
    cmdTranslateClipboard: string;
    cmdToggleCompareTranslation: string;
    cmdSetApiKey: string;
    cmdShowHistory: string;
    cmdClearHistory: string;
    
    // 消息
    msgNoTextSelected: string;
    msgNoClipboardContent: string;
    msgTranslating: string;
    msgTranslatingClipboard: string;
    msgTranslatingDocument: string;
    msgTranslationComplete: string;
    msgTranslationCopied: string;
    msgNoTranslatableContent: string;
    msgNoContent: string;
    msgTranslatedCount: string;
    msgTranslationFailed: string;
    msgPleaseOpenFile: string;
    msgCompareTranslationOn: string;
    msgCompareTranslationOff: string;
    msgFromClipboard: string;
    msgFromSelection: string;
    msgCopyResult: string;
    msgHistoryEmpty: string;
    msgHistoryCleared: string;
    msgConfirmClearHistory: string;
    msgConfirm: string;
    msgApiKeyConfigured: string;
    msgSelectEngine: string;
    msgEnterApiKey: string;
    msgApiKeyEmpty: string;
    
    // 状态栏
    statusBarEnabled: string;
    statusBarDisabled: string;
    statusBarTooltip: string;
    
    // 悬浮提示
    hoverTranslationResult: string;
    hoverOriginal: string;
    
    // 翻译引擎
    engineGoogle: string;
    engineMicrosoft: string;
    engineOpenAI: string;
    engineDeepSeek: string;
    engineGLM: string;
}

/**
 * 中文文本
 */
const zhCN: I18nStrings = {
    extensionName: '超棒的对照翻译',
    extensionDescription: '在原文下方显示翻译结果的对照翻译插件',
    
    cmdTranslateSelection: '翻译选中文本/剪贴板',
    cmdTranslateClipboard: '翻译剪贴板内容',
    cmdToggleCompareTranslation: '切换对照翻译',
    cmdSetApiKey: '设置 API Key',
    cmdShowHistory: '查看翻译历史',
    cmdClearHistory: '清除翻译历史',
    
    msgNoTextSelected: '未检测到选中文本。您可以：1) 在编辑器中选中文本；2) 复制任意文本后重试',
    msgNoClipboardContent: '剪贴板为空。请先复制需要翻译的文本（Ctrl+C）',
    msgTranslating: '正在翻译...',
    msgTranslatingClipboard: '正在翻译剪贴板内容...',
    msgTranslatingDocument: '正在翻译文档...',
    msgTranslationComplete: '翻译完成！结果已复制到剪贴板',
    msgTranslationCopied: '翻译结果已复制到剪贴板',
    msgNoTranslatableContent: '未找到可翻译的内容',
    msgNoContent: '未找到可翻译的内容',
    msgTranslatedCount: '已翻译 {0} 处内容',
    msgTranslationFailed: '翻译失败: {0}',
    msgPleaseOpenFile: '请先打开一个文件',
    msgCompareTranslationOn: '对照翻译已开启',
    msgCompareTranslationOff: '对照翻译已关闭',
    msgFromClipboard: '剪贴板内容',
    msgFromSelection: '选中文本',
    msgCopyResult: '复制结果',
    msgHistoryEmpty: '暂无翻译历史记录',
    msgHistoryCleared: '翻译历史已清除',
    msgConfirmClearHistory: '确定要清除所有翻译历史记录吗？',
    msgConfirm: '确定',
    msgApiKeyConfigured: '已配置 {0}，可以开始使用翻译功能了！',
    msgSelectEngine: '选择翻译引擎',
    msgEnterApiKey: '请输入 {0} 的 API Key',
    msgApiKeyEmpty: 'API Key 不能为空',
    
    statusBarEnabled: '对照翻译: 开启',
    statusBarDisabled: '对照翻译',
    statusBarTooltip: '点击切换对照翻译',
    
    hoverTranslationResult: '翻译结果',
    hoverOriginal: '原文',
    
    engineGoogle: 'Google 翻译',
    engineMicrosoft: 'Microsoft 翻译',
    engineOpenAI: 'OpenAI / ChatGPT',
    engineDeepSeek: 'DeepSeek',
    engineGLM: 'GLM (智谱)'
};

/**
 * 英文文本
 */
const enUS: I18nStrings = {
    extensionName: 'Awesome Compare Translation',
    extensionDescription: 'A translation extension that displays translations below the original text',
    
    cmdTranslateSelection: 'Translate Selection/Clipboard',
    cmdTranslateClipboard: 'Translate Clipboard',
    cmdToggleCompareTranslation: 'Toggle Compare Translation',
    cmdSetApiKey: 'Set API Key',
    cmdShowHistory: 'View Translation History',
    cmdClearHistory: 'Clear Translation History',
    
    msgNoTextSelected: 'No text selected. You can: 1) Select text in editor; 2) Copy text and try again',
    msgNoClipboardContent: 'Clipboard is empty. Please copy text first (Ctrl+C)',
    msgTranslating: 'Translating...',
    msgTranslatingClipboard: 'Translating clipboard content...',
    msgTranslatingDocument: 'Translating document...',
    msgTranslationComplete: 'Translation complete! Result copied to clipboard',
    msgTranslationCopied: 'Translation copied to clipboard',
    msgNoTranslatableContent: 'No translatable content found',
    msgNoContent: 'No translatable content found',
    msgTranslatedCount: 'Translated {0} items',
    msgTranslationFailed: 'Translation failed: {0}',
    msgPleaseOpenFile: 'Please open a file first',
    msgCompareTranslationOn: 'Compare Translation enabled',
    msgCompareTranslationOff: 'Compare Translation disabled',
    msgFromClipboard: 'clipboard content',
    msgFromSelection: 'selected text',
    msgCopyResult: 'Copy Result',
    msgHistoryEmpty: 'No translation history',
    msgHistoryCleared: 'Translation history cleared',
    msgConfirmClearHistory: 'Are you sure you want to clear all translation history?',
    msgConfirm: 'Confirm',
    msgApiKeyConfigured: '{0} configured. You can start using translation now!',
    msgSelectEngine: 'Select Translation Engine',
    msgEnterApiKey: 'Enter API Key for {0}',
    msgApiKeyEmpty: 'API Key cannot be empty',
    
    statusBarEnabled: 'Compare Trans: ON',
    statusBarDisabled: 'Compare Trans',
    statusBarTooltip: 'Click to toggle Compare Translation',
    
    hoverTranslationResult: 'Translation',
    hoverOriginal: 'Original',
    
    engineGoogle: 'Google Translate',
    engineMicrosoft: 'Microsoft Translator',
    engineOpenAI: 'OpenAI / ChatGPT',
    engineDeepSeek: 'DeepSeek',
    engineGLM: 'GLM (Zhipu)'
};

/**
 * 语言包映射
 */
const languages: Record<UILanguage, I18nStrings> = {
    'zh-CN': zhCN,
    'en': enUS
};

/**
 * 国际化管理器
 */
class I18nManager {
    private currentLanguage: UILanguage = 'zh-CN';
    private strings: I18nStrings = zhCN;

    constructor() {
        this.loadLanguage();
    }

    /**
     * 从配置加载语言设置
     */
    loadLanguage(): void {
        const config = vscode.workspace.getConfiguration('awesomeCompareTranslation');
        const lang = config.get<UILanguage>('uiLanguage', 'zh-CN');
        this.setLanguage(lang);
    }

    /**
     * 设置界面语言
     */
    setLanguage(lang: UILanguage): void {
        this.currentLanguage = lang;
        this.strings = languages[lang] || zhCN;
    }

    /**
     * 获取当前语言
     */
    getLanguage(): UILanguage {
        return this.currentLanguage;
    }

    /**
     * 获取翻译文本
     */
    t(key: keyof I18nStrings, ...args: (string | number)[]): string {
        let text = this.strings[key] || key;
        // 替换占位符 {0}, {1}, etc.
        args.forEach((arg, index) => {
            text = text.replace(`{${index}}`, String(arg));
        });
        return text;
    }
}

// 单例导出
export const i18n = new I18nManager();
