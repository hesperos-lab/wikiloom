import { ItemView, TFile, WorkspaceLeaf, debounce, setIcon } from "obsidian";
import { auditVaultWiki } from "../audit/vault-scanner";
import {
	buildIngestPrompt,
	buildLintRepairPrompt,
	buildTeachingHandoutPrompt,
} from "../prompts/compiler-prompts";
import { getStrings, resolveLanguage } from "../shared/i18n";
import type { AgentTargetId, WikiAuditReport } from "../shared/types";
import type WikiLoomPlugin from "../main";

export const VIEW_TYPE_WIKILOOM = "wikiloom-workbench-view";

type ExplorerTab = "pending" | "issues" | "pages";

interface DisplayRow {
	title: string;
	meta: string;
	pill: string;
	openPath: string;
}

const AGENT_LIST: AgentTargetId[] = [
	"WorkBuddy",
	"Doubao",
	"Claude Code",
	"Codex",
	"Cursor",
];

export class WikiLoomWorkbenchView extends ItemView {
	private readonly plugin: WikiLoomPlugin;
	private activeTab: ExplorerTab = "pending";
	private filterQuery = "";
	private latestReport: WikiAuditReport | null = null;
	private copiedKey: "ingest" | "teaching" | "repair" | null = null;
	private listBodyEl: HTMLElement | null = null;

	constructor(leaf: WorkspaceLeaf, plugin: WikiLoomPlugin) {
		super(leaf);
		this.plugin = plugin;
	}

	getViewType(): string {
		return VIEW_TYPE_WIKILOOM;
	}

	getDisplayText(): string {
		const lang = resolveLanguage(this.plugin.settings.language);
		return getStrings(lang).viewTitle;
	}

	getIcon(): string {
		return "library";
	}

	async onOpen(): Promise<void> {
		const scheduleRefresh = debounce(
			() => {
				void this.refresh();
			},
			320,
			true
		);

		this.registerEvent(this.app.vault.on("create", scheduleRefresh));
		this.registerEvent(this.app.vault.on("delete", scheduleRefresh));
		this.registerEvent(this.app.vault.on("rename", scheduleRefresh));
		this.registerEvent(this.app.metadataCache.on("resolved", scheduleRefresh));

		await this.refresh();
	}

	async refresh(): Promise<void> {
		this.latestReport = await auditVaultWiki(this.app, this.plugin.settings.wikiRoot);
		this.renderFullView();
	}

	private renderFullView(): void {
		const container = this.contentEl;
		container.empty();
		container.addClass("wl-scope");

		const report = this.latestReport;
		if (!report) {
			return;
		}

		const lang = resolveLanguage(this.plugin.settings.language);
		const t = getStrings(lang);

		// Header
		const header = container.createDiv({ cls: "wl-header" });
		const headerLeft = header.createDiv({ cls: "wl-header-left" });
		const titleRow = headerLeft.createDiv({ cls: "wl-title-row" });
		titleRow.createSpan({ cls: "wl-title", text: "WikiLoom" });
		titleRow.createSpan({
			cls: "wl-root-pill",
			text: report.wikiRoot,
			attr: { "aria-label": report.wikiRoot },
		});
		headerLeft.createDiv({ cls: "wl-subtitle", text: t.subtitle });

		const headerActions = header.createDiv({ cls: "wl-header-actions" });
		const mocBtn = headerActions.createEl("button", {
			cls: "wl-icon-btn",
			attr: { type: "button", "aria-label": t.openMocTooltip },
		});
		setIcon(mocBtn, "compass");
		mocBtn.addEventListener("click", () => {
			void this.plugin.openMocFile();
		});

		const refreshBtn = headerActions.createEl("button", {
			cls: "wl-icon-btn",
			attr: { type: "button", "aria-label": t.refreshTooltip },
		});
		setIcon(refreshBtn, "refresh-cw");
		refreshBtn.addEventListener("click", () => {
			void this.refresh();
		});

		// 4 KPI Cards
		const kpiGrid = container.createDiv({ cls: "wl-kpi-grid" });
		this.renderKpiCard(
			kpiGrid,
			t.kpiRaw,
			String(report.rawFiles.length),
			report.uncompiledRawFiles.length === 0 ? t.kpiSyncedTag : t.kpiNeedsCompileTag,
			report.uncompiledRawFiles.length === 0 ? "good" : "warn"
		);
		this.renderKpiCard(
			kpiGrid,
			t.kpiPending,
			String(report.uncompiledRawFiles.length),
			report.uncompiledRawFiles.length === 0 ? "0" : `+${report.uncompiledRawFiles.length}`,
			report.uncompiledRawFiles.length === 0 ? "good" : "warn"
		);
		this.renderKpiCard(
			kpiGrid,
			t.kpiCompiled,
			String(report.compiledFiles.length),
			`C${report.conceptFiles.length}·E${report.entityFiles.length}·L${report.labFiles.length}`,
			"neutral"
		);
		this.renderKpiCard(
			kpiGrid,
			t.kpiHealth,
			report.exists ? `${report.healthScore}%` : "—",
			`${report.totalIssues} ${t.kpiIssuesUnit}`,
			report.totalIssues === 0 && report.exists ? "good" : "warn"
		);

		// Quick action buttons
		const actionGrid = container.createDiv({ cls: "wl-action-grid" });
		const scaffoldBtn = actionGrid.createEl("button", {
			cls: report.exists ? "wl-action-btn" : "wl-action-btn wl-action-btn-primary",
			attr: { type: "button" },
		});
		setIcon(scaffoldBtn.createSpan(), "folder-plus");
		scaffoldBtn.createSpan({ cls: "wl-btn-text", text: t.btnScaffold });
		scaffoldBtn.addEventListener("click", () => this.plugin.openScaffoldModal());

		const intakeBtn = actionGrid.createEl("button", {
			cls: report.exists ? "wl-action-btn wl-action-btn-primary" : "wl-action-btn",
			attr: { type: "button" },
		});
		setIcon(intakeBtn.createSpan(), "file-plus-2");
		intakeBtn.createSpan({ cls: "wl-btn-text", text: t.btnIntake });
		intakeBtn.addEventListener("click", () => this.plugin.openIntakeModal());

		const syncMocBtn = actionGrid.createEl("button", {
			cls: "wl-action-btn",
			attr: { type: "button" },
		});
		setIcon(syncMocBtn.createSpan(), "list-tree");
		syncMocBtn.createSpan({ cls: "wl-btn-text", text: t.btnRebuildMoc });
		syncMocBtn.addEventListener("click", () => {
			void this.plugin.rebuildMocAndNotify();
		});

		// Agent compiler dispatch section
		const dispatchSec = container.createDiv({ cls: "wl-section" });
		const dispatchHead = dispatchSec.createDiv({ cls: "wl-section-head" });
		dispatchHead.createSpan({ cls: "wl-section-title", text: t.sectionDispatch });

		const agentSelect = dispatchHead.createEl("select", { cls: "wl-agent-select" });
		for (const agent of AGENT_LIST) {
			const opt = agentSelect.createEl("option", { text: agent, value: agent });
			if (agent === this.plugin.settings.agentTarget) {
				opt.selected = true;
			}
		}
		agentSelect.addEventListener("change", () => {
			this.plugin.settings.agentTarget = agentSelect.value as AgentTargetId;
			void this.plugin.saveSettings();
		});

		const promptList = dispatchSec.createDiv({ cls: "wl-prompt-list" });
		this.renderPromptCard(
			promptList,
			"ingest",
			t.promptIngestTitle,
			t.promptIngestDesc,
			`${t.badgeCopy} (${report.uncompiledRawFiles.length})`,
			t.badgeCopied,
			() =>
				buildIngestPrompt({
					report,
					topic: this.plugin.settings.wikiTopic,
					agentTarget: this.plugin.settings.agentTarget,
					lang,
				})
		);
		this.renderPromptCard(
			promptList,
			"teaching",
			t.promptTeachingTitle,
			t.promptTeachingDesc,
			t.badgeCopy,
			t.badgeCopied,
			() =>
				buildTeachingHandoutPrompt({
					report,
					topic: this.plugin.settings.wikiTopic,
					agentTarget: this.plugin.settings.agentTarget,
					lang,
				})
		);
		this.renderPromptCard(
			promptList,
			"repair",
			t.promptRepairTitle,
			t.promptRepairDesc,
			`${t.badgeCopy} (${report.totalIssues})`,
			t.badgeCopied,
			() =>
				buildLintRepairPrompt({
					report,
					topic: this.plugin.settings.wikiTopic,
					agentTarget: this.plugin.settings.agentTarget,
					lang,
				})
		);

		// Explorer section (Search with built-in X + Tabs + Clickable rows)
		const explorerSec = container.createDiv({ cls: "wl-section" });
		const searchWrap = explorerSec.createDiv({ cls: "wl-search-wrap" });
		const searchInput = searchWrap.createEl("input", {
			cls: "wl-search-input",
			attr: {
				type: "text",
				placeholder: t.searchPlaceholder,
			},
		});
		searchInput.value = this.filterQuery;

		const clearBtn = searchWrap.createEl("button", {
			cls: this.filterQuery ? "wl-search-clear" : "wl-search-clear wl-hidden",
			attr: { type: "button", "aria-label": t.searchClearTooltip },
		});
		setIcon(clearBtn, "x");

		const updateFilter = (val: string) => {
			this.filterQuery = val;
			clearBtn.toggleClass("wl-hidden", val.length === 0);
			this.renderListRows();
		};

		searchInput.addEventListener("input", () => updateFilter(searchInput.value));
		searchInput.addEventListener("keydown", (evt) => {
			if (evt.key === "Escape" && searchInput.value) {
				evt.preventDefault();
				searchInput.value = "";
				updateFilter("");
			}
		});
		clearBtn.addEventListener("click", () => {
			searchInput.value = "";
			updateFilter("");
			searchInput.focus();
		});

		const tabsEl = explorerSec.createDiv({ cls: "wl-tabs" });
		const tabDefs: Array<{ id: ExplorerTab; label: string }> = [
			{ id: "pending", label: `${t.tabPending} (${report.uncompiledRawFiles.length})` },
			{ id: "issues", label: `${t.tabIssues} (${report.totalIssues})` },
			{ id: "pages", label: `${t.tabPages} (${report.compiledFiles.length})` },
		];

		const tabButtons = new Map<ExplorerTab, HTMLButtonElement>();
		for (const tab of tabDefs) {
			const btn = tabsEl.createEl("button", {
				cls:
					tab.id === this.activeTab
						? "wl-tab-btn wl-tab-btn-active"
						: "wl-tab-btn",
				text: tab.label,
				attr: { type: "button" },
			});
			btn.addEventListener("click", () => {
				this.activeTab = tab.id;
				for (const [k, b] of tabButtons.entries()) {
					b.toggleClass("wl-tab-btn-active", k === this.activeTab);
				}
				this.renderListRows();
			});
			tabButtons.set(tab.id, btn);
		}

		this.listBodyEl = explorerSec.createDiv({ cls: "wl-file-list wl-scroll-area" });
		this.renderListRows();
	}

	private renderKpiCard(
		parent: HTMLElement,
		label: string,
		value: string,
		tag: string,
		tone: "good" | "warn" | "neutral"
	): void {
		const card = parent.createDiv({ cls: "wl-kpi-card" });
		card.createDiv({ cls: "wl-kpi-label", text: label });
		const row = card.createDiv({ cls: "wl-kpi-value-row" });
		row.createSpan({ cls: "wl-kpi-value", text: value });
		const tagCls =
			tone === "good"
				? "wl-kpi-tag wl-kpi-tag-good"
				: tone === "warn"
					? "wl-kpi-tag wl-kpi-tag-warn"
					: "wl-kpi-tag";
		row.createSpan({ cls: tagCls, text: tag });
	}

	private renderPromptCard(
		parent: HTMLElement,
		key: "ingest" | "teaching" | "repair",
		title: string,
		desc: string,
		copyText: string,
		copiedText: string,
		buildFn: () => string
	): void {
		const isCopied = this.copiedKey === key;
		const btn = parent.createEl("button", {
			cls: isCopied ? "wl-prompt-card wl-prompt-card-copied" : "wl-prompt-card",
			attr: { type: "button" },
		});
		const body = btn.createDiv({ cls: "wl-prompt-body" });
		const titleRow = body.createDiv({ cls: "wl-prompt-title-row" });
		titleRow.createSpan({ cls: "wl-prompt-title", text: title });
		body.createDiv({ cls: "wl-prompt-desc", text: desc });

		btn.createSpan({
			cls: isCopied ? "wl-prompt-badge wl-prompt-badge-copied" : "wl-prompt-badge",
			text: isCopied ? `✓ ${copiedText}` : copyText,
		});

		btn.addEventListener("click", () => {
			void this.plugin.copyPromptToClipboard(buildFn()).then(() => {
				this.copiedKey = key;
				this.renderFullView();
				window.setTimeout(() => {
					if (this.copiedKey === key) {
						this.copiedKey = null;
						this.renderFullView();
					}
				}, 1800);
			});
		});
	}

	private renderListRows(): void {
		const listEl = this.listBodyEl;
		const report = this.latestReport;
		if (!listEl || !report) {
			return;
		}
		listEl.empty();

		const lang = resolveLanguage(this.plugin.settings.language);
		const t = getStrings(lang);

		if (!report.exists) {
			listEl.createDiv({ cls: "wl-empty-box", text: t.emptyNotInitialized });
			return;
		}

		const rows: DisplayRow[] = [];
		if (this.activeTab === "pending") {
			for (const raw of report.uncompiledRawFiles) {
				rows.push({
					title: raw.title,
					meta: raw.path,
					pill: t.pillUncompiled,
					openPath: raw.path,
				});
			}
		} else if (this.activeTab === "issues") {
			for (const brk of report.brokenLinks) {
				rows.push({
					title: `[[${brk.missingTarget}]]`,
					meta: brk.sourcePath,
					pill: t.pillBrokenLink,
					openPath: brk.sourcePath,
				});
			}
			for (const orp of report.orphanWikiFiles) {
				rows.push({
					title: orp.title,
					meta: orp.path,
					pill: t.pillOrphan,
					openPath: orp.path,
				});
			}
			for (const nog of report.missingUserNotesFiles) {
				rows.push({
					title: nog.title,
					meta: nog.path,
					pill: t.pillNoGuard,
					openPath: nog.path,
				});
			}
		} else {
			const sorted = [...report.compiledFiles].sort((a, b) => b.mtime - a.mtime);
			for (const page of sorted) {
				const relFolder = page.path.split("/")[1] ?? "wiki";
				rows.push({
					title: page.title,
					meta: page.path,
					pill: relFolder.replace(/^\d+-/, ""),
					openPath: page.path,
				});
			}
		}

		const q = this.filterQuery.trim().toLowerCase();
		const filtered = q
			? rows.filter(
					(r) =>
						r.title.toLowerCase().includes(q) ||
						r.meta.toLowerCase().includes(q) ||
						r.pill.toLowerCase().includes(q)
				)
			: rows;

		if (filtered.length === 0) {
			const emptyText =
				this.activeTab === "pending"
					? t.emptyNoPending
					: this.activeTab === "issues"
						? t.emptyNoIssues
						: t.emptyNoPages;
			listEl.createDiv({ cls: "wl-empty-box", text: emptyText });
			return;
		}

		for (const row of filtered) {
			const btn = listEl.createEl("button", {
				cls: "wl-file-row",
				attr: { type: "button", "aria-label": row.meta },
			});
			const main = btn.createDiv({ cls: "wl-file-main" });
			main.createSpan({ cls: "wl-file-name", text: row.title });
			main.createSpan({ cls: "wl-file-meta", text: row.meta });
			btn.createSpan({ cls: "wl-file-pill", text: row.pill });

			btn.addEventListener("click", () => {
				const target = this.app.vault.getAbstractFileByPath(row.openPath);
				if (target instanceof TFile) {
					void this.app.workspace.getLeaf(false).openFile(target);
				}
			});
		}
	}
}
