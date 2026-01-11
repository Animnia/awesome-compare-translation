import {
    ITranslationService,
    TranslationRequest,
    TranslationResult,
    TranslationEngine
} from '../types';
import axios from 'axios';

/**
 * Microsoft 翻译服务适配器
 */
export class MicrosoftTranslateService implements ITranslationService {
    private apiKey: string;
    private endpoint: string = 'https://api.cognitive.microsofttranslator.com';
    private region: string = 'global';

    constructor(apiKey: string, region?: string) {
        this.apiKey = apiKey;
        if (region) {
            this.region = region;
        }
    }

    async translate(request: TranslationRequest): Promise<TranslationResult> {
        const { text, sourceLanguage = 'auto', targetLanguage } = request;

        const url = `${this.endpoint}/translate?api-version=3.0&to=${targetLanguage}`;
        const params: Record<string, string> = {};
        
        if (sourceLanguage !== 'auto') {
            params['from'] = sourceLanguage;
        }

        const response = await axios.post(
            url,
            [{ text }],
            {
                headers: {
                    'Ocp-Apim-Subscription-Key': this.apiKey,
                    'Ocp-Apim-Subscription-Region': this.region,
                    'Content-Type': 'application/json'
                },
                params
            }
        );

        const data = response.data;
        const translation = data[0].translations[0];
        const detectedLanguage = data[0].detectedLanguage?.language || sourceLanguage;

        return {
            originalText: text,
            translatedText: translation.text,
            sourceLanguage: detectedLanguage,
            targetLanguage: translation.to,
            engine: 'microsoft'
        };
    }

    async translateBatch(requests: TranslationRequest[]): Promise<TranslationResult[]> {
        return Promise.all(requests.map(req => this.translate(req)));
    }

    getEngineName(): TranslationEngine {
        return 'microsoft';
    }

    isAvailable(): boolean {
        return !!this.apiKey;
    }
}
