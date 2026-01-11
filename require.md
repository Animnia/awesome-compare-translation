# Project Name: 沉浸式翻译 VS Code 插件 (Immersive Translation)

## 1. 项目概述

本项目旨在开发一款 VS Code 扩展插件，提供"沉浸式翻译"体验。核心理念是在用户阅读代码注释、文档、Markdown 文件或其他文本内容时，**在原文下方或旁边同时显示翻译结果**，而不是替换原文。这种方式让用户可以对照原文和译文，既能学习外语表达，又能确保翻译准确性。

### 核心价值
- **双语对照**：原文与译文同时呈现，便于理解和学习
- **无干扰阅读**：翻译内容以非侵入式方式展示
- **提升效率**：快速理解外语代码注释和文档

## 2. 用户场景与核心功能

### 用户场景
- 阅读 GitHub 上的英文项目代码和注释
- 查看英文技术文档（如 README.md）
- 阅读代码中的英文注释
- 学习开源项目时需要对照翻译

### 核心功能

#### 2.1 选中翻译
- 用户选中文本后，通过快捷键或右键菜单触发翻译
- 翻译结果以悬浮窗（Hover）或内联装饰（Inline Decoration）方式显示在原文下方

#### 2.2 全文沉浸式翻译
- 一键翻译当前文档中的所有注释/段落
- 每段原文下方显示对应的译文（使用不同颜色/样式区分）
- 支持切换显示/隐藏译文

#### 2.3 智能识别翻译区域
- 自动识别代码注释（支持多种编程语言注释格式）
- 识别 Markdown 文本段落
- 识别字符串中的文本内容

#### 2.4 翻译引擎配置
- 支持以下5种翻译 API：
  - Google Translate API
  - Microsoft Translator API
  - OpenAI / ChatGPT API
  - DeepSeek API
  - GLM API 
- 用户可配置 API Key 和选择偏好引擎

#### 2.5 缓存与性能优化
- 本地缓存已翻译内容，避免重复请求
- 增量翻译，仅翻译新增或修改的内容

#### 2.6 自定义样式
- 译文显示样式可配置（字体大小、颜色、透明度）
- 支持暗色/亮色主题适配

## 3. 技术栈

- **开发语言**: TypeScript
- **运行环境**: VS Code Extension API
- **构建工具**: 
  - esbuild（打包）
  - npm/pnpm（包管理）
- **测试框架**: Mocha + VS Code Extension Test
- **翻译接口**: 
  - RESTful API 调用（axios/fetch）
  - 支持配置代理
- **存储方案**: 
  - VS Code ExtensionContext.globalState（配置持久化）
  - 本地 JSON 文件（翻译缓存）

## 4. 实现计划

### Phase 1: 项目初始化与基础架构
- [ ] 使用 `yo code` 脚手架创建 VS Code 扩展项目
- [ ] 配置 TypeScript 编译选项
- [ ] 设置 esbuild 打包配置
- [ ] 创建基础项目结构：
  ```
  src/
  ├── extension.ts        # 插件入口
  ├── commands/           # 命令处理
  ├── providers/          # 各种 Provider
  ├── services/           # 翻译服务
  ├── utils/              # 工具函数
  └── types/              # 类型定义
  ```

### Phase 2: 翻译服务层开发
- [ ] 定义统一的翻译服务接口（ITranslationService）
- [ ] 实现 Google/Microsoft Translate 适配器
- [ ] 实现 LLM Translate 适配器
- [ ] 创建翻译服务工厂（根据配置选择引擎）
- [ ] 实现翻译缓存机制

### Phase 3: 核心功能 - 选中翻译
- [ ] 注册 `immersiveTranslate.translateSelection` 命令
- [ ] 获取编辑器选中文本
- [ ] 调用翻译服务获取结果
- [ ] 使用 HoverProvider 显示翻译悬浮窗
- [ ] 添加右键菜单项
- [ ] 配置快捷键（推荐：`Ctrl+Shift+T` / `Cmd+Shift+T`）

### Phase 4: 核心功能 - 沉浸式翻译（内联显示）
- [ ] 实现 TextEditorDecorationType 用于显示译文
- [ ] 开发注释解析器：
  - 单行注释（//、#）
  - 多行注释（/* */、''' '''）
  - JSDoc / TSDoc
- [ ] 开发 Markdown 段落解析器
- [ ] 实现批量翻译与装饰渲染
- [ ] 添加开关命令：显示/隐藏沉浸式翻译

### Phase 5: 配置系统
- [ ] 定义 package.json 中的 contributes.configuration
  - `immersiveTranslate.engine`: 翻译引擎选择
  - `immersiveTranslate.apiKey`: API 密钥
  - `immersiveTranslate.targetLanguage`: 目标语言
  - `immersiveTranslate.sourceLanguage`: 源语言（auto 自动检测）
  - `immersiveTranslate.displayStyle`: 显示样式配置
- [ ] 实现配置读取与监听变更
- [ ] 创建 API Key 输入向导命令

### Phase 6: 用户体验优化
- [ ] 添加状态栏按钮（显示翻译状态、快速切换）
- [ ] 实现加载动画（翻译进行中）
- [ ] 错误处理与用户友好提示
- [ ] 支持代理配置（适用于网络受限环境）
- [ ] 添加翻译历史记录功能

### Phase 7: 测试与发布
- [ ] 编写单元测试（翻译服务、解析器）
- [ ] 编写集成测试
- [ ] 编写 README.md 使用文档
- [ ] 创建 CHANGELOG.md
- [ ] 准备插件图标和市场截图
- [ ] 发布到 VS Code Marketplace

## 5. 参考资源

- [VS Code Extension API](https://code.visualstudio.com/api)
- [沉浸式翻译浏览器插件](https://immersivetranslate.com/) - 设计灵感来源
- [Google Cloud Translation API](https://cloud.google.com/translate/docs)
- [Microsoft Azure Translation API](https://learn.microsoft.com/azure/ai-services/translator/)
- [DeepSeek API](https://api-docs.deepseek.com/)
- [GLM API](https://docs.z.ai/)

---

> ⚠️ **注意**：此文档为需求规划文档，实际开发时请使用 `implement-from-require` skill 执行实现。
