import {
	AUTO_MOC_END,
	AUTO_MOC_START,
	USER_NOTES_END,
	USER_NOTES_START,
	sanitizeFolderRoot,
} from "../blueprint/generator";
import type {
	BrokenLinkFinding,
	ResolvedLanguage,
	WikiAuditReport,
	WikiFileEntry,
	WikiVaultSnapshot,
} from "../shared/types";

const IGNORED_RAW_BASENAMES = new Set(["readme-intake", "readme", "index"]);

function stripMdExt(path: string): string {
	return path.replace(/\.md$/i, "");
}

export function evaluateWikiSnapshot(snapshot: WikiVaultSnapshot): WikiAuditReport {
	const root = sanitizeFolderRoot(snapshot.wikiRoot);
	const prefix = `${root}/`;

	const rawFiles: WikiFileEntry[] = [];
	const conceptFiles: WikiFileEntry[] = [];
	const entityFiles: WikiFileEntry[] = [];
	const comparisonFiles: WikiFileEntry[] = [];
	const labFiles: WikiFileEntry[] = [];

	for (const file of snapshot.files) {
		if (!file.path.startsWith(prefix)) {
			continue;
		}
		const rel = file.path.slice(prefix.length);
		if (rel.startsWith("00-Raw-Sources/")) {
			if (!IGNORED_RAW_BASENAMES.has(file.basename.toLowerCase())) {
				rawFiles.push(file);
			}
		} else if (rel.startsWith("10-Concepts/")) {
			conceptFiles.push(file);
		} else if (rel.startsWith("20-Entities/")) {
			entityFiles.push(file);
		} else if (rel.startsWith("30-Comparisons/")) {
			comparisonFiles.push(file);
		} else if (rel.startsWith("40-Teaching-Labs/") || rel.startsWith("40-Practice-Labs/")) {
			labFiles.push(file);
		}
	}

	const compiledFiles = [
		...conceptFiles,
		...entityFiles,
		...comparisonFiles,
		...labFiles,
	];

	// Track all resolved targets referenced by compiled wiki cards
	const citedFromCompiled = new Set<string>();
	for (const card of compiledFiles) {
		for (const target of card.outgoingTargets) {
			citedFromCompiled.add(target);
			citedFromCompiled.add(stripMdExt(target));
		}
	}

	const uncompiledRawFiles = rawFiles.filter(
		(raw) =>
			!citedFromCompiled.has(raw.path) &&
			!citedFromCompiled.has(stripMdExt(raw.path))
	);

	// Track incoming links between non-MOC files in the wiki
	const mocPath = `${root}/90-Wiki-Index-MOC.md`;
	const incomingToCompiled = new Map<string, number>();
	for (const card of compiledFiles) {
		incomingToCompiled.set(card.path, 0);
	}

	for (const file of snapshot.files) {
		if (!file.path.startsWith(prefix) || file.path === mocPath) {
			continue;
		}
		for (const target of file.outgoingTargets) {
			if (target !== file.path && incomingToCompiled.has(target)) {
				incomingToCompiled.set(target, (incomingToCompiled.get(target) ?? 0) + 1);
			}
		}
	}

	const orphanWikiFiles = compiledFiles.filter((card) => {
		const incoming = incomingToCompiled.get(card.path) ?? 0;
		const hasOutgoingInWiki = card.outgoingTargets.some((t) => t.startsWith(prefix));
		return incoming === 0 && !hasOutgoingInWiki;
	});

	const brokenLinks: BrokenLinkFinding[] = [];
	for (const file of snapshot.files) {
		if (!file.path.startsWith(prefix)) {
			continue;
		}
		for (const missing of file.unresolvedTargets) {
			brokenLinks.push({
				sourcePath: file.path,
				missingTarget: missing,
			});
		}
	}

	const missingUserNotesFiles = compiledFiles.filter((card) => !card.hasUserNotesGuard);

	const totalIssues =
		orphanWikiFiles.length + brokenLinks.length + missingUserNotesFiles.length;

	let healthScore = 100;
	if (!snapshot.exists) {
		healthScore = 0;
	} else {
		healthScore -= uncompiledRawFiles.length * 8;
		healthScore -= brokenLinks.length * 10;
		healthScore -= orphanWikiFiles.length * 7;
		healthScore -= missingUserNotesFiles.length * 4;
		healthScore = Math.max(0, Math.min(100, healthScore));
	}

	return {
		wikiRoot: root,
		exists: snapshot.exists,
		rawFiles,
		uncompiledRawFiles,
		conceptFiles,
		entityFiles,
		comparisonFiles,
		labFiles,
		compiledFiles,
		orphanWikiFiles,
		brokenLinks,
		missingUserNotesFiles,
		totalIssues,
		healthScore,
	};
}

function formatMocGroup(heading: string, entries: WikiFileEntry[], emptyText: string): string {
	const sorted = [...entries].sort((a, b) => a.title.localeCompare(b.title));
	const lines = [`## ${heading} (${sorted.length})`];
	if (sorted.length === 0) {
		lines.push(`- _${emptyText}_`);
	} else {
		for (const item of sorted) {
			const linkTarget = stripMdExt(item.path);
			const summarySuffix = item.summary ? ` — ${item.summary}` : "";
			lines.push(`- [[${linkTarget}|${item.title}]]${summarySuffix}`);
		}
	}
	return lines.join("\n");
}

export function buildAutoMocBlock(report: WikiAuditReport, lang: ResolvedLanguage): string {
	const isZh = lang === "zh";
	const emptyText = isZh ? "暂无条目" : "No entries yet";

	const sections = [
		formatMocGroup(
			isZh ? "概念卡片 · 10-Concepts" : "Concept cards · 10-Concepts",
			report.conceptFiles,
			emptyText
		),
		formatMocGroup(
			isZh ? "实体与工具百科 · 20-Entities" : "Entities & tools · 20-Entities",
			report.entityFiles,
			emptyText
		),
		formatMocGroup(
			isZh ? "横向对比矩阵 · 30-Comparisons" : "Comparison matrices · 30-Comparisons",
			report.comparisonFiles,
			emptyText
		),
		formatMocGroup(
			isZh ? "课程讲义与实操练习 · 40-Teaching-Labs" : "Teaching handouts & labs · 40-Teaching-Labs",
			report.labFiles,
			emptyText
		),
	];

	return `${AUTO_MOC_START}\n${sections.join("\n\n")}\n${AUTO_MOC_END}`;
}

export function mergeMocContent(
	existingContent: string | null,
	report: WikiAuditReport,
	topic: string,
	lang: ResolvedLanguage
): string {
	const autoBlock = buildAutoMocBlock(report, lang);
	const isZh = lang === "zh";
	const root = report.wikiRoot;
	const cleanTopic = topic.trim() || (isZh ? "AI 核心知识库" : "Compiled AI Knowledge Base");

	if (!existingContent) {
		const header = isZh
			? `# ${cleanTopic} — 知识库总索引（MOC）\n\n> 架构说明：[[${root}/WIKI_SCHEMA|WIKI_SCHEMA]] · 编译指令：[[${root}/AGENTS|AGENTS]] · 巡检清单：[[${root}/99-Wiki-Lint-Checklist|99-Wiki-Lint-Checklist]]`
			: `# ${cleanTopic} — Master Index (MOC)\n\n> Architecture: [[${root}/WIKI_SCHEMA|WIKI_SCHEMA]] · Agent rules: [[${root}/AGENTS|AGENTS]] · Hygiene checklist: [[${root}/99-Wiki-Lint-Checklist|99-Wiki-Lint-Checklist]]`;
		const userBlock = isZh
			? `${USER_NOTES_START}\n## 置顶导读与学习路线（手写保护区）\n- 在此编写本知识库或课程班级的导读寄语，刷新总目录时此区块永久保留。\n${USER_NOTES_END}\n`
			: `${USER_NOTES_START}\n## Pinned reading roadmap (protected user notes)\n- Add your custom course syllabus or pinned notes here. Syncing MOC preserves this section verbatim.\n${USER_NOTES_END}\n`;
		return `${header}\n\n${autoBlock}\n\n${userBlock}`;
	}

	const startIdx = existingContent.indexOf(AUTO_MOC_START);
	const endIdx = existingContent.indexOf(AUTO_MOC_END);

	if (startIdx !== -1 && endIdx !== -1 && endIdx > startIdx) {
		const before = existingContent.slice(0, startIdx);
		const after = existingContent.slice(endIdx + AUTO_MOC_END.length);
		return `${before}${autoBlock}${after}`;
	}

	return `${existingContent.trimEnd()}\n\n${autoBlock}\n`;
}
