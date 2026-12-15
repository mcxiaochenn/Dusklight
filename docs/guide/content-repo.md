---
title: 独立内容仓库
description: 使用独立的私有内容仓库存放文章、即刻短文与个人配置，实现主题代码与内容分离。
---

# 独立内容仓库

Dusklight 支持将**主题代码**与**个人博客内容**彻底分离：你可以把主题仓库保持公开，同时把所有文章、草稿、即刻短文（`essay.yml`）和私有资源保存在独立的私有 Git 仓库中。

## 启用方式

1. 复制根目录下的环境变量模板：

```bash
cp .env.example .env
```

2. 在 `.env` 中配置你的内容仓库信息：

```dotenv
ENABLE_CONTENT_SYNC=true
CONTENT_REPO_URL=https://github.com/your-name/your-content-repository.git
CONTENT_BRANCH=main
```

::: warning 安全提醒
切勿将包含 Personal Access Token（PAT）的 `.env` 文件提交到公开仓库。在 GitHub Actions 中应通过 Repository Secrets 注入只读凭据。
:::

## 内容仓库目录约定

同步脚本 `scripts/sync-content.js` 会将远程仓库检出至 `content/` 目录。推荐的内容仓库结构如下：

```text
content/
└── blog/
    ├── posts/          # 博客文章（支持按年份/月份子目录组织）
    ├── spec/           # 独立页面 Markdown（如 about.md）
    └── essay.yml       # 即刻短文数据源
```

## 自动回退与本地改动保护

- **未启用同步或无外部仓库时**：开发与构建流程自动回退使用主题内置的 `src/content/` 与 `src/data/essay.yml` 演示内容，开箱即可运行；
- **本地存在未提交的内容改动时**：`scripts/sync-content.js` 会自动检测到本地脏工作区并跳过拉取覆盖，安全保留你正在撰写的本地文章。

## 刷新 Content Layer 缓存

Astro 会在 `.astro/data-store.json` 中缓存 Markdown 的渲染结果。如果你修改了 Remark / Rehype 插件或怀疑某篇存量文章未触发重新渲染，可强制清除缓存重建：

```bash
pnpm astro build --force
```
