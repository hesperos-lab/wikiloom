import { getLanguage, requireApiVersion } from "obsidian";
import type {
	ResolvedLanguage,
	UiLanguageSetting,
	WikiPresetId,
	RawCategoryId,
} from "./types";

export interface WikiStrings {
	viewTitle: string;
	ribbonTooltip: string;
	subtitle: string;
	refreshTooltip: string;
	openMocTooltip: string;
	kpiRaw: string;
	kpiPending: string;
	kpiCompiled: string;
	kpiHealth: string;
	kpiSyncedTag: string;
	kpiNeedsCompileTag: string;
	kpiIssuesUnit: string;
	btnScaffold: string;
	btnIntake: string;
	btnRebuildMoc: string;
	sectionDispatch: string;
	promptIngestTitle: string;
	promptIngestDesc: string;
	promptTeachingTitle: string;
	promptTeachingDesc: string;
	promptRepairTitle: string;
	promptRepairDesc: string;
	badgeCopy: string;
	badgeCopied: string;
	searchPlaceholder: string;
	searchClearTooltip: string;
	tabPending: string;
	tabIssues: string;
	tabPages: string;
	emptyNotInitialized: string;
	emptyNoPending: string;
	emptyNoIssues: string;
	emptyNoPages: string;
	pillUncompiled: string;
	pillOrphan: string;
	pillBrokenLink: string;
	pillNoGuard: string;
	noticeCopiedPrompt: string;
	noticeMocRebuilt: string;
	noticeMocMissing: string;
	noticeScaffoldDone: (created: number, skipped: number) => string;
	noticeIntakeSaved: (path: string) => string;
	noticeTitleRequired: string;
	modalScaffoldTitle: string;
	modalScaffoldDesc: string;
	labelPreset: string;
	labelWikiRoot: string;
	hintWikiRoot: string;
	labelTopic: string;
	placeholderTopic: string;
	labelAgent: string;
	btnCreateScaffold: string;
	modalIntakeTitle: string;
	modalIntakeDesc: string;
	labelIntakeTitle: string;
	placeholderIntakeTitle: string;
	labelIntakeCategory: string;
	labelIntakeSource: string;
	placeholderIntakeSource: string;
	labelIntakeBody: string;
	placeholderIntakeBody: string;
	btnSaveOnly: string;
	btnSaveAndCopy: string;
	settingsHeadingCore: string;
	settingsWikiRootName: string;
	settingsWikiRootDesc: string;
	settingsTopicName: string;
	settingsTopicDesc: string;
	settingsPresetName: string;
	settingsPresetDesc: string;
	settingsAgentName: string;
	settingsAgentDesc: string;
	settingsDualRulesName: string;
	settingsDualRulesDesc: string;
	settingsLangName: string;
	settingsLangDesc: string;
	presets: Record<WikiPresetId, { name: string; desc: string }>;
	categories: Record<RawCategoryId, string>;
}

const ZH_STRINGS: WikiStrings = {
	viewTitle: "WikiLoom 知识库工作台",
	ribbonTooltip: "打开 WikiLoom 知识库工作台",
	subtitle: "三层编译式 AI 知识库 · 零 API Key 离线巡检",
	refreshTooltip: "重新扫描知识库状态",
	openMocTooltip: "打开 90-Wiki-Index-MOC 总目录",
	kpiRaw: "原始资料 (Raw)",
	kpiPending: "待编译资料",
	kpiCompiled: "已编译知识页",
	kpiHealth: "健康度评分",
	kpiSyncedTag: "全部就绪",
	kpiNeedsCompileTag: "待编译",
	kpiIssuesUnit: "项待修",
	btnScaffold: "初始化库",
	btnIntake: "采集资料",
	btnRebuildMoc: "刷新目录",
	sectionDispatch: "AI 编译指令一键复制",
	promptIngestTitle: "1. 编译新增原始资料",
	promptIngestDesc: "提取概念卡、实体百科与对比表，自动保留个人手写批注",
	promptTeachingTitle: "2. 生成课程讲义与随堂练习",
	promptTeachingDesc: "面向讲课与带班：一键汇编教学大纲、实操案例与 5 道自测题",
	promptRepairTitle: "3. 修复失效双链与孤立卡片",
	promptRepairDesc: "自动补齐双向链接、修复断链并补全手写保护锚点",
	badgeCopy: "复制指令",
	badgeCopied: "已复制",
	searchPlaceholder: "筛选文件、断链或概念卡片…",
	searchClearTooltip: "清空筛选",
	tabPending: "待编译",
	tabIssues: "巡检问题",
	tabPages: "知识卡片",
	emptyNotInitialized: "当前目录尚未创建三层知识库骨架，点击上方「初始化库」即可一键生成。",
	emptyNoPending: "00-Raw-Sources 中的原始资料均已被知识卡片引用编译。",
	emptyNoIssues: "零断链、零孤立卡片，所有页面均包含手写保护区。",
	emptyNoPages: "暂无匹配的已编译知识卡片。",
	pillUncompiled: "未引用",
	pillOrphan: "孤立页",
	pillBrokenLink: "失效双链",
	pillNoGuard: "缺保护区",
	noticeCopiedPrompt: "已复制 AI 编译指令，可直接粘贴至桌面 Agent 执行。",
	noticeMocRebuilt: "已无损刷新 90-Wiki-Index-MOC 总索引。",
	noticeMocMissing: "未找到知识库目录，请先执行「初始化库」。",
	noticeScaffoldDone: (created, skipped) =>
		`知识库初始化完成：新建 ${created} 个文件，跳过 ${skipped} 个已有文件。`,
	noticeIntakeSaved: (path) => `原始资料已保存至 ${path}`,
	noticeTitleRequired: "请输入资料标题。",
	modalScaffoldTitle: "一键创建三层编译式 AI 知识库",
	modalScaffoldDesc:
		"遵循卡帕西（Karpathy）三层 LLM Wiki 范式：原始资料只读隔离、概念/实体/对比/讲义结构化编译、个人手写批注区永久防覆盖。",
	labelPreset: "选择知识库场景模板",
	labelWikiRoot: "知识库存放目录（相对于当前库根目录）",
	hintWikiRoot: "已存在的同名文件会自动跳过，绝不覆盖现有笔记。",
	labelTopic: "知识库主题或课程名称",
	placeholderTopic: "例如：AI 智能体实战训练营 / 多模态文献综述",
	labelAgent: "常用桌面 AI 编译工具",
	btnCreateScaffold: "一键生成知识库骨架",
	modalIntakeTitle: "快速采集原始资料（只读层）",
	modalIntakeDesc:
		"将课堂逐字稿、文献摘要、网页剪藏或学员答疑存入 00-Raw-Sources/，随后一键复制编译指令交给 AI 提炼。",
	labelIntakeTitle: "资料标题",
	placeholderIntakeTitle: "例如：第 03 讲 Prompt 工程与上下文编排课堂实录",
	labelIntakeCategory: "资料分类目录",
	labelIntakeSource: "来源链接或作者备注（选填）",
	placeholderIntakeSource: "例如：https://... 或 2026 秋季班直播答疑",
	labelIntakeBody: "原始正文内容",
	placeholderIntakeBody: "在此粘贴课堂笔记、文章正文、论文摘要或案例记录…",
	btnSaveOnly: "仅保存资料",
	btnSaveAndCopy: "保存并复制编译指令",
	settingsHeadingCore: "知识库工作流默认配置",
	settingsWikiRootName: "默认知识库目录",
	settingsWikiRootDesc: "三层知识库在当前库中的相对路径（例如 ai-wiki 或 course-wiki）。",
	settingsTopicName: "默认主题名称",
	settingsTopicDesc: "生成总目录（MOC）与教学讲义指令时使用的知识库标题。",
	settingsPresetName: "默认场景模板",
	settingsPresetDesc: "新建知识库骨架时默认选中的领域结构。",
	settingsAgentName: "默认 AI 编译客户端",
	settingsAgentDesc: "一键复制编译指令时针对的本地或桌面 Agent。",
	settingsDualRulesName: "同时生成 AGENTS.md 与 CLAUDE.md",
	settingsDualRulesDesc: "让 WorkBuddy、Codex、Cursor 与 Claude Code 打开目录即可自动读取编译规范。",
	settingsLangName: "界面与模板语言",
	settingsLangDesc: "默认自动跟随客户端语言，也可手动固定为中文或英文。",
	presets: {
		course: {
			name: "课程讲义与教学知识库",
			desc: "含课堂逐字稿、答疑库、知识点卡、工具百科与随堂讲义/自测题库",
		},
		academic: {
			name: "科研文献与学位论文",
			desc: "含论文精读源、核心方法卡、数据集/基线百科与横向对比矩阵",
		},
		"ai-eng": {
			name: "AI 工程与技术研发",
			desc: "含架构设计源、协议概念卡、框架组件库与技术选型对比表",
		},
		industry: {
			name: "行业研究与商业分析",
			desc: "含研报访谈源、商业模型卡、公司/产品档案与竞品对比矩阵",
		},
	},
	categories: {
		lectures: "lectures · 课堂讲稿与答疑",
		papers: "papers · 论文与深度文献",
		web: "web · 网页文章剪藏",
		notes: "notes · 随手灵感与访谈",
	},
};

const EN_STRINGS: WikiStrings = {
	viewTitle: "WikiLoom workbench",
	ribbonTooltip: "Open WikiLoom workbench",
	subtitle: "Three-layer compiled AI wiki · zero-key offline linter",
	refreshTooltip: "Rescan wiki health",
	openMocTooltip: "Open 90-Wiki-Index-MOC master index",
	kpiRaw: "Raw sources",
	kpiPending: "Uncompiled",
	kpiCompiled: "Compiled pages",
	kpiHealth: "Health score",
	kpiSyncedTag: "In sync",
	kpiNeedsCompileTag: "Pending",
	kpiIssuesUnit: "issues",
	btnScaffold: "Scaffold",
	btnIntake: "Capture",
	btnRebuildMoc: "Sync MOC",
	sectionDispatch: "One-click agent compiler prompts",
	promptIngestTitle: "1. Compile new raw sources",
	promptIngestDesc: "Extract concepts, entities, and comparison tables while preserving user notes",
	promptTeachingTitle: "2. Generate lesson handout & quiz",
	promptTeachingDesc: "For teaching & cohorts: synthesize a structured lecture guide, lab, and 5-question quiz",
	promptRepairTitle: "3. Repair broken links & orphans",
	promptRepairDesc: "Fix unresolved wikilinks, connect orphan pages, and restore user-note guards",
	badgeCopy: "Copy",
	badgeCopied: "Copied",
	searchPlaceholder: "Filter files, broken links, or wiki cards…",
	searchClearTooltip: "Clear filter",
	tabPending: "Pending",
	tabIssues: "Issues",
	tabPages: "Wiki cards",
	emptyNotInitialized: "No three-layer wiki found in this folder yet. Select Scaffold above to generate it.",
	emptyNoPending: "Every file in 00-Raw-Sources is cited by at least one compiled wiki card.",
	emptyNoIssues: "Zero broken links, zero orphan pages, and all user-note guards are intact.",
	emptyNoPages: "No compiled wiki cards match the current filter.",
	pillUncompiled: "Uncited",
	pillOrphan: "Orphan",
	pillBrokenLink: "Broken link",
	pillNoGuard: "No guard",
	noticeCopiedPrompt: "Compiler prompt copied to clipboard. Paste it into your coding agent.",
	noticeMocRebuilt: "Updated 90-Wiki-Index-MOC without touching personal notes.",
	noticeMocMissing: "Wiki folder not found. Run Scaffold first.",
	noticeScaffoldDone: (created, skipped) =>
		`Wiki scaffold ready: created ${created} files, skipped ${skipped} existing files.`,
	noticeIntakeSaved: (path) => `Saved raw source to ${path}`,
	noticeTitleRequired: "Please enter a source title.",
	modalScaffoldTitle: "Scaffold three-layer compiled AI wiki",
	modalScaffoldDesc:
		"Follows the three-layer LLM wiki architecture: read-only raw sources, cited concept/entity/comparison/lab cards, and protected personal note blocks.",
	labelPreset: "Domain blueprint preset",
	labelWikiRoot: "Wiki folder path (relative to vault root)",
	hintWikiRoot: "Existing files are never overwritten.",
	labelTopic: "Wiki topic or course title",
	placeholderTopic: "e.g. Applied AI Engineering Cohort / Multimodal Literature Wiki",
	labelAgent: "Preferred desktop coding agent",
	btnCreateScaffold: "Create wiki blueprint",
	modalIntakeTitle: "Capture raw source (read-only layer)",
	modalIntakeDesc:
		"Save lecture transcripts, paper notes, web clips, or cohort Q&A into 00-Raw-Sources/, then copy the compile prompt for your agent.",
	labelIntakeTitle: "Source title",
	placeholderIntakeTitle: "e.g. Lecture 03 context engineering transcript",
	labelIntakeCategory: "Raw source subfolder",
	labelIntakeSource: "Source URL or speaker note (optional)",
	placeholderIntakeSource: "e.g. https://... or Fall Cohort Q&A",
	labelIntakeBody: "Raw markdown content",
	placeholderIntakeBody: "Paste lecture transcript, article excerpt, paper abstract, or raw notes…",
	btnSaveOnly: "Save source",
	btnSaveAndCopy: "Save & copy compile prompt",
	settingsHeadingCore: "Wiki workflow defaults",
	settingsWikiRootName: "Default wiki folder",
	settingsWikiRootDesc: "Vault-relative path for your three-layer wiki (for example ai-wiki or course-wiki).",
	settingsTopicName: "Default wiki topic",
	settingsTopicDesc: "Title used when generating master indexes and teaching handout prompts.",
	settingsPresetName: "Default blueprint preset",
	settingsPresetDesc: "Preset preselected when opening the wiki scaffold wizard.",
	settingsAgentName: "Default coding agent",
	settingsAgentDesc: "Target agent tailored in one-click compiler prompts.",
	settingsDualRulesName: "Generate both AGENTS.md and CLAUDE.md",
	settingsDualRulesDesc: "Allows WorkBuddy, Codex, Cursor, and Claude Code to read compiler rules automatically.",
	settingsLangName: "Interface and template language",
	settingsLangDesc: "Follow the app locale automatically or pin Chinese or English.",
	presets: {
		course: {
			name: "Course & cohort teaching wiki",
			desc: "Lecture transcripts, Q&A logs, concept cards, tool sheets, and lesson handouts with quizzes",
		},
		academic: {
			name: "Academic literature & thesis",
			desc: "Paper summaries, core methods, datasets/baselines, and synthesis matrices",
		},
		"ai-eng": {
			name: "AI engineering & systems",
			desc: "Design docs, architecture concepts, framework references, and trade-off matrices",
		},
		industry: {
			name: "Industry & market research",
			desc: "Field interviews, business frameworks, company profiles, and competitor tables",
		},
	},
	categories: {
		lectures: "lectures · Lecture transcripts & Q&A",
		papers: "papers · Papers & literature",
		web: "web · Web articles & clips",
		notes: "notes · Field notes & memos",
	},
};

export function resolveLanguage(setting: UiLanguageSetting): ResolvedLanguage {
	if (setting === "zh" || setting === "en") {
		return setting;
	}
	let rawLocale = "";
	if (typeof requireApiVersion === "function" && requireApiVersion("1.8.7")) {
		rawLocale = getLanguage();
	} else if (typeof navigator !== "undefined") {
		rawLocale = navigator.language;
	}
	const locale = (rawLocale || "en").toLowerCase();
	return locale.startsWith("zh") ? "zh" : "en";
}

export function getStrings(lang: ResolvedLanguage): WikiStrings {
	return lang === "zh" ? ZH_STRINGS : EN_STRINGS;
}
