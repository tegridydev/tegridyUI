<div align="center">
  <img src="docs/logo.svg" width="64" height="64" alt="TegridyUI logo">
  <h1>TegridyUI</h1>
  <p>A small TypeScript UI library for building clean, modern interfaces.</p>
  <p>20 components · 21 themes · Zero runtime dependencies</p>
  <p><a href="dist/index.html">Workspace</a> · <a href="docs/api.md">Component API</a> · <a href="https://github.com/tegridydev">GitHub</a></p>
</div>

![TegridyUI workspace](docs/workspace.png)

## About

I built TegridyUI to make it easier to build the kind of interfaces I like using. Clean layouts, subtle transparency, soft colours, compact controls and no unnecessary framework overhead.

The workspace is the main example. It brings the entire component library together in a functional desktop style interface with a file explorer, dashboard, activity history, tasks and a live theme editor.

## Getting started

Requires [Bun](https://bun.sh).

```bash
bun i
bun run dev
```

Open `http://127.0.0.1:4173`. Restart the server after changing source files.

Just want to try it? Open [`dist/index.html`](dist/index.html) in your browser. Everything is included in one HTML file and runs offline.

## Components

| Layout | Controls | Data and interaction |
| :--- | :--- | :--- |
| Stack | Button | Inspector |
| Row | Switch | Stepper |
| Grid | TextInput | DataTable |
| Panel | Select | ActivityMatrix |
| Surface | Range | DensityList |
| | TokenInput | MaterialComparator |
| | Tabs | StateView |
| | Disclosure | |

Each component has a typed configuration, independent state and a simple mount, update and destroy lifecycle. See the [component API](docs/api.md) for configuration and composition examples.

## Workspace content

The default catalogue lives in `src/workspace/data.ts`. It contains source links and short summaries checked on 3 December 2026. Add or replace entries there to make the workspace your own. Counts are derived from the local catalogue rather than live account statistics.

## Themes and CSS

Tegridy is the default theme. Dark navy surfaces, soft periwinkle accents, fine borders and clear typography.

Open Settings to change the theme, transparency, blur, aura intensity and layout density. Copy the current theme CSS or download the complete stylesheet directly from the workspace.

[Settings preview](docs/settings.png)

## Use in your own project

Run `bun run build` in this repository, then install the local package from your project:

```bash
bun add /path/to/TegridyUI
```

```ts
import 'tegridyui/styles.css';
import { applyTheme, Button } from 'tegridyui';

const host = document.querySelector<HTMLElement>('#app')!;
applyTheme(host, 'tegridy');

const button = Button(host, {
  label: 'Run task',
  variant: 'primary',
  onClick: () => console.log('Task started'),
});

// Replace the configuration or dispose of the instance when needed.
button.destroy();
```

## Build

```bash
bun run build
bun run typecheck
bun test
```

The build produces `dist/index.html` for static hosting and `lib/` for consuming the component library. No backend required. To run the browser contract tests, use `bun run test:browser` and open the two HTML files in `.cache/`.

## Structure

```text
src/
  library/     Reusable components and lifecycle runtime
  design/      Themes and branding
  styles/      Library and workspace CSS
  workspace/   Main application example
scripts/       Build and local server
tests/        Unit and browser tests
docs/         API and screenshots
dist/         Standalone workspace
```

The workspace includes a curated selection of my public GitHub repositories, research notes, Hugging Face datasets and writing. Open a resource to read a short summary or visit its source. The catalogue is bundled locally, so it works offline and does not need API keys. Tasks are examples, not my actual to do list lol. Local changes do not modify remote repositories or access your filesystem. Appearance, labels and notes are saved locally where browser storage is available. File changes, tasks and activity are kept in memory for the current session.

Built by [tegridydev](https://github.com/tegridydev). [Hugging Face](https://huggingface.co/tegridydev) · [Website](https://tegridydev.com/)
