import {
	App,
	PluginSettingTab,
	Setting,
	SettingDefinitionItem,
	requireApiVersion,
} from "obsidian";
import { sanitizeFolderRoot } from "../blueprint/generator";
import { getStrings, resolveLanguage } from "../shared/i18n";
import type {
	AgentTargetId,
	UiLanguageSetting,
	WikiLoomSettings,
	WikiPresetId,
} from "../shared/types";
import type WikiLoomPlugin from "../main";

type SettingKey = keyof WikiLoomSettings;

export class WikiLoomSettingTab extends PluginSettingTab {
	private readonly wikiPlugin: WikiLoomPlugin;

	constructor(app: App, plugin: WikiLoomPlugin) {
		super(app, plugin);
		this.wikiPlugin = plugin;
	}

	override getSettingDefinitions(): SettingDefinitionItem<SettingKey>[] {
		const lang = resolveLanguage(this.wikiPlugin.settings.language);
		const t = getStrings(lang);

		return [
			{
				type: "group",
				id: "core-workflow",
				heading: t.settingsHeadingCore,
				items: [
					{
						id: "wikiRoot",
						name: t.settingsWikiRootName,
						desc: t.settingsWikiRootDesc,
						control: {
							type: "text",
							key: "wikiRoot",
							placeholder: "ai-wiki",
						},
					},
					{
						id: "wikiTopic",
						name: t.settingsTopicName,
						desc: t.settingsTopicDesc,
						control: {
							type: "text",
							key: "wikiTopic",
							placeholder: "AI Applied Knowledge Base",
						},
					},
					{
						id: "defaultPreset",
						name: t.settingsPresetName,
						desc: t.settingsPresetDesc,
						control: {
							type: "dropdown",
							key: "defaultPreset",
							options: {
								course: t.presets.course.name,
								academic: t.presets.academic.name,
								"ai-eng": t.presets["ai-eng"].name,
								industry: t.presets.industry.name,
							},
						},
					},
					{
						id: "agentTarget",
						name: t.settingsAgentName,
						desc: t.settingsAgentDesc,
						control: {
							type: "dropdown",
							key: "agentTarget",
							options: {
								WorkBuddy: "WorkBuddy",
								Doubao: "Doubao",
								"Claude Code": "Claude Code",
								Codex: "Codex",
								Cursor: "Cursor",
							},
						},
					},
					{
						id: "generateDualAgentRules",
						name: t.settingsDualRulesName,
						desc: t.settingsDualRulesDesc,
						control: {
							type: "toggle",
							key: "generateDualAgentRules",
						},
					},
					{
						id: "language",
						name: t.settingsLangName,
						desc: t.settingsLangDesc,
						control: {
							type: "dropdown",
							key: "language",
							options: {
								auto: "Auto",
								zh: "简体中文",
								en: "English",
							},
						},
					},
				],
			},
		];
	}

	override getControlValue(key: string): unknown {
		return this.wikiPlugin.settings[key as SettingKey];
	}

	override async setControlValue(key: string, value: unknown): Promise<void> {
		if (key === "wikiRoot" && typeof value === "string") {
			this.wikiPlugin.settings.wikiRoot = sanitizeFolderRoot(value);
		} else if (key === "wikiTopic" && typeof value === "string") {
			this.wikiPlugin.settings.wikiTopic = value.trim() || "AI Applied Knowledge Base";
		} else if (key === "defaultPreset" && typeof value === "string") {
			this.wikiPlugin.settings.defaultPreset = value as WikiPresetId;
		} else if (key === "agentTarget" && typeof value === "string") {
			this.wikiPlugin.settings.agentTarget = value as AgentTargetId;
		} else if (key === "generateDualAgentRules" && typeof value === "boolean") {
			this.wikiPlugin.settings.generateDualAgentRules = value;
		} else if (key === "language" && typeof value === "string") {
			this.wikiPlugin.settings.language = value as UiLanguageSetting;
		}
		await this.wikiPlugin.saveSettings();
		if (key === "language" && requireApiVersion("1.13.0")) {
			this.update();
		}
	}

	override display(): void {
		const { containerEl } = this;
		containerEl.empty();

		const lang = resolveLanguage(this.wikiPlugin.settings.language);
		const t = getStrings(lang);

		new Setting(containerEl).setName(t.settingsHeadingCore).setHeading();

		new Setting(containerEl)
			.setName(t.settingsWikiRootName)
			.setDesc(t.settingsWikiRootDesc)
			.addText((text) =>
				text
					.setPlaceholder("ai-wiki")
					.setValue(this.wikiPlugin.settings.wikiRoot)
					.onChange(async (value) => {
						this.wikiPlugin.settings.wikiRoot = sanitizeFolderRoot(value);
						await this.wikiPlugin.saveSettings();
					})
			);

		new Setting(containerEl)
			.setName(t.settingsTopicName)
			.setDesc(t.settingsTopicDesc)
			.addText((text) =>
				text
					.setPlaceholder("AI Applied Knowledge Base")
					.setValue(this.wikiPlugin.settings.wikiTopic)
					.onChange(async (value) => {
						this.wikiPlugin.settings.wikiTopic =
							value.trim() || "AI Applied Knowledge Base";
						await this.wikiPlugin.saveSettings();
					})
			);

		new Setting(containerEl)
			.setName(t.settingsPresetName)
			.setDesc(t.settingsPresetDesc)
			.addDropdown((drop) =>
				drop
					.addOption("course", t.presets.course.name)
					.addOption("academic", t.presets.academic.name)
					.addOption("ai-eng", t.presets["ai-eng"].name)
					.addOption("industry", t.presets.industry.name)
					.setValue(this.wikiPlugin.settings.defaultPreset)
					.onChange(async (value) => {
						this.wikiPlugin.settings.defaultPreset = value as WikiPresetId;
						await this.wikiPlugin.saveSettings();
					})
			);

		new Setting(containerEl)
			.setName(t.settingsAgentName)
			.setDesc(t.settingsAgentDesc)
			.addDropdown((drop) =>
				drop
					.addOption("WorkBuddy", "WorkBuddy")
					.addOption("Doubao", "Doubao")
					.addOption("Claude Code", "Claude Code")
					.addOption("Codex", "Codex")
					.addOption("Cursor", "Cursor")
					.setValue(this.wikiPlugin.settings.agentTarget)
					.onChange(async (value) => {
						this.wikiPlugin.settings.agentTarget = value as AgentTargetId;
						await this.wikiPlugin.saveSettings();
					})
			);

		new Setting(containerEl)
			.setName(t.settingsDualRulesName)
			.setDesc(t.settingsDualRulesDesc)
			.addToggle((toggle) =>
				toggle
					.setValue(this.wikiPlugin.settings.generateDualAgentRules)
					.onChange(async (value) => {
						this.wikiPlugin.settings.generateDualAgentRules = value;
						await this.wikiPlugin.saveSettings();
					})
			);

		new Setting(containerEl)
			.setName(t.settingsLangName)
			.setDesc(t.settingsLangDesc)
			.addDropdown((drop) =>
				drop
					.addOption("auto", "Auto")
					.addOption("zh", "简体中文")
					.addOption("en", "English")
					.setValue(this.wikiPlugin.settings.language)
					.onChange(async (value) => {
						this.wikiPlugin.settings.language = value as UiLanguageSetting;
						await this.wikiPlugin.saveSettings();
						this.display();
					})
			);
	}
}
