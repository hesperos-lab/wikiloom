import type { BlueprintRequest, GeneratedVaultFile, WikiPresetId } from "../shared/types";

export const AUTO_MOC_START = "<!-- AUTO_MOC_START -->";
export const AUTO_MOC_END = "<!-- AUTO_MOC_END -->";
export const USER_NOTES_START = "<!-- USER_NOTES_START -->";
export const USER_NOTES_END = "<!-- USER_NOTES_END -->";

interface PresetSeed {
	labelZh: string;
	labelEn: string;
	rawSampleSubfolder: string;
	rawSampleSlug: string;
	rawSampleTitleZh: string;
	rawSampleTitleEn: string;
	rawSampleBodyZh: string;
	rawSampleBodyEn: string;
	conceptSlug: string;
	conceptTitleZh: string;
	conceptTitleEn: string;
	entitySlug: string;
	entityTitleZh: string;
	entityTitleEn: string;
}

const PRESET_SEEDS: Record<WikiPresetId, PresetSeed> = {
	course: {
		labelZh: "课程讲义与教学知识库",
		labelEn: "Course & Cohort Teaching Wiki",
		rawSampleSubfolder: "lectures",
		rawSampleSlug: "01-Context-Engineering-Lecture-Notes",
		rawSampleTitleZh: "第 01 讲：三层编译式知识库与上下文工程课堂实录",
		rawSampleTitleEn: "Lecture 01: Three-Layer Compiled Wikis and Context Engineering",
		rawSampleBodyZh:
			"- 核心观点：原始资料（课堂逐字稿、文献剪藏、答疑记录）必须保持只读，绝不直接让大模型改写原文。\n- 编译机制：由本地 AI Agent 从原始资料中提炼出原子概念卡（`10-Concepts/`）、工具实体卡（`20-Entities/`）、对比表（`30-Comparisons/`）与随堂讲义（`40-Teaching-Labs/`）。\n- 教学收益：讲师每上完一节课，只需放入逐字稿即可在 30 秒内增量更新全套讲义与课后自测题。",
		rawSampleBodyEn:
			"- Core principle: Raw materials (lecture transcripts, web clips, cohort Q&A) stay strictly read-only.\n- Compilation loop: A coding agent extracts atomic concepts (`10-Concepts/`), tools/entities (`20-Entities/`), trade-off matrices (`30-Comparisons/`), and lesson handouts (`40-Teaching-Labs/`).\n- Teaching payoff: Drop one transcript after class to incrementally refresh handouts and student quizzes.",
		conceptSlug: "Three-Layer-Compiled-Wiki",
		conceptTitleZh: "三层编译式知识库架构",
		conceptTitleEn: "Three-Layer Compiled Wiki Architecture",
		entitySlug: "Agent-Wiki-Compiler",
		entityTitleZh: "桌面 AI 编译工作流",
		entityTitleEn: "Desktop Agent Compiler Workflow",
	},
	academic: {
		labelZh: "科研文献与学位论文",
		labelEn: "Academic Literature & Thesis",
		rawSampleSubfolder: "papers",
		rawSampleSlug: "2026-Sample-Paper-Reading-Note",
		rawSampleTitleZh: "示例文献精读记录：检索增强与结构化知识编译对比",
		rawSampleTitleEn: "Sample Paper Digest: Retrieval vs. Compiled Knowledge Graphs",
		rawSampleBodyZh:
			"- 研究问题：单纯向量切片检索（RAG）在跨文献综合对比时容易丢失全局脉络与矛盾观点。\n- 实验观察：将文献提前编译为带精确页码与 `[[双向链接]]` 的概念/对比矩阵后，综述撰写准确率显著提升。",
		rawSampleBodyEn:
			"- Research question: Chunk-only vector RAG often misses cross-paper contradictions and synthesis structure.\n- Finding: Pre-compiling papers into cited concept cards and comparison tables improves literature review fidelity.",
		conceptSlug: "Compiled-Literature-Synthesis",
		conceptTitleZh: "编译式文献综述方法",
		conceptTitleEn: "Compiled Literature Synthesis",
		entitySlug: "Primary-Benchmark-Dataset",
		entityTitleZh: "核心基准数据集档案",
		entityTitleEn: "Primary Benchmark Dataset Profile",
	},
	"ai-eng": {
		labelZh: "AI 工程与技术研发",
		labelEn: "AI Engineering & Systems",
		rawSampleSubfolder: "notes",
		rawSampleSlug: "ADR-001-Context-Pipeline",
		rawSampleTitleZh: "架构决策记录 ADR-001：本地优先 Markdown 知识编译管线",
		rawSampleTitleEn: "ADR-001: Local-First Markdown Knowledge Compilation Pipeline",
		rawSampleBodyZh:
			"- 背景：团队技术文档散落在会议纪要与 PR 描述中，新成员上手成本高。\n- 决策：所有原始设计记录归档至 `00-Raw-Sources/`，由 Agent 统一编译维护架构概念与选型矩阵。",
		rawSampleBodyEn:
			"- Context: Engineering decisions are scattered across meeting notes and PR descriptions.\n- Decision: Archive raw ADRs in `00-Raw-Sources/` and compile canonical architecture pages and trade-off tables.",
		conceptSlug: "Deterministic-MOC-Indexing",
		conceptTitleZh: "确定性总目录索引机制",
		conceptTitleEn: "Deterministic MOC Indexing",
		entitySlug: "Local-Coding-Agent-CLI",
		entityTitleZh: "本地编码 Agent 工具链",
		entityTitleEn: "Local Coding Agent Toolchain",
	},
	industry: {
		labelZh: "行业研究与商业分析",
		labelEn: "Industry & Market Research",
		rawSampleSubfolder: "web",
		rawSampleSlug: "2026-Field-Interview-Summary",
		rawSampleTitleZh: "行业访谈纪要：知识工作者 AI 工具采纳与付费关键点",
		rawSampleTitleEn: "Field Interview Memo: AI Workflow Adoption Drivers",
		rawSampleBodyZh:
			"- 访谈发现：用户抗拒在十几个插件里分别配置 API Key，更倾向直接复用桌面已登录的 AI 助手处理本地文档。\n- 关键痛点：AI 生成内容若覆盖掉个人手写思考，会直接摧毁信任感。",
		rawSampleBodyEn:
			"- Key insight: Users prefer reusing their existing desktop AI agents over pasting API keys into every plugin.\n- Critical pain point: AI updates must never overwrite handwritten insights.",
		conceptSlug: "Zero-Key-Agent-Delegation",
		conceptTitleZh: "零密钥桌面 Agent 协同模式",
		conceptTitleEn: "Zero-Key Desktop Agent Delegation",
		entitySlug: "Target-Segment-Profile",
		entityTitleZh: "核心用户群体画像",
		entityTitleEn: "Core Customer Segment Profile",
	},
};

export function sanitizeFolderRoot(rawRoot: string): string {
	const cleaned = rawRoot
		.trim()
		.replace(/\\/g, "/")
		.replace(/^\/+|\/+$/g, "");
	return cleaned || "ai-wiki";
}

export function formatTodayIso(now: Date = new Date()): string {
	const yyyy = String(now.getFullYear());
	const mm = String(now.getMonth() + 1).padStart(2, "0");
	const dd = String(now.getDate()).padStart(2, "0");
	return `${yyyy}-${mm}-${dd}`;
}

export function slugifyFileName(input: string): string {
	const normalized = input
		.trim()
		.replace(/[\\/:*?"<>|#^[\]]+/g, "-")
		.replace(/\s+/g, "-")
		.replace(/-+/g, "-")
		.replace(/^-+|-+$/g, "");
	return normalized.slice(0, 72) || "Untitled-Source";
}

export function generateWikiBlueprint(req: BlueprintRequest): GeneratedVaultFile[] {
	const root = sanitizeFolderRoot(req.wikiRoot);
	const isZh = req.lang === "zh";
	const seed = PRESET_SEEDS[req.preset];
	const topic = req.topic.trim() || (isZh ? "AI 核心知识库" : "Compiled AI Knowledge Base");
	const presetLabel = isZh ? seed.labelZh : seed.labelEn;
	const rawRelPath = `${root}/00-Raw-Sources/${seed.rawSampleSubfolder}/${seed.rawSampleSlug}`;
	const conceptRelPath = `${root}/10-Concepts/${seed.conceptSlug}`;
	const entityRelPath = `${root}/20-Entities/${seed.entitySlug}`;
	const comparisonRelPath = `${root}/30-Comparisons/Baseline-Comparison-Matrix`;
	const labRelPath = `${root}/40-Teaching-Labs/Lesson-01-Handout-and-Quiz`;

	const schemaMd = isZh
		? `# WIKI_SCHEMA — ${topic}

> 场景模板：${presetLabel} | 默认编译客户端：${req.agentTarget} | 初始化日期：${req.todayIso}

## 三层编译式 AI Wiki 核心契约（受 Andrej Karpathy LLM Wiki 范式启发）

1. **第一层：原始资料只读层（\`00-Raw-Sources/\`）**
   - 存放课堂逐字稿（\`lectures/\`）、文献摘要（\`papers/\`）、网页剪藏（\`web/\`）与随手笔记（\`notes/\`）。
   - **铁律**：任何 AI Agent **只读不改**，严禁重写、删减或润色原始资料。
2. **第二层：结构化编译知识层（\`10-Concepts/\` · \`20-Entities/\` · \`30-Comparisons/\` · \`40-Teaching-Labs/\`）**
   - 由 ${req.agentTarget} 等桌面 AI 根据原始资料持续提炼与增量更新。
   - 每一条核心结论必须通过 \`[[双向链接]]\` 指向 \`00-Raw-Sources/\` 中的具体来源文件。
   - **手写保护铁律**：所有包裹在 \`${USER_NOTES_START}\` 与 \`${USER_NOTES_END}\` 之间的个人思考、课堂补充与批注，AI 重编译时必须 **100% 原样保留**。
3. **第三层：总索引与机械巡检层（\`90-Wiki-Index-MOC.md\` · \`99-Wiki-Lint-Checklist.md\`）**
   - \`90-Wiki-Index-MOC.md\` 中的 \`AUTO_MOC\` 区块支持由 **WikiLoom** 插件离线零 Token 一键刷新。
   - 搭配可视化扩展：若需将本知识库的大纲与对比矩阵展开为空间思维导图、流程图或看板表格，可在同库配合使用 MindLoom；科研文献精读可配合 Zotero Assistant 投递至 \`00-Raw-Sources/papers/\`。
`
		: `# WIKI_SCHEMA — ${topic}

> Blueprint: ${presetLabel} | Default compiler agent: ${req.agentTarget} | Created: ${req.todayIso}

## Three-Layer Compiled AI Wiki Contract (Inspired by Andrej Karpathy's LLM Wiki Pattern)

1. **Layer 1: Read-Only Raw Sources (\`00-Raw-Sources/\`)**
   - Stores lecture transcripts (\`lectures/\`), paper digests (\`papers/\`), web clips (\`web/\`), and field notes (\`notes/\`).
   - **Iron rule**: Coding agents treat \`00-Raw-Sources/\` as **strictly read-only**. Never edit or delete original source files.
2. **Layer 2: Compiled Wiki Layer (\`10-Concepts/\` · \`20-Entities/\` · \`30-Comparisons/\` · \`40-Teaching-Labs/\`)**
   - Incrementally compiled and cross-linked by ${req.agentTarget} or your preferred coding agent.
   - Every factual claim must cite at least one source in \`00-Raw-Sources/\` via \`[[wikilinks]]\`.
   - **Handwritten protection rule**: Never alter or delete anything inside \`${USER_NOTES_START} ... ${USER_NOTES_END}\` blocks.
3. **Layer 3: Master Index & Hygiene Layer (\`90-Wiki-Index-MOC.md\` · \`99-Wiki-Lint-Checklist.md\`）**
   - The \`AUTO_MOC\` section inside \`90-Wiki-Index-MOC.md\` can be rebuilt offline in 0ms with **WikiLoom**.
   - Optional visual & literature companions: open compiled markdown trees or matrices in MindLoom for spatial mind maps and flowcharts, or sync paper notes into \`00-Raw-Sources/papers/\`.
`;

	const agentRuleMd = isZh
		? `# AI 编译执行规范（${topic}）

你在维护位于 \`${root}/\` 的三层编译式 Markdown 知识库。执行任何任务前必须遵守以下规则：

## 1. 摄取编译（Ingest & Compile）规则
1. **原始层绝对只读**：严禁修改、重命名或删除 \`${root}/00-Raw-Sources/\` 下的任何文件。
2. **分类沉淀**：
   - 原子理论、方法论与核心定义 → \`${root}/10-Concepts/<概念名>.md\`
   - 具体工具、模型、作者、数据集、机构或产品 → \`${root}/20-Entities/<实体名>.md\`
   - 多方案优劣对比、演进路线或矛盾观点对齐 → \`${root}/30-Comparisons/<对比主题>.md\`
   - 课程讲义大纲、实操演练步骤与课后自测题 → \`${root}/40-Teaching-Labs/<讲义名>.md\`
3. **强制溯源双链**：每张编译卡片需包含 YAML frontmatter（\`type\`、\`summary\`、\`updated\`），并在正文中用 \`[[${root}/00-Raw-Sources/...]]\` 明确引用来源。
4. **手写批注零损保护**：更新已有文件时，必须完整保留 \`${USER_NOTES_START}\` 至 \`${USER_NOTES_END}\` 之间的全部内容；新建编译页必须在末尾附带该保护区块。
5. **总索引同步**：新增或重命名卡片后，同步更新 \`${root}/90-Wiki-Index-MOC.md\` 的 \`${AUTO_MOC_START}\` 区块。

## 2. 教学讲义生成（Teaching & Cohort Mode）规则
- 当用户要求生成讲义或备课材料时，从已编译卡片提炼：**本讲学习目标 → 核心概念串讲 → 课堂实操演示步骤 → 学员高频误区 → 5 道含解析的随堂自测题**，输出至 \`${root}/40-Teaching-Labs/\`。
`
		: `# Agent Compiler Instructions (${topic})

You are maintaining the three-layer compiled Markdown wiki under \`${root}/\`. Follow these rules strictly:

## 1. Ingest & Compilation Rules
1. **Read-only raw layer**: Never edit, rename, or delete any file inside \`${root}/00-Raw-Sources/\`.
2. **Structured destinations**:
   - Atomic theories, mechanisms, and definitions → \`${root}/10-Concepts/<Concept>.md\`
   - Named tools, models, authors, datasets, or organizations → \`${root}/20-Entities/<Entity>.md\`
   - Trade-off tables, benchmarks, and conflicting viewpoints → \`${root}/30-Comparisons/<Comparison>.md\`
   - Lecture handouts, guided labs, and comprehension quizzes → \`${root}/40-Teaching-Labs/<Lesson>.md\`
3. **Mandatory provenance links**: Include YAML frontmatter (\`type\`, \`summary\`, \`updated\`) and cite exact raw sources using \`[[${root}/00-Raw-Sources/...]]\`.
4. **Lossless user-note protection**: Preserve every byte inside \`${USER_NOTES_START} ... ${USER_NOTES_END}\` when updating existing pages, and include an empty guard block at the bottom of new compiled pages.
5. **Master index sync**: Register newly created pages inside the \`${AUTO_MOC_START}\` block of \`${root}/90-Wiki-Index-MOC.md\`.

## 2. Teaching & Handout Generation Rules
- When asked to prepare teaching materials, synthesize compiled wiki cards into: **Learning Objectives → Concept Walkthrough → Step-by-Step Live Lab → Common Pitfalls → 5 Quiz Questions with Answer Keys** under \`${root}/40-Teaching-Labs/\`.
`;

	const intakeReadmeMd = isZh
		? `# 00-Raw-Sources · 原始资料采集区（AI 只读）

将未加工的第一手资料放入对应子目录，随后在 **WikiLoom 工作台** 点击「编译新增原始资料」复制指令即可：

- \`lectures/\`：课堂直播逐字稿、课件大纲、学员答疑汇总
- \`papers/\`：论文阅读摘要、实验记录、文献导出笔记
- \`web/\`：网页剪藏（Web Clipper）、技术博客、公众号/推文摘录
- \`notes/\`：日常灵感、访谈纪要、会议原始记录
`
		: `# 00-Raw-Sources · Read-Only Intake Layer

Drop unprocessed primary materials into the subfolders below, then copy the compile prompt from the **WikiLoom workbench**:

- \`lectures/\`: Lecture transcripts, slide outlines, and cohort Q&A logs
- \`papers/\`: Paper reading digests, experimental logs, and literature exports
- \`web/\`: Web Clipper articles, blog posts, and thread captures
- \`notes/\`: Field memos, interview notes, and raw brainstorms
`;

	const rawSampleMd = `---
type: raw-source
category: ${seed.rawSampleSubfolder}
captured: ${req.todayIso}
source: "${isZh ? "初始化示例资料" : "Starter sample source"}"
---

# ${isZh ? seed.rawSampleTitleZh : seed.rawSampleTitleEn}

${isZh ? seed.rawSampleBodyZh : seed.rawSampleBodyEn}
`;

	const conceptMd = isZh
		? `---
type: concept
summary: "原始资料只读隔离、AI 结构化编译与手写批注无损保护的三层知识库方法"
updated: ${req.todayIso}
---

# ${seed.conceptTitleZh}

## 核心定义
- 将知识管理拆解为 **只读原始资料层（Raw）**、**AI 持续编译层（Compiled Wiki）** 与 **索引巡检层（Schema & MOC）**，解决传统笔记“只收藏不整理”与“AI 改坏手写思考”两大痛点。

## 关键关联与溯源
- 关联实体：[[${entityRelPath}|${seed.entityTitleZh}]]
- 对比矩阵：[[${comparisonRelPath}|主流知识库构建方式对比]]
- 配套讲义：[[${labRelPath}|第 01 讲教学讲义与随堂自测]]
- 原始证据：[[${rawRelPath}|${seed.rawSampleTitleZh}]]

${USER_NOTES_START}
### 个人思考与课堂补充
- 在此记录你的手写感悟或讲课临场案例，AI 重新编译本页时绝不会覆盖此区域。
${USER_NOTES_END}
`
		: `---
type: concept
summary: "Three-layer knowledge architecture separating read-only raw sources, cited AI wiki pages, and deterministic MOC indexes"
updated: ${req.todayIso}
---

# ${seed.conceptTitleEn}

## Core synthesis
- Separates knowledge into a **read-only raw intake layer**, an **agent-compiled wiki layer**, and a **deterministic index & lint layer**, preventing note rot while keeping handwritten insights safe.

## Cross-links & provenance
- Related entity: [[${entityRelPath}|${seed.entityTitleEn}]]
- Comparison table: [[${comparisonRelPath}|Knowledge Workflow Comparison Matrix]]
- Teaching handout: [[${labRelPath}|Lesson 01 Handout and Quiz]]
- Primary source: [[${rawRelPath}|${seed.rawSampleTitleEn}]]

${USER_NOTES_START}
### Personal notes & annotations
- Write your own reflections or live teaching examples here. AI recompiles preserve this block verbatim.
${USER_NOTES_END}
`;

	const entityMd = isZh
		? `---
type: entity
summary: "直接复用本地桌面编码 Agent（${req.agentTarget} 等）编译 Markdown 知识库的零密钥工作流"
updated: ${req.todayIso}
---

# ${seed.entityTitleZh}

## 核心定位
- 无需在笔记软件内重复购买或填写第三方 API Key，直接利用电脑上已登录的 **${req.agentTarget}**（或 Claude Code / Codex / Cursor / 豆包）读取 \`AGENTS.md\` 完成批量提炼与巡检。

## 证据来源
- 关联概念：[[${conceptRelPath}|${seed.conceptTitleZh}]]
- 原始来源：[[${rawRelPath}|${seed.rawSampleTitleZh}]]

${USER_NOTES_START}
### 实操配置备忘
- 可在此补充团队或学员常用的本地工具命令与课堂演示技巧。
${USER_NOTES_END}
`
		: `---
type: entity
summary: "Zero-API-key workflow delegating markdown wiki compilation to desktop coding agents such as ${req.agentTarget}"
updated: ${req.todayIso}
---

# ${seed.entityTitleEn}

## Role & capabilities
- Reuses your authenticated desktop agent (**${req.agentTarget}**, Claude Code, Codex, or Cursor) guided by \`AGENTS.md\` instead of storing extra API keys inside plugins.

## Provenance
- Core concept: [[${conceptRelPath}|${seed.conceptTitleEn}]]
- Primary source: [[${rawRelPath}|${seed.rawSampleTitleEn}]]

${USER_NOTES_START}
### Operational notes
- Add local CLI flags or cohort setup tips here.
${USER_NOTES_END}
`;

	const comparisonMd = isZh
		? `---
type: comparison
summary: "传统收藏夹、纯向量 RAG 与三层编译式 AI Wiki 的横向对比"
updated: ${req.todayIso}
---

# 主流知识库构建方式对比 — ${topic}

| 维度 | 传统剪藏文件夹 | 纯向量切片检索 (RAG) | 三层编译式 AI Wiki |
| --- | --- | --- | --- |
| 原始资料安全性 | 原文易在整理时被误改 | 原文不变但缺乏可读结构 | \`00-Raw-Sources/\` 严格只读 |
| 跨资料矛盾识别 | 依赖人工记忆 | 切片孤立，难发现全局冲突 | 编译进 \`30-Comparisons/\` 显式对齐 |
| 个人手写批注保护 | 手动维护 | 无持久知识页 | \`USER_NOTES\` 锚点永久防覆盖 |
| 讲课与复习复用度 | 需从零重新备课 | 难以直接导出成体系讲义 | \`40-Teaching-Labs/\` 一键出讲义与测验 |

- 溯源引用：[[${rawRelPath}|${seed.rawSampleTitleZh}]] · [[${conceptRelPath}|${seed.conceptTitleZh}]]

${USER_NOTES_START}
### 选型结论与补充
- 在此补充针对当前课程或项目的具体落地判断。
${USER_NOTES_END}
`
		: `---
type: comparison
summary: "Trade-off matrix comparing raw bookmark folders, chunk-only RAG, and three-layer compiled AI wikis"
updated: ${req.todayIso}
---

# Knowledge Workflow Comparison Matrix — ${topic}

| Dimension | Raw Bookmark Folders | Chunk-Only Vector RAG | Three-Layer Compiled Wiki |
| --- | --- | --- | --- |
| Source integrity | Easy to accidentally overwrite | Intact but opaque chunks | \`00-Raw-Sources/\` strictly read-only |
| Cross-source contradictions | Manual memory only | Hard to spot across chunks | Explicitly mapped in \`30-Comparisons/\` |
| Handwritten note safety | Manual | No persistent wiki cards | Protected by \`USER_NOTES\` guards |
| Teaching & review readiness | Rebuild slides from scratch | Unstructured chat answers | Ready-to-teach handouts in \`40-Teaching-Labs/\` |

- Provenance: [[${rawRelPath}|${seed.rawSampleTitleEn}]] · [[${conceptRelPath}|${seed.conceptTitleEn}]]

${USER_NOTES_START}
### Synthesis notes
- Record your domain-specific takeaways here.
${USER_NOTES_END}
`;

	const labMd = isZh
		? `---
type: teaching-lab
summary: "第 01 讲标准备课讲义模板：含学习目标、课堂实操步骤、高频误区与随堂自测题"
updated: ${req.todayIso}
---

# 第 01 讲教学讲义与随堂自测 — ${topic}

## 1. 本讲学习目标
1. 理解为什么原始资料必须与 AI 编译卡片分层存放（参见 [[${conceptRelPath}|${seed.conceptTitleZh}]]）。
2. 掌握采集一段课堂实录并交由 [[${entityRelPath}|${seed.entityTitleZh}]] 编译成结构化卡片的完整闭环。

## 2. 课堂实操演练（15 分钟）
1. 打开 **WikiLoom 工作台**，点击「采集资料」粘贴一段真实课程笔记或文章摘要。
2. 点击「1. 编译新增原始资料」复制精准提示词，粘贴至 ${req.agentTarget} 执行。
3. 回到工作台点击「刷新目录」，检查新卡片双链与 \`USER_NOTES\` 手写保护区。

## 3. 学员高频误区
- **误区**：直接让 AI 修改原始课堂记录。
- **正解**：原始资料留作证据溯源（[[${rawRelPath}|示例原始课堂实录]]），所有提炼与重排均在 \`10–40\` 编译层完成。

## 4. 随堂自测题（含参考解析）
1. **问**：如果希望在概念卡中写下自己的独到案例，且不希望下次 AI 更新时被删掉，应写在哪里？
   - **答**：写在 \`USER_NOTES_START\` 与 \`USER_NOTES_END\` 标记之间。

${USER_NOTES_START}
### 讲师课后复盘与班级反馈
- 在此记录本节课学员提问亮点与下期迭代点。
${USER_NOTES_END}
`
		: `---
type: teaching-lab
summary: "Lesson 01 teaching handout template with learning objectives, live lab steps, common pitfalls, and review quiz"
updated: ${req.todayIso}
---

# Lesson 01 Handout and Quiz — ${topic}

## 1. Learning objectives
1. Understand why primary sources stay isolated from compiled wiki cards (see [[${conceptRelPath}|${seed.conceptTitleEn}]]).
2. Run an end-to-end intake and compilation cycle with [[${entityRelPath}|${seed.entityTitleEn}]].

## 2. Guided live lab (15 min)
1. Open the **WikiLoom workbench** and select **Capture** to save a raw transcript or article excerpt.
2. Select **1. Compile new raw sources** to copy the context-exact prompt into ${req.agentTarget}.
3. Select **Sync MOC** to refresh the master index and verify provenance links.

## 3. Common student pitfalls
- **Pitfall**: Asking an LLM to rewrite raw lecture notes in place.
- **Fix**: Keep primary evidence immutable ([[${rawRelPath}|Starter raw transcript]]) and compile structured cards into layers \`10–40\`.

## 4. Quick comprehension check
1. **Q**: Where should personal insights or live classroom examples live so AI recompiles never erase them?
   - **A**: Inside the \`USER_NOTES_START ... USER_NOTES_END\` block.

${USER_NOTES_START}
### Instructor retrospective & cohort feedback
- Log student questions and improvements for the next cohort session here.
${USER_NOTES_END}
`;

	const mocMd = isZh
		? `# ${topic} — 知识库总索引（MOC）

> 架构说明：[[${root}/WIKI_SCHEMA|WIKI_SCHEMA]] · 编译指令：[[${root}/AGENTS|AGENTS]] · 巡检清单：[[${root}/99-Wiki-Lint-Checklist|99-Wiki-Lint-Checklist]]

${AUTO_MOC_START}
## 概念卡片（10-Concepts · 1）
- [[${conceptRelPath}|${seed.conceptTitleZh}]] — 原始资料只读隔离、AI 结构化编译与手写批注无损保护的三层知识库方法

## 实体与工具百科（20-Entities · 1）
- [[${entityRelPath}|${seed.entityTitleZh}]] — 直接复用本地桌面编码 Agent（${req.agentTarget} 等）编译 Markdown 知识库的零密钥工作流

## 横向对比矩阵（30-Comparisons · 1）
- [[${comparisonRelPath}|主流知识库构建方式对比 — ${topic}]] — 传统收藏夹、纯向量 RAG 与三层编译式 AI Wiki 的横向对比

## 课程讲义与实操练习（40-Teaching-Labs · 1）
- [[${labRelPath}|第 01 讲教学讲义与随堂自测 — ${topic}]] — 第 01 讲标准备课讲义模板：含学习目标、课堂实操步骤、高频误区与随堂自测题
${AUTO_MOC_END}

${USER_NOTES_START}
## 置顶导读与学习路线（手写保护区）
- 在此编写本知识库或课程班级的导读寄语，刷新总目录时此区块永久保留。
${USER_NOTES_END}
`
		: `# ${topic} — Master Index (MOC)

> Architecture: [[${root}/WIKI_SCHEMA|WIKI_SCHEMA]] · Agent rules: [[${root}/AGENTS|AGENTS]] · Hygiene checklist: [[${root}/99-Wiki-Lint-Checklist|99-Wiki-Lint-Checklist]]

${AUTO_MOC_START}
## Concept cards (10-Concepts · 1)
- [[${conceptRelPath}|${seed.conceptTitleEn}]] — Three-layer knowledge architecture separating read-only raw sources, cited AI wiki pages, and deterministic MOC indexes

## Entities & tools (20-Entities · 1)
- [[${entityRelPath}|${seed.entityTitleEn}]] — Zero-API-key workflow delegating markdown wiki compilation to desktop coding agents such as ${req.agentTarget}

## Comparison matrices (30-Comparisons · 1)
- [[${comparisonRelPath}|Knowledge Workflow Comparison Matrix — ${topic}]] — Trade-off matrix comparing raw bookmark folders, chunk-only RAG, and three-layer compiled AI wikis

## Teaching handouts & labs (40-Teaching-Labs · 1)
- [[${labRelPath}|Lesson 01 Handout and Quiz — ${topic}]] — Lesson 01 teaching handout template with learning objectives, live lab steps, common pitfalls, and review quiz
${AUTO_MOC_END}

${USER_NOTES_START}
## Pinned reading roadmap (protected user notes)
- Add your custom course syllabus or pinned notes here. Syncing MOC preserves this section verbatim.
${USER_NOTES_END}
`;

	const lintChecklistMd = isZh
		? `# 99-Wiki-Lint-Checklist · 知识库周期巡检清单

- [ ] \`00-Raw-Sources/\` 中新增的课堂实录、文献与剪藏已全部被至少一张知识卡片引用。
- [ ] 工作台「巡检问题」列表为零断链（Broken Links）、零孤立卡片（Orphans）。
- [ ] 所有编译层卡片均包含 \`USER_NOTES_START ... USER_NOTES_END\` 手写保护区。
- [ ] 不同资料间的观点分歧已显式整理到 \`30-Comparisons/\` 横向对比表中。
- [ ] 本周新增知识点已更新至 \`90-Wiki-Index-MOC.md\`（可在工作台一键刷新）。
`
		: `# 99-Wiki-Lint-Checklist · Weekly Wiki Hygiene

- [ ] Every raw file inside \`00-Raw-Sources/\` is cited by at least one compiled wiki page.
- [ ] Zero unresolved \`[[wikilinks]]\` and zero orphan wiki cards in the WikiLoom workbench.
- [ ] Every compiled card includes a \`USER_NOTES_START ... USER_NOTES_END\` protection block.
- [ ] Conflicting claims across sources are documented in \`30-Comparisons/\`.
- [ ] \`90-Wiki-Index-MOC.md\` reflects all current pages (use Sync MOC in the workbench).
`;

	const files: GeneratedVaultFile[] = [
		{ path: `${root}/WIKI_SCHEMA.md`, content: schemaMd },
		{ path: `${root}/AGENTS.md`, content: agentRuleMd },
		{ path: `${root}/90-Wiki-Index-MOC.md`, content: mocMd },
		{ path: `${root}/99-Wiki-Lint-Checklist.md`, content: lintChecklistMd },
		{ path: `${root}/00-Raw-Sources/README-INTAKE.md`, content: intakeReadmeMd },
		{ path: `${rawRelPath}.md`, content: rawSampleMd },
		{ path: `${conceptRelPath}.md`, content: conceptMd },
		{ path: `${entityRelPath}.md`, content: entityMd },
		{ path: `${comparisonRelPath}.md`, content: comparisonMd },
		{ path: `${labRelPath}.md`, content: labMd },
	];

	if (req.generateDualAgentRules) {
		files.splice(2, 0, {
			path: `${root}/CLAUDE.md`,
			content: agentRuleMd,
		});
	}

	return files;
}
