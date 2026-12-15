---
title: 主题简介
description: 认识 Dusklight 博客主题的设计理念、技术栈与核心特性。
---

# 主题简介

**Dusklight** 是一款基于 **Astro 7** 打造的现代个人博客主题，面向注重视觉质感、阅读体验与工程可维护性的个人博主。

它在视觉与交互上吸收了安知鱼（AnZhiYu）、Fuwari 等优秀博客主题的实用设计，并以 Astro 纯静态架构与原生 CSS 设计令牌彻底重构，提供开箱即用的丰富页面与完善的自动化构建审计能力。

## 核心亮点

- **统一设计令牌与液态玻璃**：全站配色、圆角、阴影与磨砂玻璃层级统一收敛于 `src/styles/tokens.css`，支持浅色 / 深色 / 跟随系统三档切换。
- **轻快字体策略**：界面、正文与代码块默认跟随用户设备系统默认字体（`system-ui` / `ui-monospace`），零 WebFont 加载阻塞，数学公式保留 KaTeX 字体。
- **完善的中文排版体验**：构建期 `remark-pangu` 自动在中英文、数字以及行内代码 / 加粗 / 链接等跨节点边界补齐盘古之白，零运行时开销。
- **丰富的博客特色页面**：内置首页双栏推荐 Hero、即刻短文（`/essay/`）、友情链接（`/link/`）、朋友圈（`/Friend-Circle-Lite/`）、全站评论墙（`/comments-wall/`）、留言板（`/envelope/`）、追番（`/anime/`）、设备（`/devices/`）与更新日志（`/timeline/`）。
- **代码与内容解耦**：支持将所有文章、即刻短文和私有配置存放在独立的私有 Git 仓库，构建期自动拉取同步。

## 技术栈一览

| 模块 | 技术选型 |
| --- | --- |
| 核心框架 | Astro 7.5、TypeScript、Svelte 5 |
| 样式方案 | 原生 CSS Design Tokens + Tailwind CSS 4 Utilities（不引入 Preflight） |
| 内容管线 | Astro Content Collections、Unified / Remark / Rehype、Expressive Code |
| 站内搜索 | Pagefind Extended（支持中文静态分词） |
| 评论系统 | Twikoo 2.0.18 |
| 图标体系 | Iconify（Font Awesome 7 + Simple Icons） |
| 自动化与审计 | GitHub Actions、静态死链审计（`audit:dist`）、首屏资源预算检查（`assets:check`） |

## 下一步

- 前往 [安装与启动](/guide/quick-start) 在本地跑起你的第一个 Dusklight 站点；
- 如需将文章存放在独立私有仓库，请阅读 [独立内容仓库](/guide/content-repo)；
- 想了解所有配置项，可直接查看 [配置体系总览](/config/)。
