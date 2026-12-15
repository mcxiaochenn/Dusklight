---
title: 站点与首页配置
description: 详解 src/config/site.ts 中的站点信息、首页双栏 Hero、全站推荐、背景图、盘古之白与功能开关。
---

# 站点与首页配置

`src/config/site.ts` 是 Dusklight 最核心的全局配置文件。

## 基础元数据与域名

```ts
export const siteConfig = {
  title: "辰渊尘の博客",
  subtitle: "辰渊尘 的个人博客",
  description: "站点简介...",
  site: "https://blog.mcxiaochen.top",
  lang: "zh-CN",
  author: "辰渊尘",
  timezone: "Asia/Shanghai",
  siteStartDate: "2025-07-17", // 侧栏「运行天数」起点
  postsPerPage: 8,
} as const;
```

::: warning 域名同步
修改 `site` 时，请同步更新根目录 `astro.config.mjs` 中的 `SITE_URL`，以确保 Sitemap、RSS、Canonical 与防镜像站校验保持一致。
:::

## 首页顶端双栏（`homeTop`）与全站推荐（`featuredSlugs`）

首页顶部采用全宽双栏布局：左栏展示双行大标语、技能墙与三个动态渐变分类入口；右栏展示「全站推荐」轮播图。

```ts
  // 按顺序匹配文章 frontmatter 的 abbrlink 或文件名 slug
  featuredSlugs: ["p6eae1621", "mi-unlock-713", "p801b", "pae3"] as const,

  homeTop: {
    titleLines: ["有志不在年高，", "无志空活百岁。"],
    subtitle: "blog.mcxiaochen.top",
    categories: [
      { name: "教程", href: "/categories/教程/", theme: "blue", icon: "fa7-solid:book-open" },
      { name: "日常", href: "/categories/日常/", theme: "green", icon: "fa7-solid:mug-hot" },
      { name: "福利", href: "/categories/福利/", theme: "orange", icon: "fa7-solid:gift" },
    ],
  },
```

推荐文章可在 Frontmatter 中配置独立的 `bannerCover` 宽幅头图，详见 [首页推荐图规范](/dev/HERO-IMAGES)。

## 盘古之白（`pangu`）

Dusklight 在构建期通过 `remark-pangu` 自动在中英文、数字与行内代码 / 加粗 / 链接等跨节点边界补齐空格：

```ts
  // "off" 关闭 | "global" 全部 markdown（默认） | "posts" 仅文章
  pangu: "global" as "off" | "global" | "posts",
```

## 背景图与性能预算

```ts
  backgroundImages: {
    light: "/images/bg/xiowo-bg-light.webp",
    dark: "/images/bg/xiowo-bg-dark.webp",
  },
```

- 路径相对于 `public/` 目录，推荐使用 WebP 格式；
- 单张背景图体积须 **≤ 1 MiB**（由 `pnpm assets:check` 自动守门）；
- 移动端（`≤ 768px`）会自动跳过加载站点全屏背景图以保障滚动流畅度。

## 外链中转、统计与功能开关

| 配置项 | 作用 |
| --- | --- |
| `externalRedirect` | 控制全站外链是否跳转 `/go/` 二次提醒页及倒计时秒数 |
| `antiMirror.enabled` | 开启后在非官方域名打开时自动跳转提示，防止恶意镜像 |
| `analytics` | Umami 站点 `websiteId` 与统计 API 地址 |
| `anime.vmid` | B 站 UID，供 `scripts/update-anime.mjs` 构建期自动拉取追番列表 |
| `fcliteApiUrl` / `flinkStatusUrl` | 友链朋友圈与友链状态检测 API 地址 |
| `features` | 总控开关：`comments`、`search`、`analytics`、`rss` |
