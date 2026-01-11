import * as vscode from 'vscode';
import {
    ITranslationService,
    TranslationEngine,
    TranslationRequest,
    TranslationResult
} from '../types';
import { GoogleTranslateService } from './googleTranslate';
import { MicrosoftTranslateService } from './microsoftTranslate';
import { LLMTranslateService } from './llmTranslate';
import { TranslationCache } from './cache';

/**
 * 翻译服务工厂
 */
export class TranslationServiceFactory {
    private cache: TranslationCache;
    private context: vscode.ExtensionContext;

    constructor(context: vscode.ExtensionContext) {
        this.context = context;
        this.cache = new TranslationCache(context);
    }

    /**
     * 获取翻译服务实例
     */
    getService(engine?: TranslationEngine): ITranslationService {
        const config = vscode.workspace.getConfiguration('awesomeCompareTranslation');
        const selectedEngine = engine || config.get<TranslationEngine>('engine', 'google');
        const apiKey = config.get<string>('apiKey', '');

        return this.createService(selectedEngine, apiKey);
    }

    /**
     * 创建翻译服务实例
     */
    private createService(engine: TranslationEngine, apiKey: string): ITranslationService {
        switch (engine) {
            case 'google':
                return new GoogleTranslateService(apiKey);
            case 'microsoft':
                return new MicrosoftTranslateService(apiKey);
            case 'openai':
                return LLMTranslateService.createOpenAI(apiKey);
            case 'deepseek':
                return LLMTranslateService.createDeepSeek(apiKey);
            case 'glm':
                return LLMTranslateService.createGLM(apiKey);
            default:
                return new GoogleTranslateService(apiKey);
        }
    }

    /**
     * 带缓存的翻译
     */
    async translateWithCache(request: TranslationRequest): Promise<TranslationResult> {
        const service = this.getService();
        const engine = service.getEngineName();
        const sourceLanguage = request.sourceLanguage || 'auto';

        // 检查缓存
        const cached = this.cache.get(
            request.text,
            sourceLanguage,
            request.targetLanguage,
            engine
        );

        if (cached) {
            return {
                originalText: cached.originalText,
                translatedText: cached.translatedText,
                sourceLanguage: cached.sourceLanguage,
                targetLanguage: cached.targetLanguage,
                engine: cached.engine
            };
        }

        // 调用翻译服务
        const result = await service.translate(request);

        // 存入缓存
        this.cache.set({
            ...result,
            timestamp: Date.now()
        });

        return result;
    }

    /**
     * 获取缓存实例
     */
    getCache(): TranslationCache {
        return this.cache;
    }

    /**
     * 清除缓存
     */
    clearCache(): void {
        this.cache.clear();
    }
}
