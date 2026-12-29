# My Flowchart

> A **serverless** Mermaid diagram editor that runs in your browser.
> Write, preview live, export. No data ever leaves your device.

[![CI](https://github.com/ibrhalil/my-flowchart/actions/workflows/ci.yml/badge.svg)](https://github.com/ibrhalil/my-flowchart/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

My Flowchart is a clean, fast interface for creating flowcharts, sequence diagrams and more with [Mermaid](https://mermaid.js.org/) syntax. Everything happens in the browser — no installation, account or backend required.

---

## Screenshots

<p align="center">
  <img src="docs/images/editor.webp" alt="My Flowchart editor: Mermaid source on the left, the live rendered sequence diagram on the right" width="900">
  <br>
  <em>Write Mermaid on the left — the preview on the right updates as you type</em>
</p>

<table>
  <tr>
    <td width="50%" align="center"><img src="docs/images/diagram-look.webp" alt="Diagram look panel next to the preview: ready-made looks, layout and a grid of themes drawn live" width="100%"></td>
    <td width="50%" align="center"><img src="docs/images/templates.webp" alt="Template gallery: 78 templates with search, type filter and feature badges" width="100%"></td>
  </tr>
  <tr>
    <td align="center"><em>Diagram look panel — ready-made looks and every theme drawn live</em></td>
    <td align="center"><em>78 templates with search, type filter and feature badges</em></td>
  </tr>
  <tr>
    <td width="50%" align="center"><img src="docs/images/text-view.webp" alt="Text view: the same sequence diagram drawn as Unicode art in a terminal-style card" width="100%"></td>
    <td width="50%" align="center"><img src="docs/images/syntax-tree.webp" alt="Syntax tree view: the selected tree node highlights its source in the editor" width="100%"></td>
  </tr>
  <tr>
    <td align="center"><em>Text view — the same diagram as copyable text, for terminals and READMEs</em></td>
    <td align="center"><em>Syntax tree — click a node to select it in the editor</em></td>
  </tr>
  <tr>
    <td width="50%" align="center"><img src="docs/images/hand-drawn.webp" alt="Hand-drawn ready-made look: a green pencil-sketch flowchart" width="100%"></td>
    <td width="50%" align="center"><img src="docs/images/dark.webp" alt="My Flowchart in dark theme showing a git graph" width="100%"></td>
  </tr>
  <tr>
    <td align="center"><em>Hand-drawn ready-made look</em></td>
    <td align="center"><em>Dark theme — the diagram theme follows the app theme</em></td>
  </tr>
</table>

<p align="center">
  <img src="docs/images/export.webp" alt="Export menu with six formats: PNG, SVG, text, Markdown, Mermaid source and JSON" width="400">
  <br>
  <em>Export in 6 formats: PNG, SVG, text, Markdown, <code>.mmd</code>, JSON</em>
</p>

---

## Features

**Writing and preview**

- **Live preview** — the diagram updates as you type; on a temporary syntax error the last valid diagram stays on screen
- **34 diagram types** — every first-party Mermaid 13 type: flowchart (including swimlanes and embedded diagrams), sequence, class, state, ER, gantt, pie, journey, git, mindmap, timeline, quadrant, requirement, architecture, xychart, block, kanban, C4, Sankey, packet, treemap, radar, railroad, fishbone (Ishikawa), Venn, Wardley, Cynefin, use case, tree view, event modeling, agent flow, JSON/YAML, ZenUML and info
- **Three preview formats** — the diagram; a **text view** (Mermaid 13 draws any diagram type as Unicode or pure-ASCII art in a terminal-style card: copy it or export it as `.txt`); and the **syntax tree**, which shows how Mermaid reads your source — node by node, with source positions. Click a tree node to select it in the editor. The card always measures the real size of what it shows, so a text that grows after an edit is refitted, and when you zoom in every edge stays reachable with the scrollbars
- **Render warnings** — when Mermaid ignores or changes something (a removed config key, an unknown icon, HTML it cannot draw…), the status bar lists each warning with Mermaid's explanation
- CodeMirror 6 based editor (folding, search, line numbers)
- **Syntax linter** — catches non-ASCII node IDs and unquoted labels, and fixes them with one click; the same button also closes unclosed node labels (`B[Label`) when the result still parses
- **Zoom / pan / full screen** and fit to screen (`Ctrl/⌘ + wheel` to zoom)

**Diagram look**

- **A panel next to the preview** — the diagram theme, layout, line crossings and plugins live in a panel on the left edge of the preview instead of behind the Settings window, so every change is visible as you make it. Its button sits right after *Fit to screen* and is disabled in the text and syntax tree views, where these settings have no effect. The often-used options sit in one short list (explanations appear as tooltips) and the rest fold under *More settings*; the panel grows with the preview width. On phones the panel opens as a sheet over the preview
- **Three ready-made looks** — Modern (indigo, clean lines), Classic (lavender, the familiar Mermaid look) and Hand-drawn (green pencil sketch). Pick one and fine-tune it below

**Templates and new documents**

- **78 ready-made templates**, each with Turkish and English content; with search, a type filter and hints explaining **what each type is used for**. Templates that show a customization option — colors and styles, shapes, icons, Markdown, TeX, hand-drawn, theme variables — carry a badge, and searching matches the badges. Loading one also turns on the look setting it needs (icon pack, TeX math, hand-drawn), switches the preview to the diagram view and opens the diagram panel, so you see what changed
- **New diagram** — start from a template or a blank document; clicking the logo opens a blank diagram directly. Your unsaved work is moved to history first

**Export and import**

- **6 export formats** — PNG, SVG, text (`.txt`), Markdown, `.mmd`, JSON. PNG looks exactly like the preview (including margins and the diagram card's background)
- **Import** — `.mmd`, `.json` and `.md` (frontmatter + code block). Leading `%%` comment lines in an `.mmd` file are read as the description; on export, the description is written back to the top of the file the same way

**Sharing**

- **Share link** — the Share button encodes the diagram (title, description, code) into a single link; no server needed. On desktop the link is copied to the clipboard, on mobile the system share sheet opens. Whoever opens the link gets the diagram loaded automatically; their own work is saved to history first

**Saving and history**

- **Automatic draft saving** + **history snapshots** (up to 50 entries, kept in browser storage). Click anywhere on a row to restore it
- **Multi-tab safety** — if two tabs edit the same document, one never overwrites the other's work; the version about to be overwritten is saved to history. History and settings are synced live between tabs

**Interface**

- **Light theme is the default**, dark theme is optional; the interface language is detected from the browser language (TR / EN) and can be changed in Settings
- **Diagram layout** — choose between the ELK layout plugin (layered, stress, force and tree algorithms), Mermaid's built-in engine, tidy tree and grid. Applies to flowchart, class, state and ER diagrams; mindmaps and architecture diagrams keep their purpose-built layouts
- **Diagram appearance** — pick any of the 13 Mermaid 13 themes or follow the app theme: the theme row shows a thumbnail of the current theme and expands into a grid where each theme draws the same small diagram live (once per session); decide how crossing edges are drawn (arc, gap or plain), and set the diagram font
- **Mermaid 13 plugins** — hand-drawn look, TeX math (`$$…$$`) and Iconify icons: `fa:fa-car` in labels and icon shapes such as `A@{ icon: "fa:fa-users" }` or `A@{ icon: "logos:aws" }`. Each plugin and each icon pack is loaded only when a diagram uses it
- **Rendering in a Web Worker** — Mermaid 13's DOM-free core draws off the main thread, so typing never freezes the interface; if workers are unavailable, rendering falls back to the main thread. Nothing from Mermaid loads before the first render, each diagram type, layout and plugin loads only when first used, and the worker is closed after two idle minutes to release that memory
- **About** — app version, commit, build date and versions of key dependencies (from the version button in the header or from Settings)

---

## Data and Privacy

Diagrams are kept **only in the browser's `localStorage`** and are never sent to any server. The app uses these keys:

| Key                           | Content                                              |
| ----------------------------- | ---------------------------------------------------- |
| `mermaid-studio:draft:v1`     | The working document (title, description, code)      |
| `mermaid-studio:history:v1`   | History snapshots                                    |
| `my-flowchart-settings`       | Theme, diagram layout and appearance, plugins, text view, font size, PNG resolution, auto-save |
| `my-flowchart-locale`         | Selected interface language                          |

To delete everything, use **Settings → Data → Delete all data** (asks for two-step confirmation and cannot be undone). Only this app's keys are deleted; other data on the same origin is left untouched. You can export your document before deleting.

**Icons:** the only feature that talks to the network is the optional icon packs setting. If you list packs there, the names of the icons a diagram uses are requested from `api.iconify.design` (or from the address you give for a pack); nothing else about the diagram leaves the device.

**Share links:** the content travels in the `#` part of the address; browsers do not send that part to the server, so servers and access logs never see the diagram. A link is a **copy** of the diagram at that moment (it never changes afterwards and cannot be revoked), and anyone with the link can read the content; keep this in mind when sharing diagrams that contain confidential information. The link is generated from the address the app is served at; even if the domain or subdomain changes, the same link format opens everywhere.

> No internet connection is needed while the page is open; one is needed to reload the page (there is no service worker).

---

## Quick Start (Development)

Requirements: [Node.js](https://nodejs.org/) 20.19+ (or 22.12+) and npm. CI and the Docker image build with Node 24.

```bash
# Install dependencies
npm install

# Start the development server (http://localhost:5173)
npm run dev
```

### Available commands

| Command           | Description                                    |
| ----------------- | ---------------------------------------------- |
| `npm run dev`     | Vite development server (HMR)                  |
| `npm run build`   | Type check + production build → `dist/`        |
| `npm run preview` | Preview the production build locally           |
| `npm run lint`    | Lint the code with [oxlint](https://oxc.rs/)   |

---

## Running with Docker

The project is a fully static SPA. You can bring it up with a single command:

```bash
# Build the image
docker build -t my-flowchart .

# Run on the default port (8765)
docker run -e PORT=8765 -p 8765:8765 my-flowchart
```

Open **http://localhost:8765** in your browser. That's it.

### With Docker Compose

You can run the same setup with `compose.yaml` (restart policy included):

```bash
# Build and start in the background (http://localhost:8765)
docker compose up -d --build

# With a different port and commit info
PORT=9090 GIT_COMMIT=$(git rev-parse --short HEAD) docker compose up -d --build

# Stop and remove
docker compose down
```

`PORT` sets both the port the container listens on and the port published on the host (default `8765`). If `GIT_COMMIT` is not given, the commit is not shown in the About modal.

### Adding commit info to the image

Since the `.git` folder is not copied into the image, the commit number in the About modal is empty by default. To show it, pass a build argument:

```bash
docker build --build-arg GIT_COMMIT=$(git rev-parse --short HEAD) -t my-flowchart .
```

### Changing the port (multiple apps)

The service port is set at runtime with the `PORT` environment variable (default `8765`; it avoids common ports like `8080`/`3000`). If you run several UI apps on the same server, give each instance a different port:

```bash
# Run a second instance on port 9090
docker run -e PORT=9090 -p 9090:9090 my-flowchart
```

> `-e PORT=<port>` sets the port the container listens on, and `-p <port>:<port>` sets the port published on the host. Both must be the same.

> The image uses a multi-stage build: it is built with `node:24-alpine` and then served on `nginx:stable-alpine` (~71 MB in total). It includes SPA routing, gzip compression, long-term caching for hashed files, a configurable port and a health check.

---

## Production Deployment

After `npm run build`, the `dist/` folder can be put on any static server:

- **Static hosts:** GitHub Pages, Netlify, Vercel, Cloudflare Pages
- **Cloudflare (Workers static assets):** `wrangler.jsonc` is ready; it serves the `dist/` folder with SPA routing
- **Your own server:** `nginx` (see `nginx.conf.template` for an example configuration) or `caddy`
- **Docker:** the method above

> Note: The app is configured to be served from the root path. To deploy under a subpath, change the `base` setting in `vite.config.ts`.

---

## Project Structure

```
src/
├── components/     # UI components (Editor, Preview, Gallery, History, Layout, Settings, ui)
├── data/           # Templates (TR/EN sources) and TR/EN translation dictionaries
├── hooks/          # Reusable React hooks (auto-save, cross-tab sync, etc.)
├── lib/            # i18n (React context + runtime mirror), build-time version info
├── services/       # Export/import, storage, conversion
│   └── mermaid/    # Mermaid 13 engine, the render Web Worker and its main-thread client
├── store/          # Zustand stores (diagram, settings, UI requests)
└── types/          # Shared TypeScript types
```

### Architecture notes

- **State management:** Two persisted Zustand stores — `diagramStore` (document content, history) and `settingsStore` (interface theme, diagram layout and appearance, plugin toggles, preview format, font size, export and auto-save settings; every stored value is validated when it is read back) — plus `uiStore` for short-lived UI requests between panes. The draft is written with a short delay after keystrokes; a pending save is written immediately when the page closes.
- **i18n:** Two layers — React components use the `useTranslation()` hook, while non-React code (the stores) uses the `rt()` runtime translation. Template titles, descriptions and diagram sources are kept in both languages.
- **Multi-tab:** A draft written by another tab is saved to history before it would be overwritten; history and settings are synced through the `storage` event. When "Delete all data" runs, pending writes are blocked and other tabs are reloaded.
- **PNG safety:** Mermaid 13 draws every label as SVG `<text>` (no `<foreignObject>`), so the SVG never taints the canvas and `toBlob()` works safely. The SVG string carries its own styles, so the exported SVG and PNG match the preview pixel for pixel. The diagram card (and so the PNG background) is dark for the dark diagram themes and white otherwise, whichever interface theme is active.
- **Rendering:** `services/mermaid/engine.ts` drives Mermaid 13 and runs in two places: inside the Web Worker `services/mermaid/mermaid.worker.ts` (the normal path) and, when a worker cannot be started or crashes, on the main thread. Renders are queued in order and skipped when the diagram has changed before their turn. elkjs takes over `self.onmessage` when it loads in a worker, which is why ELK is listed as not supporting workers; the engine loads it under a momentary `document` shim, so ELK works in the worker too. A render that takes longer than 30 seconds is terminated and reported instead of blocking the interface. Two minutes after the last render the worker is closed as well: loaded modules cannot be unloaded from a JS realm, so closing the worker is the only way to give back the memory Mermaid, ELK and the plugins hold; the next render starts a fresh one from the browser cache.
- **Memory:** measured in headless Chrome, the main thread stays at about 4 MB for a whole session; the render worker takes 4–10 MB depending on the diagram (MathJax adds about 5 MB) and grows only with the features actually used.
- **Syntax tree:** `mermaid.prepare(text, { config: { output: { dataAst: true } } })` parses with a full AST; the option is given per call, so renders stay lean and the SVG carries no `data-ast`. `services/mermaid/syntaxTree.ts` flattens the AST into plain nodes with `line:column` positions, and clicking a node selects its range in the editor through `uiStore`.
- **Diagram layout:** The layout setting is written to the per-type `layout` keys of flowchart, class, state and ER diagrams, so other diagram types keep Mermaid's own default (mindmap `tree`, architecture `compass`, swimlane diagrams `swimlane`). ELK, tidy tree and grid are registered only when selected in the diagram panel and loaded on first use; the built-in `layered` engine needs no extra dependency.
- **Text output:** `render(…, { format: 'ascii' })` always lays out with the built-in `layered` engine, whatever layout is selected. The text view measures its `<pre>` so it fits and zooms like the SVG view; `.txt` export renders the text on demand when the SVG view is active.
- **Warnings:** Mermaid 13's render warnings travel from the worker as plain `{ code, message }` pairs and are listed in the status bar. The `ASCII_DROPPED` warning for the selected layout is expected in text view and hidden.
- **Plugins:** `@mermaid-js/plugin-hand-drawn` and `@mermaid-js/plugin-icons` are registered through their lazy loaders, so their bodies load only when a diagram needs them; `@mermaid-js/plugin-math` is registered only while TeX math is enabled. Icon packs are requested icon by icon from the Iconify API (the Iconify API serves no whole packs), so only the icons a diagram uses are downloaded. Font Awesome packs live in Iconify without the `fa-` prefix (`fa6-solid` has `users`, not `fa-users`), and the icons plugin only strips that prefix in labels; so for `fa:fa-…` names used outside labels (icon shapes, mind map `::icon()`) the engine adds an alias to the loaded pack and both spellings resolve.
- **Share format:** `#s=1.<data>`. The data is the JSON `{t: title, d: description, c: code}` compressed with the browser's built-in `CompressionStream('deflate-raw')` and encoded as base64url (`1` = compressed, `0` = uncompressed fallback; an unknown version is treated as "unsupported"). When opening, the decompressed size is capped at 256 KB (protection against decompression bombs), the fields are validated, and rendering already runs with `securityLevel: 'strict'`. The link is precomputed in the background because Safari rejects share/copy calls made after an `await`. If the link exceeds 8,000 characters, the user is warned.
- **Version info:** At build time, `vite.config.ts` reads the version from `package.json`, the **installed** dependency versions from `node_modules` and the commit from git, and embeds them into the app via `define`. Which dependencies are shown in the About modal is kept in the `SHOWN_DEPENDENCIES` list.

---

## Contributing

Contributions are welcome! A simple flow:

1. Fork the repo
2. Create a feature branch (`git checkout -b feature/awesome-thing`)
3. Commit your changes (make sure `npm run lint` and `npm run build` pass)
4. Open a Pull Request

Please run `npm run lint && npm run build` before committing to verify that the code is clean and builds.

---

## License

[MIT](LICENSE) © Halil AYDIN

This project uses [Mermaid](https://mermaid.js.org/), [React](https://react.dev/), [Vite](https://vite.dev/), [CodeMirror](https://codemirror.net/) and [Tailwind CSS](https://tailwindcss.com/).
