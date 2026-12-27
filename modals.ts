import { App, Modal, Notice } from "obsidian";
import { formatTodayIso, sanitizeFolderRoot } from "../blueprint/generator";
import { getStrings, resolveLanguage } from "../shared/i18n";
import type {
	AgentTargetId,
	BlueprintRequest,
	RawCategoryId,
	RawIntakeDraft,
	WikiPresetId,
} from "../shared/types";
import type WikiLoomPlugin from "../main";

const AGENT_OPTIONS: AgentTargetId[] = [
	"WorkBuddy",
	"Doubao",
	"Claude Code",
	"Codex",
	"Cursor",
];

const PRESET_ORDER: WikiPresetId[] = ["course", "academic", "ai-eng", "industry"];
const CATEGORY_ORDER: RawCategoryId[] = ["lectures", "papers", "web", "notes"];

export class ScaffoldWikiModal extends Modal {
	private readonly plugin: WikiLoomPlugin;
	private selectedPreset: WikiPresetId;
	private selectedAgent: AgentTargetId;
	private folderValue: string;
	private topicValue: string;

	constructor(app: App, plugin: WikiLoomPlugin) {
		super(app);
		this.plugin = plugin;
		this.selectedPreset = plugin.settings.defaultPreset;
		this.selectedAgent = plugin.settings.agentTarget;
		this.folderValue = plugin.settings.wikiRoot;
		this.topicValue = plugin.settings.wikiTopic;
	}

	onOpen(): void {
		const lang = resolveLanguage(this.plugin.settings.language);
		const t = getStrings(lang);

		this.setTitle(t.modalScaffoldTitle);
		const root = this.contentEl.createDiv({ cls: "wl-modal" });
		root.createEl("p", { cls: "wl-modal-desc", text: t.modalScaffoldDesc });

		// Preset selector cards
		const presetField = root.createDiv({ cls: "wl-field" });
		presetField.createDiv({ cls: "wl-label", text: t.labelPreset });
		const presetGrid = presetField.createDiv({ cls: "wl-preset-grid" });

		const cardEls = new Map<WikiPresetId, HTMLButtonElement>();
		const refreshActivePreset = () => {
			for (const [id, btn] of cardEls.entries()) {
				btn.toggleClass("wl-preset-card-active", id === this.selectedPreset);
			}
		};

		for (const id of PRESET_ORDER) {
			const meta = t.presets[id];
			const card = presetGrid.createEl("button", {
				cls: "wl-preset-card",
				attr: { type: "button" },
			});
			card.createDiv({ cls: "wl-preset-name", text: meta.name });
			card.createDiv({ cls: "wl-preset-desc", text: meta.desc });
			card.addEventListener("click", () => {
				this.selectedPreset = id;
				refreshActivePreset();
			});
			cardEls.set(id, card);
		}
		refreshActivePreset();

		// Topic input
		const topicField = root.createDiv({ cls: "wl-field" });
		topicField.createEl("label", { cls: "wl-label", text: t.labelTopic });
		const topicInput = topicField.createEl("input", {
			cls: "wl-input",
			attr: {
				type: "text",
				placeholder: t.placeholderTopic,
			},
		});
		topicInput.value = this.topicValue;
		topicInput.addEventListener("input", () => {
			this.topicValue = topicInput.value;
		});

		// Folder input
		const folderField = root.createDiv({ cls: "wl-field" });
		folderField.createEl("label", { cls: "wl-label", text: t.labelWikiRoot });
		const folderInput = folderField.createEl("input", {
			cls: "wl-input",
			attr: {
				type: "text",
				placeholder: "ai-wiki",
			},
		});
		folderInput.value = this.folderValue;
		folderInput.addEventListener("input", () => {
			this.folderValue = folderInput.value;
		});
		folderField.createDiv({ cls: "wl-hint", text: t.hintWikiRoot });

		// Agent dropdown
		const agentField = root.createDiv({ cls: "wl-field" });
		agentField.createEl("label", { cls: "wl-label", text: t.labelAgent });
		const agentSelect = agentField.createEl("select", { cls: "wl-select" });
		for (const agent of AGENT_OPTIONS) {
			const opt = agentSelect.createEl("option", { text: agent, value: agent });
			if (agent === this.selectedAgent) {
				opt.selected = true;
			}
		}
		agentSelect.addEventListener("change", () => {
			this.selectedAgent = agentSelect.value as AgentTargetId;
		});

		// Primary CTA only (no duplicate Cancel/Close buttons alongside native top-right X)
		const footer = root.createDiv({ cls: "wl-modal-footer" });
		const submitBtn = footer.createEl("button", {
			cls: "wl-action-btn wl-action-btn-primary",
			text: t.btnCreateScaffold,
			attr: { type: "button" },
		});

		submitBtn.addEventListener("click", () => {
			void this.handleSubmit();
		});
	}

	private async handleSubmit(): Promise<void> {
		const lang = resolveLanguage(this.plugin.settings.language);
		const cleanRoot = sanitizeFolderRoot(this.folderValue);
		const cleanTopic = this.topicValue.trim() || this.plugin.settings.wikiTopic;

		this.plugin.settings.wikiRoot = cleanRoot;
		this.plugin.settings.wikiTopic = cleanTopic;
		this.plugin.settings.defaultPreset = this.selectedPreset;
		this.plugin.settings.agentTarget = this.selectedAgent;
		await this.plugin.saveSettings();

		const req: BlueprintRequest = {
			wikiRoot: cleanRoot,
			topic: cleanTopic,
			preset: this.selectedPreset,
			agentTarget: this.selectedAgent,
			lang,
			generateDualAgentRules: this.plugin.settings.generateDualAgentRules,
			todayIso: formatTodayIso(),
		};

		this.close();
		await this.plugin.executeScaffold(req);
	}

	onClose(): void {
		this.contentEl.empty();
	}
}

export class RawIntakeModal extends Modal {
	private readonly plugin: WikiLoomPlugin;
	private draft: RawIntakeDraft = {
		title: "",
		category: "lectures",
		sourceMeta: "",
		body: "",
	};

	constructor(app: App, plugin: WikiLoomPlugin) {
		super(app);
		this.plugin = plugin;
	}

	onOpen(): void {
		const lang = resolveLanguage(this.plugin.settings.language);
		const t = getStrings(lang);

		this.setTitle(t.modalIntakeTitle);
		const root = this.contentEl.createDiv({ cls: "wl-modal" });
		root.createEl("p", { cls: "wl-modal-desc", text: t.modalIntakeDesc });

		const titleField = root.createDiv({ cls: "wl-field" });
		titleField.createEl("label", { cls: "wl-label", text: t.labelIntakeTitle });
		const titleInput = titleField.createEl("input", {
			cls: "wl-input",
			attr: {
				type: "text",
				placeholder: t.placeholderIntakeTitle,
			},
		});
		titleInput.addEventListener("input", () => {
			this.draft.title = titleInput.value;
		});

		const catField = root.createDiv({ cls: "wl-field" });
		catField.createEl("label", { cls: "wl-label", text: t.labelIntakeCategory });
		const catSelect = catField.createEl("select", { cls: "wl-select" });
		for (const cat of CATEGORY_ORDER) {
			catSelect.createEl("option", {
				text: t.categories[cat],
				value: cat,
			});
		}
		catSelect.addEventListener("change", () => {
			this.draft.category = catSelect.value as RawCategoryId;
		});

		const sourceField = root.createDiv({ cls: "wl-field" });
		sourceField.createEl("label", { cls: "wl-label", text: t.labelIntakeSource });
		const sourceInput = sourceField.createEl("input", {
			cls: "wl-input",
			attr: {
				type: "text",
				placeholder: t.placeholderIntakeSource,
			},
		});
		sourceInput.addEventListener("input", () => {
			this.draft.sourceMeta = sourceInput.value;
		});

		const bodyField = root.createDiv({ cls: "wl-field" });
		bodyField.createEl("label", { cls: "wl-label", text: t.labelIntakeBody });
		const bodyArea = bodyField.createEl("textarea", {
			cls: "wl-textarea",
			attr: {
				placeholder: t.placeholderIntakeBody,
			},
		});
		bodyArea.addEventListener("input", () => {
			this.draft.body = bodyArea.value;
		});

		const footer = root.createDiv({ cls: "wl-modal-footer" });
		const saveOnlyBtn = footer.createEl("button", {
			cls: "wl-action-btn",
			text: t.btnSaveOnly,
			attr: { type: "button" },
		});
		const saveCopyBtn = footer.createEl("button", {
			cls: "wl-action-btn wl-action-btn-primary",
			text: t.btnSaveAndCopy,
			attr: { type: "button" },
		});

		saveOnlyBtn.addEventListener("click", () => {
			void this.submit(false);
		});
		saveCopyBtn.addEventListener("click", () => {
			void this.submit(true);
		});

		window.setTimeout(() => titleInput.focus(), 20);
	}

	private async submit(copyPromptAfter: boolean): Promise<void> {
		const lang = resolveLanguage(this.plugin.settings.language);
		const t = getStrings(lang);

		if (!this.draft.title.trim()) {
			new Notice(t.noticeTitleRequired);
			return;
		}

		this.close();
		await this.plugin.captureRawIntake(this.draft, copyPromptAfter);
	}

	onClose(): void {
		this.contentEl.empty();
	}
}
