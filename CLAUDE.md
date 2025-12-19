# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is an Obsidian community plugin template. It compiles TypeScript to a bundled `main.js` that Obsidian loads. Required release artifacts: `main.js`, `manifest.json`, and optional `styles.css`.

## Commands

```bash
npm install          # Install dependencies
npm run dev          # Start esbuild in watch mode
npm run build        # Type-check and production build
npm run lint         # Run ESLint
```

## Architecture

- **Entry point**: `src/main.ts` → compiled to `main.js`
- **Build system**: esbuild (`esbuild.config.mjs`)
- **External dependencies**: `obsidian`, `electron`, and CodeMirror packages are externalized (provided by Obsidian at runtime)

### Code Structure

- `src/main.ts` - Plugin class extending `Plugin`, lifecycle methods (`onload`/`onunload`), commands, ribbon icons, and event registration
- `src/settings.ts` - Settings interface, defaults, and `PluginSettingTab` implementation

### Key Patterns

- Use `this.register*` helpers (`registerEvent`, `registerDomEvent`, `registerInterval`) for automatic cleanup on unload
- Settings persistence via `this.loadData()` / `this.saveData()`
- Commands added via `this.addCommand()` with stable IDs

## Plugin Guidelines

- Keep `main.ts` focused on lifecycle; delegate feature logic to separate modules
- Never change `manifest.json` `id` after release
- Use `this.register*` helpers to prevent listener/interval leaks
- Default to offline operation; require explicit opt-in for network calls
- For mobile compatibility, avoid Node/Electron APIs unless `isDesktopOnly: true`

## Testing

Copy `main.js`, `manifest.json`, `styles.css` to `<Vault>/.obsidian/plugins/<plugin-id>/`, reload Obsidian, and enable in Settings → Community plugins.

## References

- API docs: https://docs.obsidian.md
- Plugin guidelines: https://docs.obsidian.md/Plugins/Releasing/Plugin+guidelines
