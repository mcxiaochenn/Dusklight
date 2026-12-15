---
title: 配置体系总览
description: Dusklight 所有站点配置文件的职责分布与修改指南。
---

# 配置体系总览

Dusklight 将站点所有业务配置集中在 `src/config/` 目录下，使用 TypeScript 强类型导出，无需在组件内部硬编码业务参数。

## 配置文件地图

| 文件路径 | 核心职责 | 说明文档 |
| --- | --- | --- |
| `src/config/site.ts` | 站点元数据、URL、首页推荐、外链中转、盘古之白、背景图、Umami 与功能开关 | [站点与首页配置](/config/site) |
| `src/config/nav.ts` | 顶部主导航（支持二级下拉菜单）与社交快捷链接 | [导航、公告与个人资料](/config/nav-and-sidebar) |
| `src/config/announcement.ts` | 侧栏公告多行文案、快捷键提示、访客欢迎框坐标与诗句 | [导航、公告与个人资料](/config/nav-and-sidebar) |
| `src/config/profile.ts` | 个人头像、昵称、简介、社交图标与 `/about/` 页面数据结构 | [导航、公告与个人资料](/config/nav-and-sidebar) |
| `src/config/comment.ts` | Twikoo 评论服务地址、侧栏最新评论与全站评论墙开关 | [评论系统与站内搜索](/config/comment-and-search) |
| `src/config/seo.ts` | 默认 OG 图、JSON-LD Logo、站长验证码与 `robots.txt` | [SEO、外链与外部资源](/config/seo-and-resources) |
| `src/config/resources.ts` | 运行时外部 JS/CSS 资源唯一入口 | [SEO、外链与外部资源](/config/seo-and-resources) |
| `src/styles/tokens.css` | 主题色、明暗表面、圆角体系与液态玻璃分层参数 | [设计令牌与视觉定制](/config/theme-and-style) |

::: tip 图标使用约定
配置菜单或卡片图标时，优先使用 `fa7-solid:*` / `fa7-regular:*` / `fa7-brands:*`（Font Awesome 7），品牌图标使用 `simple-icons:*`。构建时会通过 `astro-icon` 按需内联 SVG，零外部图标字体请求。
:::
