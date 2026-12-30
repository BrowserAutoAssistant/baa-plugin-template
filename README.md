# BrowserAutoAssistant Plugin Template

English | [简体中文](./README.zh-CN.md)

Official starter template for building standalone [BrowserAutoAssistant (BAA)](https://github.com/BrowserAutoAssistant/BrowserAutoAssistant) plugins without cloning the Electron desktop shell source code.

## Getting Started

1. Click **Use this template** on GitHub to create your plugin repository.
2. Replace `my-baa-plugin` in `package.json`, `src/index.ts`, `interface.json`, and `electron-builder.yml` with your plugin's ID and name.
3. Install dependencies and run checks:

```bash
pnpm install
pnpm test
pnpm build
```

## Local Development with Prebuilt `BAA-Shell`

Download a prebuilt `BAA-Shell` binary for your OS from [BrowserAutoAssistant Releases](https://github.com/BrowserAutoAssistant/BrowserAutoAssistant/releases), then run:

```bash
BAA_SHELL_PATH=/path/to/BrowserAutoAssistant pnpm dev
```

Or load the compiled `dist-plugin/` directory directly:

```bash
/path/to/BrowserAutoAssistant --project-dir=./dist-plugin
```

## Delivery Modes

- **External Plugin Package (Default)**: Push a git tag (e.g. `v0.1.0`) to trigger `.github/workflows/release-plugin.yml`, which builds, validates, and publishes a portable `dist-plugin.zip` to GitHub Releases for `BAA-Shell` users.
- **Standalone Branded Desktop App (Optional)**: Trigger `.github/workflows/release-standalone.yml` via GitHub Actions (`workflow_dispatch`). It invokes the pinned reusable packaging workflow from `BrowserAutoAssistant/BrowserAutoAssistant` to produce Windows, macOS, and Linux installers without keeping Electron sources in this repo.
