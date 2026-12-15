---
title: 目录结构与数据流
description: 了解 Dusklight 项目的核心目录组织、配置入口、数据来源以及构建期全链路流程。
---

# 目录结构与数据流

在深入配置与二次开发之前，先通过目录结构了解 Dusklight 各模块的职责边界。

## 项目目录总览

```text
Dusklight/
├── astro.config.mjs            # Astro 集成、Expressive Code、Remark/Rehype 管线与 Vite 配置
├── package.json                # 依赖清单与开发/构建/测试/审计脚本
├── AGENTS.md                   # 工程架构、样式与文档站维护约束
├── public/                     # 静态直出资源（背景图、favicon、/vendor 本地化脚本与样式）
├── scripts/                    # 自动化脚本（内容同步、追番更新、死链审计、资源检查、单元测试）
├── content/                    # [可选] 外部私有内容仓库同步落盘目录（不提交至主题仓库）
├── docs/                       # 独立 VitePress 文档站（含 docs/dev/ 内部开发文档）
└── src/
    ├── config/                 # 站点全部业务配置（site / nav / profile / comment / seo / resources）
    ├── content/                # 内置演示文章（posts/）与独立页正文（spec/）
    ├── data/                   # 结构化页面数据（friends / devices / skills / essay / bilibili-data）
    ├── layouts/                # 页面基础布局（BaseLayout.astro / BlogPost.astro）
    ├── pages/                  # Astro 文件路由（首页、文章页、特色页面、RSS/Atom、JSON API）
    ├── plugins/                # 自定义 Remark / Rehype 与 Expressive Code 插件
    ├── styles/                 # 设计令牌（tokens.css）、排版（typography.css）与分层样式
    ├── utils/                  # 通用工具（abbrlink、评论清洗、短文 YAML 解析、时间格式化）
    └── components/
        ├── blog/               # 文章卡片、目录 TOC、评论墙、分享海报等
        ├── common/             # 顶栏导航、页脚、右键菜单、主题切换、全局脚本与调试面板
        ├── home/               # 首页即刻短文条、双栏 Hero 推荐轮播
        ├── search/             # Pagefind 搜索弹窗（Svelte 5）
        └── sidebar/            # 统一右侧栏（名片、公告、无聊湾、站点统计与春节倒计时、最新评论）
```

## 构建期数据流

```text
[私有内容仓库 / 内置演示内容]
        │  scripts/sync-content.js
        ▼
[Astro Content Collections + src/data/*]
        │  Remark 管线（legacy-anzhiyu → math → pangu → content → directive → mermaid）
        │  Rehype 管线（katex → external-redirect → slug → components → autolink）
        ▼
[静态 HTML/CSS/JS 输出至 dist/]
        │  Pagefind Extended 中文分词索引
        │  scripts/audit-dist.mjs（死链审计）
        │  scripts/check-assets.mjs（首屏体积守门）
        │  scripts/obfuscate-anti-mirror.js（防镜像保护）
        ▼
[最终可部署静态产物 dist/]
```
