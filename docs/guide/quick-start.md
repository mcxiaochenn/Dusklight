---
title: 安装与启动
description: 环境要求、克隆 Dusklight 仓库、本地开发预览与生产构建说明。
---

# 安装与启动

## 环境要求

在开始之前，请确保本机已安装以下环境：

- **Node.js**：`>= 22.12.0`
- **pnpm**：推荐 `pnpm 9` 或 `pnpm 10`
- **Git**：用于拉取主题仓库与可选的独立内容仓库

## 克隆与安装依赖

```bash
git clone https://github.com/mcxiaochenn/Dusklight.git
cd Dusklight
pnpm install
```

## 启动本地开发服务器

```bash
pnpm dev
```

启动后在浏览器访问 `http://localhost:4321/`，即可看到使用仓库内置演示内容（`src/content/`）渲染的站点。

::: tip 后台开发模式
Astro 支持后台开发模式，便于在终端或 Agent 环境下管理服务进程：
```bash
pnpm astro dev --background
pnpm astro dev status
pnpm astro dev logs
pnpm astro dev stop
```
:::

## 本地生产构建与预览

```bash
pnpm build
pnpm preview
```

执行 `pnpm build` 会按顺序完成以下全套生产流程：

1. `prebuild`：运行 `scripts/sync-content.js`（若启用独立内容仓库，同步外部内容）；
2. `scripts/update-anime.mjs`：拉取并更新 B 站追番数据至 `src/data/bilibili-data.json`；
3. `astro build`：生成全站静态 HTML/CSS/JS 产物到 `dist/`；
4. `pagefind --site dist --force-language zh-cn`：生成中文静态全文搜索索引；
5. `pnpm audit:dist`：扫描产物中的本地链接与内部锚点，拦截死链；
6. `pnpm assets:check`：校验首屏资源预算（单张背景图 ≤ 1 MiB、首页本地样式总量 ≤ 130 KiB）；
7. `postbuild`：执行防镜像站混淆脚本。

## 常用脚本命令

| 命令 | 说明 |
| --- | --- |
| `pnpm dev` | 同步内容并启动本地开发服务器 |
| `pnpm build` | 执行完整生产构建、索引生成与静态审计 |
| `pnpm preview` | 预览 `dist/` 生产构建产物 |
| `pnpm check` | 运行 `astro check` 进行类型与模板诊断 |
| `pnpm test:remark` | 运行 Markdown Remark 插件单元测试 |
| `pnpm test:essay` | 运行即刻短文解析与渲染单元测试 |
| `pnpm assets:check` | 单独运行首屏资源体积预算检查 |
| `pnpm audit:dist` | 单独运行构建产物链接审计 |
