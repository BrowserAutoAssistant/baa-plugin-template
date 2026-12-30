# BrowserAutoAssistant 插件模板

[English](./README.md) | 简体中文

[BrowserAutoAssistant (BAA)](https://github.com/BrowserAutoAssistant/BrowserAutoAssistant) 官方独立项目模板，用于开发和打包独立桌面应用及插件。运行 `pnpm install` 会从指定的 GitHub Release 下载 SDK、Core、CLI 和桌面壳。

## 快速开始

请先安装 Node.js 22.12 或更高版本，以及 pnpm 10 或更高版本。

1. 在 GitHub 点击 **Use this template** 创建你的仓库。
2. 将 `package.json`、`src/index.ts`、`interface.json` 与 `electron-builder.yml` 中的 `my-baa-plugin` 替换为你的项目 ID 与显示名称。
3. 安装依赖并直接启动桌面窗口调试：

```bash
pnpm install
pnpm dev
```

如果 Electron 二进制下载较慢，可在首次安装前指定镜像：

```bash
ELECTRON_MIRROR=https://npmmirror.com/mirrors/electron/ pnpm install
```

## 样板任务

桌面任务列表自带三个示例，使用公开的 [Books to Scrape 沙盒](https://books.toscrape.com/)。

- **Look up a mystery book** 进入 Mystery 第 2 页，打开 *The Mysterious Affair at Styles*，报告价格和库存。
- **Count mystery books** 沿分页链接逐页统计图书卡片，汇报总页数和图书总数。
- **Find the cheapest in-stock travel book** 打开 Travel 分类里价格最低的现货并核对详情。同价时取列表中排在最前的一本。

`src/pipelines/` 中的节点各有明确职责。点击节点识别目标后直接操作命中的定位器，后继节点确认页面状态。可从桌面任务列表运行示例，在任务日志里查看结果。`pnpm test` 离线运行。

## 常用命令

```bash
pnpm dev            # 编译插件并直接启动本地 Electron 桌面窗口
pnpm dev:watch      # 启动桌面窗口并监听源码改动自动重建插件
pnpm test           # 运行单元测试（基于 @browser-auto-assistant/core/testing）
pnpm typecheck      # 运行 TypeScript 类型检查
pnpm build          # 编译并校验外置插件包（./dist-plugin）
pnpm build:unpack   # 一起编译打包未封装的独立桌面应用（./dist）
pnpm build:win / build:mac / build:linux
```

## 交付方式

- **自有品牌独立桌面应用**：本地直接运行 `pnpm build:win` / `build:mac` / `build:linux`，或推送 `v*` tag / 手动触发 `.github/workflows/release-standalone.yml`，自动把插件与预构建 `@browser-auto-assistant/desktop` 桌面壳一起打包成 Windows / macOS / Linux 安装包并发布到 GitHub Releases。
- **轻量外置插件包**：运行 `pnpm build`（或触发 `.github/workflows/release-plugin.yml`），仅分发 `dist-plugin.zip`。
