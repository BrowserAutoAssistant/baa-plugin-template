# BrowserAutoAssistant Plugin Template

English | [简体中文](./README.zh-CN.md)

Official starter template for building standalone [BrowserAutoAssistant (BAA)](https://github.com/BrowserAutoAssistant/BrowserAutoAssistant) apps and plugins. `pnpm install` downloads the SDK, core, CLI, and desktop shell from the pinned GitHub Release.

## Getting Started

Install Node.js 22.12 or later and pnpm 10 or later.

1. Click **Use this template** on GitHub to create your repository.
2. Replace `my-baa-plugin` in `package.json`, `src/index.ts`, `interface.json`, and `electron-builder.yml` with your project's ID and display name.
3. Install dependencies and launch the desktop app directly:

```bash
pnpm install
pnpm dev
```

If Electron binary downloads are slow, set a mirror before installing:

```bash
ELECTRON_MIRROR=https://npmmirror.com/mirrors/electron/ pnpm install
```

## Common Commands

```bash
pnpm dev            # Compile plugin and launch the desktop app window locally
pnpm dev:watch      # Launch desktop app and rebuild plugin automatically on file changes
pnpm test           # Run unit tests (using @browser-auto-assistant/core/testing)
pnpm typecheck      # Run TypeScript type checking
pnpm build          # Compile & validate a standalone external plugin package (./dist-plugin)
pnpm build:unpack   # Package an unpacked standalone desktop app (./dist)
pnpm build:win / build:mac / build:linux
```

## Delivery Modes

- **Standalone Branded Desktop App**: Run `pnpm build:win` / `build:mac` / `build:linux` locally, or trigger `.github/workflows/release-standalone.yml` (push a `v*` tag or run manually) to package your plugin together with the prebuilt `@browser-auto-assistant/desktop` shell into Windows, macOS, and Linux installers.
- **Lightweight External Plugin Package**: Run `pnpm build` (or `.github/workflows/release-plugin.yml`) to distribute only `dist-plugin.zip`.
