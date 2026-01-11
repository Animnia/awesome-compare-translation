import {
    ITranslationService,
    TranslationRequest,
    TranslationResult,
    TranslationEngine
} from '../types';
import axios from 'axios';

/**
 * LLM 翻译服务配置
 */
interface LLMConfig {
    apiKey: string;
    baseUrl: string;
    model: string;
    engine: TranslationEngine;
}

/**
 * LLM 翻译服务适配器 (OpenAI / DeepSeek / GLM)
 */
export class LLMTranslateService implements ITranslationService {
    private config: LLMConfig;

    constructor(config: LLMConfig) {
        this.config = config;
    }

    /**
     * 创建 OpenAI 适配器
     */
    static createOpenAI(apiKey: string): LLMTranslateService {
        return new LLMTranslateService({
            apiKey,
            baseUrl: 'https://api.openai.com/v1',
            model: 'gpt-3.5-turbo',
            engine: 'openai'
        });
    }

    /**
     * 创建 DeepSeek 适配器
     */
    static createDeepSeek(apiKey: string): LLMTranslateService {
        return new LLMTranslateService({
            apiKey,
            baseUrl: 'https://api.deepseek.com/v1',
            model: 'deepseek-chat',
            engine: 'deepseek'
        });
    }

    /**
     * 创建 GLM 适配器
     */
    static createGLM(apiKey: string): LLMTranslateService {
        return new LLMTranslateService({
            apiKey,
            baseUrl: 'https://open.bigmodel.cn/api/paas/v4',
            model: 'glm-4-flash',
            engine: 'glm'
        });
    }

    async translate(request: TranslationRequest): Promise<TranslationResult> {
        const { text, sourceLanguage = 'auto', targetLanguage } = request;

        const systemPrompt = this.buildSystemPrompt(sourceLanguage, targetLanguage);
        const userPrompt = text;

        const url = `${this.config.baseUrl}/chat/completions`;
        
        const response = await axios.post(
            url,
            {
                model: this.config.model,
                messages: [
                    { role: 'system', content: systemPrompt },
                    { role: 'user', content: userPrompt }
                ],
                temperature: 0.3
            },
            {
                headers: {
                    'Authorization': `Bearer ${this.config.apiKey}`,
                    'Content-Type': 'application/json'
                }
            }
        );

        const translatedText = response.data.choices[0].message.content.trim();

        return {
            originalText: text,
            translatedText,
            sourceLanguage,
            targetLanguage,
            engine: this.config.engine
        };
    }

    async translateBatch(requests: TranslationRequest[]): Promise<TranslationResult[]> {
        return Promise.all(requests.map(req => this.translate(req)));
    }

    getEngineName(): TranslationEngine {
        return this.config.engine;
    }

    isAvailable(): boolean {
        return !!this.config.apiKey;
    }

    private buildSystemPrompt(sourceLanguage: string, targetLanguage: string): string {
        const sourceLangText = sourceLanguage === 'auto' ? '自动检测源语言' : `源语言为 ${sourceLanguage}`;
        return `你是一个专业的翻译助手。请将用户输入的文本翻译成${targetLanguage}。
${sourceLangText}。
要求：
1. 只返回翻译结果，不要添加任何解释或额外内容
2. 保持原文的格式和换行
3. 对于专业术语，保持准确性
4. 翻译要自然流畅，符合目标语言的表达习惯`;
    }
}
