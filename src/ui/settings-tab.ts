import {
	App,
	PluginSettingTab,
	SettingDefinitionItem,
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
		if (key === "language") {
			this.update();
		}
	}
}
