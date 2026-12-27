import { Notice, Plugin, TFile, WorkspaceLeaf, normalizePath } from "obsidian";
import { auditVaultWiki, rebuildVaultMoc } from "./audit/vault-scanner";
import { sanitizeFolderRoot } from "./blueprint/generator";
import {
	saveRawSourceToVault,
	writeBlueprintToVault,
} from "./blueprint/vault-writer";
import {
	buildIngestPrompt,
	buildTeachingHandoutPrompt,
} from "./prompts/compiler-prompts";
import { getStrings, resolveLanguage } from "./shared/i18n";
import {
	BlueprintRequest,
	DEFAULT_SETTINGS,
	RawIntakeDraft,
	WikiLoomSettings,
} from "./shared/types";
import { RawIntakeModal, ScaffoldWikiModal } from "./ui/modals";
import { WikiLoomSettingTab } from "./ui/settings-tab";
import {
	VIEW_TYPE_WIKILOOM,
	WikiLoomWorkbenchView,
} from "./ui/workbench-view";

export default class WikiLoomPlugin extends Plugin {
	settings: WikiLoomSettings = { ...DEFAULT_SETTINGS };

	async onload(): Promise<void> {
		await this.loadSettings();

		this.registerView(
			VIEW_TYPE_WIKILOOM,
			(leaf) => new WikiLoomWorkbenchView(leaf, this)
		);

		const lang = resolveLanguage(this.settings.language);
		const t = getStrings(lang);

		this.addRibbonIcon("library", t.ribbonTooltip, () => {
			void this.activateWorkbenchView();
		});

		this.addCommand({
			id: "open-workbench",
			name: "Open wiki workbench",
			callback: () => {
				void this.activateWorkbenchView();
			},
		});

		this.addCommand({
			id: "scaffold-three-layer-wiki",
			name: "Scaffold three-layer AI wiki",
			callback: () => {
				this.openScaffoldModal();
			},
		});

		this.addCommand({
			id: "capture-raw-source",
			name: "Capture raw source note",
			callback: () => {
				this.openIntakeModal();
			},
		});

		this.addCommand({
			id: "rebuild-moc-index",
			name: "Sync master index (MOC)",
			callback: () => {
				void this.rebuildMocAndNotify();
			},
		});

		this.addCommand({
			id: "copy-compile-prompt",
			name: "Copy compile prompt for pending raw sources",
			callback: () => {
				void this.copyPendingCompilePrompt();
			},
		});

		this.addCommand({
			id: "copy-teaching-handout-prompt",
			name: "Copy lesson handout and quiz prompt",
			callback: () => {
				void this.copyTeachingPrompt();
			},
		});

		this.addSettingTab(new WikiLoomSettingTab(this.app, this));
	}

	async loadSettings(): Promise<void> {
		const raw = (await this.loadData()) as Partial<WikiLoomSettings> | null;
		this.settings = Object.assign({}, DEFAULT_SETTINGS, raw ?? {});
	}

	async saveSettings(): Promise<void> {
		await this.saveData(this.settings);
		await this.refreshOpenViews();
	}

	openScaffoldModal(): void {
		new ScaffoldWikiModal(this.app, this).open();
	}

	openIntakeModal(): void {
		new RawIntakeModal(this.app, this).open();
	}

	async activateWorkbenchView(): Promise<void> {
		const { workspace } = this.app;
		let leaf: WorkspaceLeaf | null = null;
		const leaves = workspace.getLeavesOfType(VIEW_TYPE_WIKILOOM);

		if (leaves.length > 0) {
			leaf = leaves[0];
		} else {
			leaf = workspace.getRightLeaf(false);
			if (leaf) {
				await leaf.setViewState({
					type: VIEW_TYPE_WIKILOOM,
					active: true,
				});
			}
		}

		if (leaf) {
			await workspace.revealLeaf(leaf);
		}
	}

	async executeScaffold(req: BlueprintRequest): Promise<void> {
		const lang = resolveLanguage(this.settings.language);
		const t = getStrings(lang);
		const summary = await writeBlueprintToVault(this.app, req);
		new Notice(t.noticeScaffoldDone(summary.created.length, summary.skipped.length));

		await this.activateWorkbenchView();
		await this.refreshOpenViews();

		const mocFile = this.app.vault.getAbstractFileByPath(summary.mocPath);
		if (mocFile instanceof TFile) {
			await this.app.workspace.getLeaf(false).openFile(mocFile);
		}
	}

	async captureRawIntake(draft: RawIntakeDraft, copyPromptAfter: boolean): Promise<void> {
		const lang = resolveLanguage(this.settings.language);
		const t = getStrings(lang);
		const savedFile = await saveRawSourceToVault(this.app, this.settings.wikiRoot, draft);
		new Notice(t.noticeIntakeSaved(savedFile.path));

		await this.app.workspace.getLeaf(false).openFile(savedFile);
		await this.refreshOpenViews();

		if (copyPromptAfter) {
			const report = await auditVaultWiki(this.app, this.settings.wikiRoot);
			const prompt = buildIngestPrompt({
				report,
				topic: this.settings.wikiTopic,
				agentTarget: this.settings.agentTarget,
				lang,
				focusRawPaths: [savedFile.path],
			});
			await this.copyPromptToClipboard(prompt);
		}
	}

	async rebuildMocAndNotify(): Promise<void> {
		const lang = resolveLanguage(this.settings.language);
		const t = getStrings(lang);
		const mocFile = await rebuildVaultMoc(
			this.app,
			this.settings.wikiRoot,
			this.settings.wikiTopic,
			lang
		);

		if (!mocFile) {
			new Notice(t.noticeMocMissing);
			return;
		}

		new Notice(t.noticeMocRebuilt);
		await this.app.workspace.getLeaf(false).openFile(mocFile);
		await this.refreshOpenViews();
	}

	async openMocFile(): Promise<void> {
		const root = sanitizeFolderRoot(this.settings.wikiRoot);
		const mocPath = normalizePath(`${root}/90-Wiki-Index-MOC.md`);
		const file = this.app.vault.getAbstractFileByPath(mocPath);
		if (file instanceof TFile) {
			await this.app.workspace.getLeaf(false).openFile(file);
		} else {
			this.openScaffoldModal();
		}
	}

	async copyPendingCompilePrompt(): Promise<void> {
		const lang = resolveLanguage(this.settings.language);
		const report = await auditVaultWiki(this.app, this.settings.wikiRoot);
		const prompt = buildIngestPrompt({
			report,
			topic: this.settings.wikiTopic,
			agentTarget: this.settings.agentTarget,
			lang,
		});
		await this.copyPromptToClipboard(prompt);
	}

	async copyTeachingPrompt(): Promise<void> {
		const lang = resolveLanguage(this.settings.language);
		const report = await auditVaultWiki(this.app, this.settings.wikiRoot);
		const prompt = buildTeachingHandoutPrompt({
			report,
			topic: this.settings.wikiTopic,
			agentTarget: this.settings.agentTarget,
			lang,
		});
		await this.copyPromptToClipboard(prompt);
	}

	async copyPromptToClipboard(promptText: string): Promise<void> {
		const lang = resolveLanguage(this.settings.language);
		const t = getStrings(lang);
		await navigator.clipboard.writeText(promptText);
		new Notice(t.noticeCopiedPrompt);
	}

	private async refreshOpenViews(): Promise<void> {
		const leaves = this.app.workspace.getLeavesOfType(VIEW_TYPE_WIKILOOM);
		for (const leaf of leaves) {
			if (leaf.view instanceof WikiLoomWorkbenchView) {
				await leaf.view.refresh();
			}
		}
	}
}
