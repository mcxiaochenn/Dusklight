---
title: 导航、公告与个人资料
description: 配置顶部二级菜单（nav.ts）、侧边栏公告与访客欢迎框（announcement.ts）以及个人名片（profile.ts）。
---

# 导航、公告与个人资料

## 顶部导航（`src/config/nav.ts`）

顶部导航支持一级直链与二级下拉菜单，每个菜单项均支持 Iconify 图标与外部链接标记：

```ts
export const navConfig = {
  main: [
    { label: "首页", href: "/" },
    {
      label: "文库",
      href: "/archive/",
      children: [
        { label: "全部文章", href: "/archive/", icon: "fa7-solid:box-archive" },
        { label: "分类列表", href: "/categories/", icon: "fa7-solid:folder" },
        { label: "标签列表", href: "/tags/", icon: "fa7-solid:tag" },
      ],
    },
    {
      label: "外链",
      href: "#",
      children: [
        { label: "开往", href: "https://www.travellings.cn/go.html", external: true, icon: "fa7-solid:train" },
      ],
    },
  ],
} as const;
```

## 侧边栏公告（`src/config/announcement.ts`）

侧栏公告支持多行提示文本、快捷键 `<kbd>` 渲染，以及基于站长坐标计算的「访客欢迎框」：

```ts
export const announcementConfig = {
  enabled: true,
  title: "公告",
  lines: [
    { text: "😉 你好哇，欢迎来到我的博客" },
    { text: "❓ 如有问题欢迎评论区交流！" },
    { text: "😫 页面异常？尝试", kbd: ["Ctrl", "F5"] },
  ],
  welcome: {
    enabled: true,
    authorName: "小尘",
    lat: 30.7461,
    lng: 120.7555,
    poem: "东风渐绿西湖柳，雁已还人未南归",
  },
  link: null, // 可设为 { text: "查看详情", url: "/posts/xxx/" }
} as const;
```

## 侧边栏复用规则

首页与文章阅读页共用 `src/components/sidebar/Sidebar.astro`，卡片顺序统一为：

1. `ProfileCard`（个人名片）
2. `Announcement`（公告与访客欢迎框）
3. `[文章页插槽：粘性目录 TOC]`（距顶部导航 `20px` 粘性跟随）
4. `BoringBay`
5. `SiteStats`（内含春节倒计时与时间进度条 `Calendar.astro`）
6. `RecentComments`（最新评论，含跳转 `/comments-wall/` 入口）

## 个人资料（`src/config/profile.ts`）

`profile.ts` 同时驱动侧栏 `ProfileCard` 与 `/about/` 个人介绍页，包含头像、昵称、签名、社交链接、城市坐标、技能标签及个人卡片模块。修改后两处页面自动同步。
