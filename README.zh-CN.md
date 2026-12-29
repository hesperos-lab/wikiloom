# WikiLoom（三层编译式 AI 知识库与教学讲义工作台）

[English Documentation](./README.md)

**WikiLoom** 是一款 **100% 本地离线、零 API Key、MIT 开源** 的三层编译式 AI 知识库构建与巡检插件。

受 Andrej Karpathy「LLM Wiki」知识库范式启发，WikiLoom 将**原始资料层（只读）**与**AI 编译卡片层**彻底解耦：无需在插件中重复配置任何大模型密钥，一键复制精准上下文指令即可调度你电脑上现有的 **WorkBuddy、豆包、Claude Code、Codex 或 Cursor** 完成知识提炼、断链修复与**课程讲义/随堂自测题生成**，且永久保护你的个人手写批注不被覆盖。

---

## 核心亮点

1. **一键初始化三层知识库骨架（内置 4 套双语预设）**
   - **课程讲义与教学知识库**（专为讲师备课、训练营带班与学员复盘打造）
   - **科研文献与学位论文**
   - **AI 工程与技术研发**
   - **行业研究与商业分析**
   - 自动生成 `WIKI_SCHEMA.md`、`AGENTS.md` + `CLAUDE.md` 双编译契约、`90-Wiki-Index-MOC.md` 总索引及标准分层目录。
2. **零密钥桌面 Agent 编译指令台**
   - 自动识别 `00-Raw-Sources/` 中尚未被任何知识卡片引用的**新增原始资料**，一键复制含精确文件路径的编译提示词。
   - **讲课与备课模式**：一键复制「生成课程讲义与随堂练习」指令，让 Agent 基于已编译概念/实体/对比卡，在 `40-Teaching-Labs/` 下生成含**学习目标、逻辑串讲、课堂实操步骤、高频误区与 5 道随堂自测题**的标准讲义。
3. **0 毫秒离线健康巡检与无损总目录（MOC）刷新**
   - 纯本地扫描**未编译原始资料**、**失效 `[[双向链接]]`**、**孤立知识卡片**与**缺失手写保护区的页面**。
   - 点击「刷新目录」即可零 Token 更新 `90-Wiki-Index-MOC.md` 中的 `AUTO_MOC` 索引区，手写导读一字不改。
4. **个人手写思考永久防覆盖**
   - 所有编译卡片默认内置 `<!-- USER_NOTES_START --> ... <!-- USER_NOTES_END -->` 保护锚点，AI 增量重编译时原样保留你的独家感悟与课堂案例。

---

## 三步上手工作流

1. 点击左侧边栏 **WikiLoom** 图标打开右侧知识库工作台，点击 **「初始化库」** 选择模板生成目录。
2. 点击 **「采集资料」**（或直接把课堂逐字稿、网页剪藏、论文摘要拖入 `00-Raw-Sources/`）。
3. 点击 **「1. 编译新增原始资料」** 或 **「2. 生成课程讲义与随堂练习」**，粘贴到桌面 AI 客户端执行，完成后点击 **「刷新目录」** 即可。

---

## 本地开发与构建验证

```bash
npm ci
npm test
npm run lint
npm run build
```

## Hesperos 配套工具与实战指南

- **卡帕西三层 AI 知识库与课程讲义实战指南**：[hesperosai.com/docs/guides/karpathy-llm-wiki-obsidian](https://hesperosai.com/docs/guides/karpathy-llm-wiki-obsidian)
- **Zotero Assistant**（本地 AI 论文精读、假文献核查与 Obsidian / WikiLoom 无损同步）：[za.hesperosai.com](https://za.hesperosai.com/) · [GitHub](https://github.com/hesperos-lab/zotero-assistant)
- **MindLoom**（将 Markdown 知识库一键展开为 20 种思维导图、流程图与多维表格）：[mindloom.hesperosai.com/zh/](https://mindloom.hesperosai.com/zh/) · [国内站](https://mindloom.sukli.top/) · [GitHub](https://github.com/hesperos-lab/mindloom)
- **WePress**（将 Obsidian Markdown 一键排版并直推微信公众号、知乎与 X）：[wepress.sukli.top](https://wepress.sukli.top/) · [GitHub](https://github.com/hesperos-lab/wepress)
- **Lumno Ultra**（本地优先浏览器命令栏与新标签页工作台扩展，GPL-3.0）：[github.com/hesperos-lab/lumno-ultra](https://github.com/hesperos-lab/lumno-ultra)
- **Hesperos 远程 Streamable-HTTP MCP 套件**：`https://mcp.sukli.top/mcp`（国内直连）· `https://mcp.hesperosai.com/mcp`（全球端点）
- **Hesperos 官网矩阵**：[hesperosai.com](https://hesperosai.com/)

## 开源协议

[MIT](./LICENSE) © Hesperos Lab
