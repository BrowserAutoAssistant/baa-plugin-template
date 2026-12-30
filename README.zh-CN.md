# BrowserAutoAssistant 插件模板

[English](./README.md) | 简体中文

[BrowserAutoAssistant (BAA)](https://github.com/BrowserAutoAssistant/BrowserAutoAssistant) 官方独立业务插件模板，无需拷贝 Electron 桌面壳源码即可开发、测试与发布插件。

## 快速开始

1. 在 GitHub 点击 **Use this template** 创建你的插件仓库。
2. 将 `package.json`、`src/index.ts`、`interface.json` 与 `electron-builder.yml` 中的 `my-baa-plugin` 替换为你的插件 ID 与显示名称。
3. 安装依赖并运行校验与构建：

```bash
pnpm install
pnpm test
pnpm build
```

## 配合预编译 `BAA-Shell` 本地调试

从 [BrowserAutoAssistant Releases](https://github.com/BrowserAutoAssistant/BrowserAutoAssistant/releases) 下载对应平台的预编译通用桌面壳 `BAA-Shell`，然后运行：

```bash
BAA_SHELL_PATH=/path/to/BrowserAutoAssistant pnpm dev
```

也可以直接用通用壳加载编译后的 `dist-plugin/` 目录：

```bash
/path/to/BrowserAutoAssistant --project-dir=./dist-plugin
```

## 交付方式

- **轻量外置插件包（默认）**：推送 git tag（如 `v0.1.0`）会自动触发 `.github/workflows/release-plugin.yml`，构建校验后打包为 `dist-plugin.zip` 发布到 GitHub Releases，供 `BAA-Shell` 用户直接加载。
- **自有品牌独立安装包（可选）**：在 GitHub Actions 中手动触发 `.github/workflows/release-standalone.yml`，它会调用主仓库锁定版本的 Reusable Workflow，自动构建 Windows / macOS / Linux 独立安装包，无需在本仓库维护任何 Electron 源码。
