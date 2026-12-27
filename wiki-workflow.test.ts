import { describe, expect, it } from "vitest";
import {
	AUTO_MOC_END,
	AUTO_MOC_START,
	USER_NOTES_END,
	USER_NOTES_START,
	generateWikiBlueprint,
	sanitizeFolderRoot,
	slugifyFileName,
} from "../src/blueprint/generator";
import {
	evaluateWikiSnapshot,
	mergeMocContent,
} from "../src/audit/analyzer";
import {
	buildIngestPrompt,
	buildLintRepairPrompt,
	buildTeachingHandoutPrompt,
} from "../src/prompts/compiler-prompts";
import type { WikiVaultSnapshot } from "../src/shared/types";

describe("WikiLoom blueprint generator", () => {
	it("generates all three layers including AGENTS.md, CLAUDE.md, teaching lab, and user note guards", () => {
		const files = generateWikiBlueprint({
			wikiRoot: " /course-wiki/ ",
			topic: "AI Agent Bootcamp",
			preset: "course",
			agentTarget: "WorkBuddy",
			lang: "zh",
			generateDualAgentRules: true,
			todayIso: "2026-12-27",
		});

		const paths = files.map((f) => f.path);
		expect(paths).toContain("course-wiki/WIKI_SCHEMA.md");
		expect(paths).toContain("course-wiki/AGENTS.md");
		expect(paths).toContain("course-wiki/CLAUDE.md");
		expect(paths).toContain("course-wiki/90-Wiki-Index-MOC.md");
		expect(paths).toContain("course-wiki/40-Teaching-Labs/Lesson-01-Handout-and-Quiz.md");

		const compiledCards = files.filter((f) =>
			/\/(10-Concepts|20-Entities|30-Comparisons|40-Teaching-Labs)\//.test(f.path)
		);
		expect(compiledCards.length).toBe(4);
		for (const card of compiledCards) {
			expect(card.content).toContain(USER_NOTES_START);
			expect(card.content).toContain(USER_NOTES_END);
		}
	});

	it("sanitizes folder roots and file slugs safely", () => {
		expect(sanitizeFolderRoot("  \\my-wiki// ")).toBe("my-wiki");
		expect(sanitizeFolderRoot("   ")).toBe("ai-wiki");
		expect(slugifyFileName("第 01 讲: Prompt / Context? [实录]")).toBe(
			"第-01-讲-Prompt-Context-实录"
		);
	});
});

describe("WikiLoom mechanical linter and lossless MOC merger", () => {
	const sampleSnapshot: WikiVaultSnapshot = {
		wikiRoot: "ai-wiki",
		exists: true,
		files: [
			{
				path: "ai-wiki/00-Raw-Sources/README-INTAKE.md",
				basename: "README-INTAKE",
				title: "Intake",
				summary: "",
				outgoingTargets: [],
				unresolvedTargets: [],
				hasUserNotesGuard: false,
				mtime: 1,
			},
			{
				path: "ai-wiki/00-Raw-Sources/lectures/lec-01.md",
				basename: "lec-01",
				title: "Lecture 01",
				summary: "",
				outgoingTargets: [],
				unresolvedTargets: [],
				hasUserNotesGuard: false,
				mtime: 2,
			},
			{
				path: "ai-wiki/00-Raw-Sources/lectures/lec-02-uncompiled.md",
				basename: "lec-02-uncompiled",
				title: "Lecture 02 Uncompiled",
				summary: "",
				outgoingTargets: [],
				unresolvedTargets: [],
				hasUserNotesGuard: false,
				mtime: 3,
			},
			{
				path: "ai-wiki/10-Concepts/context-window.md",
				basename: "context-window",
				title: "Context Window",
				summary: "Token budget mechanics",
				outgoingTargets: ["ai-wiki/00-Raw-Sources/lectures/lec-01.md"],
				unresolvedTargets: ["ai-wiki/20-Entities/missing-tool"],
				hasUserNotesGuard: true,
				mtime: 4,
			},
			{
				path: "ai-wiki/20-Entities/orphan-tool.md",
				basename: "orphan-tool",
				title: "Orphan Tool",
				summary: "",
				outgoingTargets: [],
				unresolvedTargets: [],
				hasUserNotesGuard: false,
				mtime: 5,
			},
		],
	};

	it("detects uncompiled raw files, orphan cards, broken links, and missing user-note guards", () => {
		const report = evaluateWikiSnapshot(sampleSnapshot);

		expect(report.rawFiles).toHaveLength(2);
		expect(report.uncompiledRawFiles.map((f) => f.basename)).toEqual([
			"lec-02-uncompiled",
		]);
		expect(report.orphanWikiFiles.map((f) => f.basename)).toEqual(["orphan-tool"]);
		expect(report.brokenLinks).toEqual([
			{
				sourcePath: "ai-wiki/10-Concepts/context-window.md",
				missingTarget: "ai-wiki/20-Entities/missing-tool",
			},
		]);
		expect(report.missingUserNotesFiles.map((f) => f.basename)).toEqual([
			"orphan-tool",
		]);
		expect(report.healthScore).toBeLessThan(100);
	});

	it("replaces AUTO_MOC block while preserving personal notes verbatim", () => {
		const report = evaluateWikiSnapshot(sampleSnapshot);
		const originalMoc = `# Custom Title\n\nIntro paragraph.\n\n${AUTO_MOC_START}\nOLD INDEX\n${AUTO_MOC_END}\n\n${USER_NOTES_START}\nMy handwritten syllabus note!\n${USER_NOTES_END}\n`;

		const merged = mergeMocContent(originalMoc, report, "My Topic", "en");
		expect(merged).toContain("# Custom Title");
		expect(merged).toContain("[[ai-wiki/10-Concepts/context-window|Context Window]] — Token budget mechanics");
		expect(merged).not.toContain("OLD INDEX");
		expect(merged).toContain("My handwritten syllabus note!");
	});

	it("builds targeted compiler, teaching handout, and lint repair prompts", () => {
		const report = evaluateWikiSnapshot(sampleSnapshot);

		const ingestPrompt = buildIngestPrompt({
			report,
			topic: "AI Engineering Course",
			agentTarget: "WorkBuddy",
			lang: "zh",
		});
		expect(ingestPrompt).toContain("ai-wiki/00-Raw-Sources/lectures/lec-02-uncompiled.md");
		expect(ingestPrompt).toContain("WorkBuddy");

		const handoutPrompt = buildTeachingHandoutPrompt({
			report,
			topic: "AI Engineering Course",
			agentTarget: "Claude Code",
			lang: "en",
		});
		expect(handoutPrompt).toContain("40-Teaching-Labs/");
		expect(handoutPrompt).toContain("5 comprehension quiz questions");

		const repairPrompt = buildLintRepairPrompt({
			report,
			topic: "AI Engineering Course",
			agentTarget: "Codex",
			lang: "en",
		});
		expect(repairPrompt).toContain("ai-wiki/20-Entities/missing-tool");
		expect(repairPrompt).toContain("ai-wiki/20-Entities/orphan-tool.md");
	});
});
