export type WikiPresetId = "course" | "academic" | "ai-eng" | "industry";

export type AgentTargetId =
	| "WorkBuddy"
	| "Doubao"
	| "Claude Code"
	| "Codex"
	| "Cursor";

export type UiLanguageSetting = "auto" | "zh" | "en";
export type ResolvedLanguage = "zh" | "en";

export type RawCategoryId = "lectures" | "papers" | "web" | "notes";

export interface WikiLoomSettings {
	wikiRoot: string;
	wikiTopic: string;
	defaultPreset: WikiPresetId;
	agentTarget: AgentTargetId;
	language: UiLanguageSetting;
	generateDualAgentRules: boolean;
}

export const DEFAULT_SETTINGS: WikiLoomSettings = {
	wikiRoot: "ai-wiki",
	wikiTopic: "AI Applied Knowledge Base",
	defaultPreset: "course",
	agentTarget: "WorkBuddy",
	language: "auto",
	generateDualAgentRules: true,
};

export interface BlueprintRequest {
	wikiRoot: string;
	topic: string;
	preset: WikiPresetId;
	agentTarget: AgentTargetId;
	lang: ResolvedLanguage;
	generateDualAgentRules: boolean;
	todayIso: string;
}

export interface GeneratedVaultFile {
	path: string;
	content: string;
}

export interface VaultWriteSummary {
	created: string[];
	skipped: string[];
	mocPath: string;
}

export interface WikiFileEntry {
	path: string;
	basename: string;
	title: string;
	summary: string;
	outgoingTargets: string[];
	unresolvedTargets: string[];
	hasUserNotesGuard: boolean;
	mtime: number;
}

export interface BrokenLinkFinding {
	sourcePath: string;
	missingTarget: string;
}

export interface WikiVaultSnapshot {
	wikiRoot: string;
	exists: boolean;
	files: WikiFileEntry[];
}

export interface WikiAuditReport {
	wikiRoot: string;
	exists: boolean;
	rawFiles: WikiFileEntry[];
	uncompiledRawFiles: WikiFileEntry[];
	conceptFiles: WikiFileEntry[];
	entityFiles: WikiFileEntry[];
	comparisonFiles: WikiFileEntry[];
	labFiles: WikiFileEntry[];
	compiledFiles: WikiFileEntry[];
	orphanWikiFiles: WikiFileEntry[];
	brokenLinks: BrokenLinkFinding[];
	missingUserNotesFiles: WikiFileEntry[];
	totalIssues: number;
	healthScore: number;
}

export interface RawIntakeDraft {
	title: string;
	category: RawCategoryId;
	sourceMeta: string;
	body: string;
}
