import {
    ITranslationService,
    TranslationRequest,
    TranslationResult,
    TranslationEngine
} from '../types';
import axios from 'axios';

/**
 * Google 翻译服务适配器
 */
export class GoogleTranslateService implements ITranslationService {
    private apiKey: string;

    constructor(apiKey: string) {
        this.apiKey = apiKey;
    }

    async translate(request: TranslationRequest): Promise<TranslationResult> {
        const { text, sourceLanguage = 'auto', targetLanguage } = request;

        const url = 'https://translation.googleapis.com/language/translate/v2';
        
        const response = await axios.post(url, null, {
            params: {
                key: this.apiKey,
                q: text,
                source: sourceLanguage === 'auto' ? undefined : sourceLanguage,
                target: targetLanguage,
                format: 'text'
            }
        });

        const data = response.data;
        const translation = data.data.translations[0];

        return {
            originalText: text,
            translatedText: translation.translatedText,
            sourceLanguage: translation.detectedSourceLanguage || sourceLanguage,
            targetLanguage,
            engine: 'google'
        };
    }

    async translateBatch(requests: TranslationRequest[]): Promise<TranslationResult[]> {
        return Promise.all(requests.map(req => this.translate(req)));
    }

    getEngineName(): TranslationEngine {
        return 'google';
    }

    isAvailable(): boolean {
        return !!this.apiKey;
    }
}
