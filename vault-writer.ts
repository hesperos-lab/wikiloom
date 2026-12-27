import { App, TFile, TFolder, normalizePath } from "obsidian";
import {
	formatTodayIso,
	generateWikiBlueprint,
	sanitizeFolderRoot,
	slugifyFileName,
} from "./generator";
import type {
	BlueprintRequest,
	RawIntakeDraft,
	VaultWriteSummary,
} from "../shared/types";

export async function ensureVaultFolder(app: App, folderPath: string): Promise<void> {
	const clean = normalizePath(folderPath);
	if (!clean || clean === "/") {
		return;
	}
	const parts = clean.split("/").filter(Boolean);
	let current = "";
	for (const part of parts) {
		current = current ? `${current}/${part}` : part;
		const existing = app.vault.getAbstractFileByPath(current);
		if (!existing) {
			await app.vault.createFolder(current);
		} else if (!(existing instanceof TFolder)) {
			throw new Error(`Cannot create folder "${current}": a file already exists at that path.`);
		}
	}
}

export async function writeBlueprintToVault(
	app: App,
	req: BlueprintRequest
): Promise<VaultWriteSummary> {
	const root = sanitizeFolderRoot(req.wikiRoot);
	const files = generateWikiBlueprint({ ...req, wikiRoot: root });

	// Ensure all standard subdirectories exist even when empty
	const standardFolders = [
		root,
		`${root}/00-Raw-Sources`,
		`${root}/00-Raw-Sources/lectures`,
		`${root}/00-Raw-Sources/papers`,
		`${root}/00-Raw-Sources/web`,
		`${root}/00-Raw-Sources/notes`,
		`${root}/10-Concepts`,
		`${root}/20-Entities`,
		`${root}/30-Comparisons`,
		`${root}/40-Teaching-Labs`,
	];
	for (const dir of standardFolders) {
		await ensureVaultFolder(app, dir);
	}

	const created: string[] = [];
	const skipped: string[] = [];

	for (const item of files) {
		const targetPath = normalizePath(item.path);
		const slashIdx = targetPath.lastIndexOf("/");
		if (slashIdx > 0) {
			await ensureVaultFolder(app, targetPath.slice(0, slashIdx));
		}
		const existing = app.vault.getAbstractFileByPath(targetPath);
		if (existing) {
			skipped.push(targetPath);
		} else {
			await app.vault.create(targetPath, item.content);
			created.push(targetPath);
		}
	}

	return {
		created,
		skipped,
		mocPath: normalizePath(`${root}/90-Wiki-Index-MOC.md`),
	};
}

export async function saveRawSourceToVault(
	app: App,
	wikiRoot: string,
	draft: RawIntakeDraft
): Promise<TFile> {
	const root = sanitizeFolderRoot(wikiRoot);
	const datePrefix = formatTodayIso();
	const slug = slugifyFileName(draft.title);
	const folder = normalizePath(`${root}/00-Raw-Sources/${draft.category}`);
	await ensureVaultFolder(app, folder);

	let candidatePath = normalizePath(`${folder}/${datePrefix}-${slug}.md`);
	let suffix = 2;
	while (app.vault.getAbstractFileByPath(candidatePath)) {
		candidatePath = normalizePath(`${folder}/${datePrefix}-${slug}-${suffix}.md`);
		suffix += 1;
	}

	const escapedSource = (draft.sourceMeta.trim() || "manual-capture").replace(/"/g, "'");
	const content = [
		"---",
		"type: raw-source",
		`category: ${draft.category}`,
		`captured: ${datePrefix}`,
		`source: "${escapedSource}"`,
		"---",
		"",
		`# ${draft.title.trim()}`,
		"",
		draft.body.trim() || "_(Empty raw capture)_",
		"",
	].join("\n");

	return app.vault.create(candidatePath, content);
}
