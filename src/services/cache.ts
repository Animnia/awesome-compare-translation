import * as vscode from 'vscode';
import {
    ITranslationService,
    TranslationCacheEntry,
    TranslationEngine
} from '../types';

/**
 * 翻译缓存服务
 */
export class TranslationCache {
    private cache: Map<string, TranslationCacheEntry> = new Map();
    private context: vscode.ExtensionContext;
    private readonly CACHE_KEY = 'awesomeCompareTranslation.cache';
    private readonly MAX_CACHE_SIZE = 1000;
    private readonly CACHE_EXPIRY_MS = 7 * 24 * 60 * 60 * 1000; // 7天

    constructor(context: vscode.ExtensionContext) {
        this.context = context;
        this.loadCache();
    }

    /**
     * 生成缓存键
     */
    private generateKey(
        text: string,
        sourceLanguage: string,
        targetLanguage: string,
        engine: TranslationEngine
    ): string {
        return `${engine}:${sourceLanguage}:${targetLanguage}:${text}`;
    }

    /**
     * 从缓存获取翻译
     */
    get(
        text: string,
        sourceLanguage: string,
        targetLanguage: string,
        engine: TranslationEngine
    ): TranslationCacheEntry | undefined {
        const key = this.generateKey(text, sourceLanguage, targetLanguage, engine);
        const entry = this.cache.get(key);

        if (entry) {
            // 检查是否过期
            if (Date.now() - entry.timestamp > this.CACHE_EXPIRY_MS) {
                this.cache.delete(key);
                return undefined;
            }
            return entry;
        }

        return undefined;
    }

    /**
     * 设置缓存
     */
    set(entry: TranslationCacheEntry): void {
        const key = this.generateKey(
            entry.originalText,
            entry.sourceLanguage,
            entry.targetLanguage,
            entry.engine
        );

        // 如果缓存已满，删除最旧的条目
        if (this.cache.size >= this.MAX_CACHE_SIZE) {
            this.evictOldest();
        }

        this.cache.set(key, {
            ...entry,
            timestamp: Date.now()
        });

        this.saveCache();
    }

    /**
     * 清除缓存
     */
    clear(): void {
        this.cache.clear();
        this.saveCache();
    }

    /**
     * 获取缓存大小
     */
    size(): number {
        return this.cache.size;
    }

    /**
     * 删除最旧的条目
     */
    private evictOldest(): void {
        let oldestKey: string | null = null;
        let oldestTimestamp = Infinity;

        for (const [key, entry] of this.cache.entries()) {
            if (entry.timestamp < oldestTimestamp) {
                oldestTimestamp = entry.timestamp;
                oldestKey = key;
            }
        }

        if (oldestKey) {
            this.cache.delete(oldestKey);
        }
    }

    /**
     * 从存储加载缓存
     */
    private loadCache(): void {
        const stored = this.context.globalState.get<[string, TranslationCacheEntry][]>(this.CACHE_KEY);
        if (stored) {
            this.cache = new Map(stored);
            // 清理过期条目
            this.cleanExpired();
        }
    }

    /**
     * 保存缓存到存储
     */
    private saveCache(): void {
        const entries = Array.from(this.cache.entries());
        this.context.globalState.update(this.CACHE_KEY, entries);
    }

    /**
     * 清理过期条目
     */
    private cleanExpired(): void {
        const now = Date.now();
        for (const [key, entry] of this.cache.entries()) {
            if (now - entry.timestamp > this.CACHE_EXPIRY_MS) {
                this.cache.delete(key);
            }
        }
    }
}
