---
title: 部署与自动化
description: 使用 GitHub Actions 自动构建 Dusklight 并发布至 GitHub Pages 或 EdgeOne Pages，支持双仓库联动触发。
---

# 部署与自动化

Dusklight 产物为纯静态文件（`dist/`），可直接托管在 **GitHub Pages**、**EdgeOne Pages**、**Cloudflare Pages** 或任意静态文件服务器（Nginx / Caddy）。

## GitHub Actions 自动部署

仓库内置了 `.github/workflows/deploy.yml` 工作流，支持以下触发方式：

1. **推送主题仓库 `main` 分支**：代码更新后自动完成安装、构建、索引与审计，并发布至目标分支；
2. **双仓库联动（`repository_dispatch`）**：当你在私有内容仓库发布新文章时，可通过内容仓库的 `.github/content-repo-trigger.yml` 向主题仓库发送 `content-updated` 事件，自动触发站点重构建；
3. **定时任务（Cron）**：定时运行 `scripts/update-anime.mjs` 刷新追番进度并重新部署。

## 必要 Secrets 配置

如使用独立私有内容仓库，请在主题仓库的 **Settings → Secrets and variables → Actions** 中配置：

| Secret 名称 | 说明 |
| --- | --- |
| `CONTENT_REPO_URL` | 私有内容仓库地址 |
| `CONTENT_REPO_TOKEN` | 具备内容仓库只读权限的 GitHub PAT |
| `CONTENT_BRANCH` | 内容仓库分支名（默认 `main`） |

## 静态托管注意事项

- **尾斜杠规范**：`astro.config.mjs` 默认启用了 `trailingSlash: "always"`，请确保你的 CDN / 静态托管平台开启目录默认索引（`/posts/xxx/` → `/posts/xxx/index.html`）；
- **自定义 404 页面**：构建产物根目录已生成 `dist/404.html`，托管平台通常会自动识别；
- **防镜像站保护**：`src/config/site.ts` 中的 `antiMirror.enabled` 开启时，如页面在非 `siteConfig.site` 域名下被打开，会自动提示并跳转回官方站点。部署到新域名或测试域名时，请记得同步更新 `siteConfig.site` 或临时关闭 `antiMirror.enabled`。
