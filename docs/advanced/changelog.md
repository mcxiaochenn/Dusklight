---
title: 更新日志（Changelog）
description: Dusklight 博客主题的近期版本演进、新特性、Bug 修复与工程优化记录。
---

# 更新日志（Changelog）

本页汇总 Dusklight v2.0 以来的主要特性迭代与问题修复记录，完整提交历史可在 [GitHub Commits](https://github.com/mcxiaochenn/Dusklight/commits/main) 查阅。

## 近期更新（v2.0.x）

### 新增与优化
- **官方文档站**：基于 VitePress 搭建独立文档站（`docs/`），补齐快速开始、主题页面、基础/进阶配置、标签与写作及 `docs/dev/` 开发文档归档；
- **全站评论墙（`/comments-wall/`）**：新增全站历史评论汇总页，支持两段式加载、并发进度条、会话缓存，并升级为**响应式横向分列瀑布流**，彻底消除同行卡片高度差导致的异常留白；
- **Anzhiyu 遗留标签兼容**：支持 `{% folding %}`、`{% tabs %}`、`{% timeline %}`、`{% note %}`、`{% kbd %}`、`{% psw %}`、`{% btn %}` 7 类存量标签无痛迁移，并自动将已下线历史按钮目标降级为禁用态避免死链；
- **即刻短文增强**：支持仿 AnZhiYu 风格 B 站视频卡片、行内 `~~删除线~~` 与标准 Markdown 超链接；
- **交互细节与彩蛋**：新增仿 AnZhiYu 液态毛玻璃右键菜单、`F12` 友好版权提醒、控制台字符画与 `/about/` 五连点 FPS 调试面板。

### 问题修复
- **盘古之白跨节点修复**：升级 `remark-pangu.mjs`，修复中文紧邻 `` `inlineCode` ``、`**加粗**`、`[链接](...)`、`~~删除线~~`、`$$公式$$` 与 `{% kbd %}` 时缺失空格的问题，并补充 8 组单元测试；
- **侧栏最新评论**：纳入全站评论回复并增加跳转 `/comments-wall/` 快捷入口；
- **友链直链白名单**：恢复友链卡片直链并加入外链二次跳转白名单（`data-no-redirect`），兼顾权重传递。

## v2.0.0 里程碑

- **框架升级**：升级至 Astro 7.5 + Svelte 5 + Tailwind CSS 4 Utilities；
- **视觉体系重塑**：确立高饱和分层液态玻璃（`saturate(180%)` + `8px/16px/20px` 模糊）、`1280px` 统一版心与苹果几何大圆角（`10px / 14px / 22px / 28px`）；
- **评论与统计**：切换回 Twikoo 2.0.18，接入双仓库最新提交阶梯「最后活动」统计、美化版 RSS 2.0 / Atom 1.0 与 GitHub Actions 每日定时追番。
