/**
 * 翻译引擎类型
 */
export type TranslationEngine = 
    | 'google'
    | 'microsoft'
    | 'openai'
    | 'deepseek'
    | 'glm';

/**
 * 翻译请求参数
 */
export interface TranslationRequest {
    text: string;
    sourceLanguage?: string;
    targetLanguage: string;
}

/**
 * 翻译结果
 */
export interface TranslationResult {
    originalText: string;
    translatedText: string;
    sourceLanguage: string;
    targetLanguage: string;
    engine: TranslationEngine;
}

/**
 * 翻译服务接口
 */
export interface ITranslationService {
    /**
     * 翻译文本
     * @param request 翻译请求
     * @returns 翻译结果
     */
    translate(request: TranslationRequest): Promise<TranslationResult>;

    /**
     * 批量翻译文本
     * @param requests 翻译请求数组
     * @returns 翻译结果数组
     */
    translateBatch(requests: TranslationRequest[]): Promise<TranslationResult[]>;

    /**
     * 获取引擎名称
     */
    getEngineName(): TranslationEngine;

    /**
     * 检查服务是否可用（API Key 是否配置）
     */
    isAvailable(): boolean;
}

/**
 * 翻译缓存条目
 */
export interface TranslationCacheEntry {
    originalText: string;
    translatedText: string;
    sourceLanguage: string;
    targetLanguage: string;
    engine: TranslationEngine;
    timestamp: number;
}

/**
 * 插件配置
 */
export interface ExtensionConfig {
    engine: TranslationEngine;
    apiKey: string;
    targetLanguage: string;
    sourceLanguage: string;
    displayStyle: DisplayStyleConfig;
    proxy?: ProxyConfig;
}

/**
 * 显示样式配置
 */
export interface DisplayStyleConfig {
    fontSize: number;
    color: string;
    opacity: number;
}

/**
 * 代理配置
 */
export interface ProxyConfig {
    enabled: boolean;
    host: string;
    port: number;
}
