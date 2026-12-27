import { App, TFile, TFolder, normalizePath } from "obsidian";
import { USER_NOTES_START, sanitizeFolderRoot } from "../blueprint/generator";
import { ensureVaultFolder } from "../blueprint/vault-writer";
import { evaluateWikiSnapshot, mergeMocContent } from "./analyzer";
import type {
	ResolvedLanguage,
	WikiAuditReport,
	WikiFileEntry,
	WikiVaultSnapshot,
} from "../shared/types";

function collectMarkdownFilesInFolder(folder: TFolder, out: TFile[]): void {
	for (const child of folder.children) {
		if (child instanceof TFile && child.extension === "md") {
			out.push(child);
		} else if (child instanceof TFolder) {
			collectMarkdownFilesInFolder(child, out);
		}
	}
}

export async function scanVaultWikiSnapshot(
	app: App,
	wikiRoot: string
): Promise<WikiVaultSnapshot> {
	const root = sanitizeFolderRoot(wikiRoot);
	const rootNode = app.vault.getAbstractFileByPath(normalizePath(root));

	if (!(rootNode instanceof TFolder)) {
		return {
			wikiRoot: root,
			exists: false,
			files: [],
		};
	}

	const resolvedGraph = app.metadataCache.resolvedLinks ?? {};
	const unresolvedGraph = app.metadataCache.unresolvedLinks ?? {};

	const mdFiles: TFile[] = [];
	collectMarkdownFilesInFolder(rootNode, mdFiles);

	const entries: WikiFileEntry[] = [];

	for (const file of mdFiles) {
		const cache = app.metadataCache.getFileCache(file);
		const fm = cache?.frontmatter;
		const firstHeading = cache?.headings?.[0]?.heading;
		const title =
			(typeof fm?.title === "string" && fm.title.trim()) ||
			(firstHeading && firstHeading.trim()) ||
			file.basename;
		const summary =
			typeof fm?.summary === "string" ? fm.summary.trim() : "";

		const outgoingMap = resolvedGraph[file.path] ?? {};
		const unresolvedMap = unresolvedGraph[file.path] ?? {};

		const rawContent = await app.vault.cachedRead(file);
		const hasUserNotesGuard = rawContent.includes(USER_NOTES_START);

		entries.push({
			path: file.path,
			basename: file.basename,
			title,
			summary,
			outgoingTargets: Object.keys(outgoingMap),
			unresolvedTargets: Object.keys(unresolvedMap),
			hasUserNotesGuard,
			mtime: file.stat.mtime,
		});
	}

	return {
		wikiRoot: root,
		exists: true,
		files: entries,
	};
}

export async function auditVaultWiki(
	app: App,
	wikiRoot: string
): Promise<WikiAuditReport> {
	const snapshot = await scanVaultWikiSnapshot(app, wikiRoot);
	return evaluateWikiSnapshot(snapshot);
}

export async function rebuildVaultMoc(
	app: App,
	wikiRoot: string,
	topic: string,
	lang: ResolvedLanguage
): Promise<TFile | null> {
	const report = await auditVaultWiki(app, wikiRoot);
	if (!report.exists) {
		return null;
	}

	const root = report.wikiRoot;
	await ensureVaultFolder(app, root);
	const mocPath = normalizePath(`${root}/90-Wiki-Index-MOC.md`);
	const existing = app.vault.getAbstractFileByPath(mocPath);

	if (existing instanceof TFile) {
		await app.vault.process(existing, (current) =>
			mergeMocContent(current, report, topic, lang)
		);
		return existing;
	}

	const freshContent = mergeMocContent(null, report, topic, lang);
	return app.vault.create(mocPath, freshContent);
}
