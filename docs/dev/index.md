---
title: 开发文档总览
description: Dusklight 内部架构设计、前端开发约定、性能预算与历史维护归档总览。
---

# 开发文档总览

本板块统一收录 Dusklight 的内部工程架构文档、视觉与性能规范，以及历次重点重构的审查与回归归档。

## 核心架构与长期规范

- [架构设计与前端规范](/dev/architecture) — 样式体系、组件分工、Markdown 管线顺序、路由与性能红线；
- [首页推荐图规范](/dev/HERO-IMAGES) — 首页 Hero 宽幅头图（`bannerCover`）尺寸、构图与体积要求。

## 历史审查与迁移归档

以下文档完整保留了站点迭代过程中的关键决策、回归验证清单与历史迁移记录，供后续排错与演进参考：

| 文档 | 主题说明 |
| --- | --- |
| [全站评论与 Anzhiyu 遗留标签审查计划](/dev/COMMENT-WALL-REVIEW) | 评论墙与遗留标签兼容的人工审查清单 |
| [导航响应式修复与验收](/dev/NAVIGATION-REGRESSION) | 导航栏按容器宽度折叠与事件委托回归 |
| [文章浏览页面规范](/dev/PAGE-POLISH) | 归档、标签、分类索引页的表面材质与排版约束 |
| [类型提示清理与回归](/dev/TYPE-CHECK-CLEANUP) | `astro check` 零错误零警告清理记录 |
| [评论迁移备忘](/dev/COMMENT-MIGRATION) | 历史评论迁移备份、恢复演练与上线记录 |
| [评论头像解析补丁](/dev/COMMENT-AVATAR-PATCH) | 头像回退链与历史映射策略说明 |
| [评论邮件模板说明](/dev/COMMENT-EMAIL-TEMPLATES) | 邮件通知 HTML 模板与本地预览方式 |
| [评论控件样式规范](/dev/COMMENT-UI) | 评论区控件视觉、无障碍与缩进约束 |
