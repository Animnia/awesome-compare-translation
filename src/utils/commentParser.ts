/**
 * 注释区域信息
 */
export interface CommentBlock {
    startLine: number;
    endLine: number;
    text: string;
    type: 'single' | 'multi' | 'jsdoc';
}

/**
 * 注释解析器
 */
export class CommentParser {
    /**
     * 解析文档中的所有注释
     */
    static parseComments(text: string, languageId: string): CommentBlock[] {
        const comments: CommentBlock[] = [];
        const lines = text.split('\n');

        // 单行注释模式
        const singleLinePatterns = this.getSingleLinePatterns(languageId);
        // 多行注释模式
        const multiLinePattern = this.getMultiLinePattern(languageId);

        let inMultiLineComment = false;
        let multiLineStart = 0;
        let multiLineContent: string[] = [];

        for (let i = 0; i < lines.length; i++) {
            const line = lines[i];
            const trimmedLine = line.trim();

            // 处理多行注释
            if (multiLinePattern) {
                if (!inMultiLineComment) {
                    // 检查多行注释开始
                    const startMatch = trimmedLine.match(multiLinePattern.start);
                    if (startMatch) {
                        inMultiLineComment = true;
                        multiLineStart = i;
                        multiLineContent = [];

                        // 检查是否在同一行结束
                        const endMatch = trimmedLine.match(multiLinePattern.end);
                        if (endMatch && trimmedLine.indexOf('*/') > trimmedLine.indexOf('/*')) {
                            inMultiLineComment = false;
                            const content = this.extractMultiLineContent(trimmedLine);
                            if (content.trim()) {
                                comments.push({
                                    startLine: i,
                                    endLine: i,
                                    text: content,
                                    type: trimmedLine.startsWith('/**') ? 'jsdoc' : 'multi'
                                });
                            }
                            continue;
                        }

                        const content = trimmedLine.replace(multiLinePattern.start, '').trim();
                        if (content) {
                            multiLineContent.push(content);
                        }
                        continue;
                    }
                } else {
                    // 在多行注释中
                    const endMatch = trimmedLine.match(multiLinePattern.end);
                    if (endMatch) {
                        inMultiLineComment = false;
                        const content = trimmedLine.replace(multiLinePattern.end, '').replace(/^\s*\*\s*/, '').trim();
                        if (content) {
                            multiLineContent.push(content);
                        }
                        if (multiLineContent.length > 0) {
                            const isJsdoc = lines[multiLineStart].trim().startsWith('/**');
                            comments.push({
                                startLine: multiLineStart,
                                endLine: i,
                                text: multiLineContent.join('\n'),
                                type: isJsdoc ? 'jsdoc' : 'multi'
                            });
                        }
                        multiLineContent = [];
                        continue;
                    }

                    // 中间行
                    const content = trimmedLine.replace(/^\s*\*\s*/, '').trim();
                    if (content) {
                        multiLineContent.push(content);
                    }
                    continue;
                }
            }

            // 处理单行注释
            for (const pattern of singleLinePatterns) {
                const match = trimmedLine.match(pattern);
                if (match) {
                    const content = trimmedLine.replace(pattern, '').trim();
                    if (content) {
                        comments.push({
                            startLine: i,
                            endLine: i,
                            text: content,
                            type: 'single'
                        });
                    }
                    break;
                }
            }
        }

        return comments;
    }

    /**
     * 获取单行注释模式
     */
    private static getSingleLinePatterns(languageId: string): RegExp[] {
        const patterns: Record<string, RegExp[]> = {
            'javascript': [/^\/\//],
            'typescript': [/^\/\//],
            'javascriptreact': [/^\/\//],
            'typescriptreact': [/^\/\//],
            'java': [/^\/\//],
            'c': [/^\/\//],
            'cpp': [/^\/\//],
            'csharp': [/^\/\//],
            'go': [/^\/\//],
            'rust': [/^\/\//],
            'swift': [/^\/\//],
            'kotlin': [/^\/\//],
            'scala': [/^\/\//],
            'python': [/^#/],
            'ruby': [/^#/],
            'perl': [/^#/],
            'shell': [/^#/],
            'bash': [/^#/],
            'powershell': [/^#/],
            'yaml': [/^#/],
            'dockerfile': [/^#/],
            'makefile': [/^#/],
            'r': [/^#/],
            'lua': [/^--/],
            'sql': [/^--/],
            'haskell': [/^--/],
            'elm': [/^--/],
            'vb': [/^'/],
            'bat': [/^REM/i, /^::/],
        };

        return patterns[languageId] || [/^\/\//, /^#/];
    }

    /**
     * 获取多行注释模式
     */
    private static getMultiLinePattern(languageId: string): { start: RegExp; end: RegExp } | null {
        const cStyleLanguages = [
            'javascript', 'typescript', 'javascriptreact', 'typescriptreact',
            'java', 'c', 'cpp', 'csharp', 'go', 'rust', 'swift', 'kotlin',
            'scala', 'css', 'scss', 'less', 'php'
        ];

        if (cStyleLanguages.includes(languageId)) {
            return {
                start: /^\/\*\*?/,
                end: /\*\/$/
            };
        }

        const pythonStyleLanguages = ['python'];
        if (pythonStyleLanguages.includes(languageId)) {
            return {
                start: /^('''|""")/,
                end: /('''|""")$/
            };
        }

        const htmlStyleLanguages = ['html', 'xml', 'markdown'];
        if (htmlStyleLanguages.includes(languageId)) {
            return {
                start: /^<!--/,
                end: /-->$/
            };
        }

        return {
            start: /^\/\*\*?/,
            end: /\*\/$/
        };
    }

    /**
     * 提取多行注释中的内容
     */
    private static extractMultiLineContent(line: string): string {
        return line
            .replace(/^\/\*\*?\s*/, '')
            .replace(/\s*\*\/$/, '')
            .trim();
    }
}
