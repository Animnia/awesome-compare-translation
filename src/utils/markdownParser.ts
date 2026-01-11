/**
 * Markdown 段落信息
 */
export interface MarkdownBlock {
    startLine: number;
    endLine: number;
    text: string;
    type: 'paragraph' | 'heading' | 'list' | 'blockquote';
}

/**
 * Markdown 段落解析器
 */
export class MarkdownParser {
    /**
     * 解析 Markdown 文档中的文本段落
     */
    static parseBlocks(text: string): MarkdownBlock[] {
        const blocks: MarkdownBlock[] = [];
        const lines = text.split('\n');
        
        let currentBlock: MarkdownBlock | null = null;

        for (let i = 0; i < lines.length; i++) {
            const line = lines[i];
            const trimmedLine = line.trim();

            // 跳过空行
            if (trimmedLine === '') {
                if (currentBlock) {
                    blocks.push(currentBlock);
                    currentBlock = null;
                }
                continue;
            }

            // 跳过代码块
            if (trimmedLine.startsWith('```') || trimmedLine.startsWith('~~~')) {
                if (currentBlock) {
                    blocks.push(currentBlock);
                    currentBlock = null;
                }
                // 找到代码块结束
                i++;
                while (i < lines.length && !lines[i].trim().startsWith('```') && !lines[i].trim().startsWith('~~~')) {
                    i++;
                }
                continue;
            }

            // 跳过 HTML 标签
            if (trimmedLine.startsWith('<') && trimmedLine.endsWith('>')) {
                continue;
            }

            // 跳过图片和链接定义
            if (trimmedLine.match(/^!\[.*\]\(.*\)$/) || trimmedLine.match(/^\[.*\]:\s*\S+$/)) {
                continue;
            }

            // 判断类型
            let type: MarkdownBlock['type'] = 'paragraph';

            if (trimmedLine.startsWith('#')) {
                type = 'heading';
            } else if (trimmedLine.match(/^[-*+]\s/) || trimmedLine.match(/^\d+\.\s/)) {
                type = 'list';
            } else if (trimmedLine.startsWith('>')) {
                type = 'blockquote';
            }

            // 提取纯文本内容
            let content = this.extractText(trimmedLine);

            if (!content) {
                continue;
            }

            if (currentBlock && currentBlock.type === type && type === 'paragraph') {
                // 合并连续的段落
                currentBlock.endLine = i;
                currentBlock.text += ' ' + content;
            } else {
                if (currentBlock) {
                    blocks.push(currentBlock);
                }
                currentBlock = {
                    startLine: i,
                    endLine: i,
                    text: content,
                    type
                };
            }
        }

        if (currentBlock) {
            blocks.push(currentBlock);
        }

        return blocks;
    }

    /**
     * 提取纯文本内容（去除 Markdown 格式标记）
     */
    private static extractText(line: string): string {
        let text = line;

        // 移除标题标记
        text = text.replace(/^#+\s*/, '');

        // 移除列表标记
        text = text.replace(/^[-*+]\s+/, '');
        text = text.replace(/^\d+\.\s+/, '');

        // 移除引用标记
        text = text.replace(/^>\s*/, '');

        // 移除粗体和斜体标记
        text = text.replace(/\*\*([^*]+)\*\*/g, '$1');
        text = text.replace(/\*([^*]+)\*/g, '$1');
        text = text.replace(/__([^_]+)__/g, '$1');
        text = text.replace(/_([^_]+)_/g, '$1');

        // 移除内联代码
        text = text.replace(/`([^`]+)`/g, '$1');

        // 移除链接，保留文本
        text = text.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1');

        // 移除图片
        text = text.replace(/!\[([^\]]*)\]\([^)]+\)/g, '');

        return text.trim();
    }
}
