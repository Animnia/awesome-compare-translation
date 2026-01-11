import * as assert from 'assert';
import { CommentParser } from '../../utils/commentParser';
import { MarkdownParser } from '../../utils/markdownParser';

suite('CommentParser Test Suite', () => {
    test('应该解析 JavaScript 单行注释', () => {
        const code = `
// This is a comment
const x = 1;
// Another comment
`;
        const comments = CommentParser.parseComments(code, 'javascript');
        assert.strictEqual(comments.length, 2);
        assert.strictEqual(comments[0].text, 'This is a comment');
        assert.strictEqual(comments[1].text, 'Another comment');
    });

    test('应该解析 Python 注释', () => {
        const code = `
# This is a Python comment
x = 1
# Another Python comment
`;
        const comments = CommentParser.parseComments(code, 'python');
        assert.strictEqual(comments.length, 2);
        assert.strictEqual(comments[0].text, 'This is a Python comment');
    });

    test('应该解析多行注释', () => {
        const code = `
/*
 * Multi-line comment
 * Second line
 */
const x = 1;
`;
        const comments = CommentParser.parseComments(code, 'javascript');
        assert.strictEqual(comments.length, 1);
        assert.ok(comments[0].text.includes('Multi-line comment'));
    });

    test('应该解析 JSDoc 注释', () => {
        const code = `
/**
 * JSDoc comment
 * @param x The parameter
 */
function test(x) {}
`;
        const comments = CommentParser.parseComments(code, 'javascript');
        assert.strictEqual(comments.length, 1);
        assert.strictEqual(comments[0].type, 'jsdoc');
    });
});

suite('MarkdownParser Test Suite', () => {
    test('应该解析 Markdown 段落', () => {
        const markdown = `
# Heading

This is a paragraph.

Another paragraph here.
`;
        const blocks = MarkdownParser.parseBlocks(markdown);
        assert.ok(blocks.length >= 2);
    });

    test('应该解析 Markdown 标题', () => {
        const markdown = `# Main Title

Some content here.`;
        const blocks = MarkdownParser.parseBlocks(markdown);
        const heading = blocks.find(b => b.type === 'heading');
        assert.ok(heading);
        assert.strictEqual(heading?.text, 'Main Title');
    });

    test('应该解析 Markdown 列表', () => {
        const markdown = `- Item 1
- Item 2
- Item 3`;
        const blocks = MarkdownParser.parseBlocks(markdown);
        const lists = blocks.filter(b => b.type === 'list');
        assert.ok(lists.length >= 1);
    });

    test('应该跳过代码块', () => {
        const markdown = `
Some text

\`\`\`javascript
const x = 1;
\`\`\`

More text
`;
        const blocks = MarkdownParser.parseBlocks(markdown);
        const codeBlock = blocks.find(b => b.text.includes('const x'));
        assert.strictEqual(codeBlock, undefined);
    });
});
