import { USER_NOTES_END, USER_NOTES_START } from "../blueprint/generator";
import type {
	AgentTargetId,
	ResolvedLanguage,
	WikiAuditReport,
} from "../shared/types";

export interface PromptBuildContext {
	report: WikiAuditReport;
	topic: string;
	agentTarget: AgentTargetId;
	lang: ResolvedLanguage;
	focusRawPaths?: string[];
}

export function buildIngestPrompt(ctx: PromptBuildContext): string {
	const { report, agentTarget, lang } = ctx;
	const root = report.wikiRoot;
	const isZh = lang === "zh";
	const pendingPaths =
		ctx.focusRawPaths && ctx.focusRawPaths.length > 0
			? ctx.focusRawPaths
			: report.uncompiledRawFiles.length > 0
				? report.uncompiledRawFiles.map((f) => f.path)
				: report.rawFiles.map((f) => f.path);

	const sourceBullets =
		pendingPaths.length > 0
			? pendingPaths.map((p) => `- \`${p}\``).join("\n")
			: `- \`${root}/00-Raw-Sources/\` (${isZh ? "扫描全部新增 Markdown 原始资料" : "scan all raw markdown files"})`;

	if (isZh) {
		return `请作为 **${agentTarget}** 知识库编译器，先阅读 \`${root}/WIKI_SCHEMA.md\` 与 \`${root}/AGENTS.md\`，然后将以下待编译原始资料提炼整合进知识库：

### 待编译原始资料（严格只读，严禁修改原文）
${sourceBullets}

### 编译输出要求
1. **结构化拆解与关联**：
   - 将核心理论/概念提炼或增量合并至 \`${root}/10-Concepts/\`
   - 将工具/模型/人物/数据集提炼或增量合并至 \`${root}/20-Entities/\`
   - 若存在多方案优劣对比或不同资料间的观点冲突，更新至 \`${root}/30-Comparisons/\`
2. **强制溯源双链**：每张知识卡片包含 YAML frontmatter（\`type\`、\`summary\`、\`updated\`），并用 \`[[${root}/00-Raw-Sources/...]]\` 精确回指原始资料。
3. **手写批注零损保护**：编辑已有卡片时，必须原封不动保留 \`${USER_NOTES_START}\` 与 \`${USER_NOTES_END}\` 之间的所有手写内容；新建卡片末尾必须附上该保护区块。
4. **更新总目录**：将新增或更新的页面同步登记至 \`${root}/90-Wiki-Index-MOC.md\` 的 \`AUTO_MOC\` 区块。`;
	}

	return `Act as the **${agentTarget}** wiki compiler. Read \`${root}/WIKI_SCHEMA.md\` and \`${root}/AGENTS.md\` first, then compile the following raw sources into the structured wiki:

### Pending raw sources (strictly read-only — never modify original files)
${sourceBullets}

### Compilation requirements
1. **Structured synthesis**:
   - Extract or merge atomic concepts into \`${root}/10-Concepts/\`
   - Extract or merge named tools, models, authors, or datasets into \`${root}/20-Entities/\`
   - Document trade-offs or conflicting claims across sources in \`${root}/30-Comparisons/\`
2. **Mandatory provenance**: Add YAML frontmatter (\`type\`, \`summary\`, \`updated\`) and cite exact source files via \`[[${root}/00-Raw-Sources/...]]\`.
3. **Lossless user-note protection**: Keep every byte inside \`${USER_NOTES_START} ... ${USER_NOTES_END}\` intact when updating existing cards, and append a guard block to new cards.
4. **Master index sync**: Update the \`AUTO_MOC\` section inside \`${root}/90-Wiki-Index-MOC.md\`.`;
}

export function buildTeachingHandoutPrompt(ctx: PromptBuildContext): string {
	const { report, topic, agentTarget, lang } = ctx;
	const root = report.wikiRoot;
	const isZh = lang === "zh";
	const cleanTopic = topic.trim() || (isZh ? "当前专题课程" : "Current Course Module");
	const recentCards = report.compiledFiles.slice(0, 12).map((f) => `- \`${f.path}\``);
	const cardList =
		recentCards.length > 0
			? recentCards.join("\n")
			: `- \`${root}/10-Concepts/\`, \`${root}/20-Entities/\`, \`${root}/30-Comparisons/\``;

	if (isZh) {
		return `请作为 **${agentTarget}** 课程教研助教，基于 \`${root}/\` 知识库（主题：「${cleanTopic}」）生成一份可直接用于讲课与学员复习的实战讲义：

### 参考知识卡片范围
${cardList}

### 输出文件与结构要求
请在 \`${root}/40-Teaching-Labs/\` 下新建或增量更新讲义文档，包含以下 5 个模块：
1. **本讲核心学习目标**（3 条可检验的能力结果）
2. **知识点逻辑串讲**（用 \`[[双向链接]]\` 串联 \`10-Concepts/\`、\`20-Entities/\` 与 \`30-Comparisons/\` 中的卡片，并回指 \`00-Raw-Sources/\` 原始出处）
3. **课堂实操演练步骤（Step-by-Step Lab）**（学员可跟着一步步复现的实操流程）
4. **学员高频误区与排坑对照表**
5. **5 道随堂自测题（附折叠或分步参考解析）**
- 末尾必须附带 \`${USER_NOTES_START} ... ${USER_NOTES_END}\` 讲师课后复盘保护区，并同步登记到 \`${root}/90-Wiki-Index-MOC.md\`。`;
	}

	return `Act as the **${agentTarget}** teaching assistant. Using the compiled wiki under \`${root}/\` (topic: "${cleanTopic}"), generate a ready-to-teach lesson handout and student lab:

### Compiled cards in scope
${cardList}

### Deliverable structure
Create or update a handout inside \`${root}/40-Teaching-Labs/\` containing:
1. **Learning objectives** (3 concrete outcomes)
2. **Concept walkthrough** (interlinked via \`[[wikilinks]]\` to \`10-Concepts/\`, \`20-Entities/\`, \`30-Comparisons/\`, and primary sources in \`00-Raw-Sources/\`)
3. **Step-by-step live lab** (reproducible hands-on exercise for students)
4. **Common pitfalls & troubleshooting table**
5. **5 comprehension quiz questions with answer explanations**
- Include a \`${USER_NOTES_START} ... ${USER_NOTES_END}\` instructor retrospective block at the bottom and register the handout in \`${root}/90-Wiki-Index-MOC.md\`.`;
}

export function buildLintRepairPrompt(ctx: PromptBuildContext): string {
	const { report, agentTarget, lang } = ctx;
	const root = report.wikiRoot;
	const isZh = lang === "zh";

	const brokenLines =
		report.brokenLinks.length > 0
			? report.brokenLinks
					.slice(0, 25)
					.map((b) => `- \`${b.sourcePath}\` -> \`[[${b.missingTarget}]]\``)
					.join("\n")
			: isZh
				? "- 无失效双链"
				: "- None detected";

	const orphanLines =
		report.orphanWikiFiles.length > 0
			? report.orphanWikiFiles.map((f) => `- \`${f.path}\``).join("\n")
			: isZh
				? "- 无孤立卡片"
				: "- None detected";

	const guardLines =
		report.missingUserNotesFiles.length > 0
			? report.missingUserNotesFiles.map((f) => `- \`${f.path}\``).join("\n")
			: isZh
				? "- 全部卡片均已包含保护区"
				: "- All cards have guard blocks";

	if (isZh) {
		return `请作为 **${agentTarget}** 知识库巡检维护员，根据 \`${root}/AGENTS.md\` 修复以下离线巡检发现的结构问题（严禁修改 \`${root}/00-Raw-Sources/\` 原文，并完整保留所有 \`${USER_NOTES_START} ... ${USER_NOTES_END}\` 区块）：

### 1. 失效双向链接（需修正目标路径或补建缺失概念卡）
${brokenLines}

### 2. 孤立知识卡片（需补充上下文双链并回指原始资料）
${orphanLines}

### 3. 缺少手写保护锚点的编译页（需在末尾补齐 \`${USER_NOTES_START} ... ${USER_NOTES_END}\`）
${guardLines}

修复完成后，请同步刷新 \`${root}/90-Wiki-Index-MOC.md\` 的 \`AUTO_MOC\` 区块。`;
	}

	return `Act as the **${agentTarget}** wiki maintainer. Follow \`${root}/AGENTS.md\` to repair the structural findings below (keep \`${root}/00-Raw-Sources/\` strictly read-only and preserve every \`${USER_NOTES_START} ... ${USER_NOTES_END}\` block):

### 1. Unresolved wikilinks (fix target path or create the missing card)
${brokenLines}

### 2. Orphan wiki cards (connect with bidirectional links and raw-source citations)
${orphanLines}

### 3. Cards missing handwritten protection blocks (append \`${USER_NOTES_START} ... ${USER_NOTES_END}\`)
${guardLines}

After repairing, update the \`AUTO_MOC\` block in \`${root}/90-Wiki-Index-MOC.md\`.`;
}
