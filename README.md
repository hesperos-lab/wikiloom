# WikiLoom

[简体中文说明](./README.zh-CN.md)

**WikiLoom** scaffolds, audits, and maintains **three-layer compiled AI wikis** in pure Markdown — **100% local, offline, and zero API keys required**.

Inspired by Andrej Karpathy's *LLM Wiki* workflow, WikiLoom separates raw primary materials from compiled knowledge cards and lets your existing desktop coding agent (**WorkBuddy**, **Doubao**, **Claude Code**, **Codex**, or **Cursor**) do the heavy synthesis without ever overwriting your handwritten annotations.

---

## Why WikiLoom?

1. **Zero API Keys, Zero Telemetry, 100% Offline**
   - No network requests, no external accounts, and no extra API keys stored inside your vault. Reuse the desktop coding agent you already run locally.
2. **Three-Layer Compiled Knowledge Architecture**
   - **`00-Raw-Sources/` (Read-Only Intake)**: Store lecture transcripts, paper digests, web clips, and cohort Q&A logs. Coding agents never alter original sources.
   - **`10-Concepts/`, `20-Entities/`, `30-Comparisons/`, `40-Teaching-Labs/` (Compiled Wiki Layer)**: Structured, cross-linked Markdown cards citing exact files in `00-Raw-Sources/`.
   - **`90-Wiki-Index-MOC.md` & `WIKI_SCHEMA.md` (Index & Governance Layer)**: Deterministic Map of Content (`AUTO_MOC`) plus dual `AGENTS.md` / `CLAUDE.md` compiler contracts.
3. **Built for Teaching, Cohorts & Research**
   - Includes a dedicated **Course & Cohort Teaching** blueprint and a 1-click **Lesson Handout & Quiz** prompt generator that turns compiled notes into learning objectives, live lab steps, common student pitfalls, and comprehension quizzes under `40-Teaching-Labs/`.
4. **Lossless Handwritten Note Protection**
   - Every compiled wiki card includes `<!-- USER_NOTES_START --> ... <!-- USER_NOTES_END -->` guard blocks. Both the offline MOC builder and the generated compiler contracts preserve your handwritten thoughts verbatim across recompiles.
5. **Instant Mechanical Wiki Linter (0ms, Zero Tokens)**
   - Automatically flags **uncompiled raw sources** (files in `00-Raw-Sources/` not yet cited by any wiki card), **broken `[[wikilinks]]`**, **orphan wiki cards**, and **cards missing user-note guards** right in the sidebar workbench.

---

## Quick Start

1. Click the **WikiLoom** library icon in the left ribbon (or run **WikiLoom: Open wiki workbench** from the Command Palette).
2. Click **Scaffold** and pick one of the 4 bilingual presets:
   - **Course & cohort teaching wiki**
   - **Academic literature & thesis**
   - **AI engineering & systems**
   - **Industry & market research**
3. Drop new transcripts, web clips, or notes into `00-Raw-Sources/` (or click **Capture** in the workbench).
4. Click **1. Compile new raw sources** (or **2. Generate lesson handout & quiz**) to copy a context-exact prompt containing the exact pending file paths, and paste it into your coding agent (`WorkBuddy`, `Claude Code`, `Codex`, `Cursor`, or `Doubao`).
5. Click **Sync MOC** anytime to deterministically refresh `90-Wiki-Index-MOC.md` offline.

---

## Commands

| Command | Action |
| --- | --- |
| `Open wiki workbench` | Reveal the right-sidebar health score, prompt dispatcher, and audit explorer |
| `Scaffold three-layer AI wiki` | Open the 4-preset bilingual blueprint wizard |
| `Capture raw source note` | Save a lecture transcript, paper note, or web clip into `00-Raw-Sources/` |
| `Sync master index (MOC)` | Rebuild `<!-- AUTO_MOC_START --> ... <!-- AUTO_MOC_END -->` losslessly |
| `Copy compile prompt for pending raw sources` | Copy an agent prompt targeting uncited files in `00-Raw-Sources/` |
| `Copy lesson handout and quiz prompt` | Copy an instructor prompt to synthesize a lesson guide & 5-question quiz |

---

## Development & Reproducible Build

```bash
npm ci
npm test
npm run lint
npm run build
```

## Related Hesperos Tools & Guides

- **Full Karpathy 3-Layer AI Wiki Guide (中文实战教程)**: [hesperosai.com/docs/guides/karpathy-llm-wiki-obsidian](https://hesperosai.com/docs/guides/karpathy-llm-wiki-obsidian)
- **Zotero Assistant** (Local AI paper reading & lossless Obsidian/WikiLoom sync): [za.hesperosai.com](https://za.hesperosai.com/) · [GitHub](https://github.com/hesperos-lab/zotero-assistant)
- **MindLoom** (Turn compiled Markdown wikis into 20-layout Mind Maps, Flowcharts & Smart Tables): [mindloom.hesperosai.com](https://mindloom.hesperosai.com/) · [GitHub](https://github.com/hesperos-lab/mindloom)
- **WePress** (Publish Obsidian Markdown wikis to WeChat Official Accounts, Zhihu & X): [wepress.sukli.top](https://wepress.sukli.top/) · [GitHub](https://github.com/hesperos-lab/wepress)
- **Lumno Ultra** (Local-first browser Spotlight command bar & New Tab workbench, GPL-3.0): [github.com/hesperos-lab/lumno-ultra](https://github.com/hesperos-lab/lumno-ultra)
- **Hesperos Remote Streamable-HTTP MCP Suite**: `https://mcp.hesperosai.com/mcp` (Global) · `https://mcp.sukli.top/mcp` (Mainland China)
- **Hesperos Ecosystem**: [hesperosai.com](https://hesperosai.com/)

## License

[MIT](./LICENSE) © Hesperos Lab
