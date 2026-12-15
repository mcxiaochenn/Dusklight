---
title: 友情链接与朋友圈
description: 配置友情链接数据结构（src/data/friends.ts）、分组约定、可达性检测与 Friend-Circle-Lite 朋友圈。
---

# 友情链接与朋友圈

## 友情链接（`/link/`）

友链数据统一维护在 `src/data/friends.ts` 中，包含「本站友链信息（`siteInfo`）」与「友链列表（`friendsData`）」两部分。

### 数据结构示例

```ts
export interface FriendItem {
  title: string;   // 站点名称
  imgurl: string;  // 头像 URL
  desc: string;    // 一句话简介
  siteurl: string; // 站点地址
  rss?: string;    // 可选 RSS 订阅地址（供朋友圈抓取）
  tags: string[];  // 标签数组，tags[0] 决定页面分组
}

export const friendsData: FriendItem[] = [
  {
    title: "安知鱼",
    imgurl: "https://example.com/avatar.jpg",
    desc: "生活明朗，万物可爱",
    siteurl: "https://blog.anheyu.com",
    tags: ["技术", "个人"],
  },
];
```

### 分组维护约定

`friendsData` 中每条友链的 **`tags[0]`** 决定它在友链页的所属分组：

| `tags[0]` | 归类原则 |
| --- | --- |
| `技术` | 内容以开发、编程、运维、工具或项目分享为主 |
| `生活` | 内容以日常、随笔、摄影或生活记录为主 |

::: tip 新增友链前建议
新增友链前请先只读浏览对方公开首页与近期文章标题、分类或标签，依据近期主要内容确定 `tags[0]`，不要仅凭站名或简介猜测。若需排除个别站点不参与友链检测或朋友圈抓取，可将其域名加入 `serviceExcludedHostnames`。
:::

### 状态检测与自动 JSON 导出

- 在 `src/config/site.ts` 中配置 `flinkStatusUrl` 后，前端会在浏览器空闲时拉取可达性检测 JSON 并渲染在线状态角标；
- 友链卡片默认添加 `data-no-redirect`，点击直连对方站点以正常传递权重；
- 站点构建时会自动生成 `/friend.json` 与 `/flink_count.json`，供外部朋友圈爬虫与友链检测服务直接订阅。

## 友链朋友圈（`/Friend-Circle-Lite/`）

朋友圈页面用于聚合所有友链站点的最新文章：

1. 在 `src/config/site.ts` 中将 `fcliteApiUrl` 指向你的 Friend-Circle-Lite API 地址；
2. 对应的脚本与样式通过 `src/config/resources.ts` 中的 `scripts.friendCircleLite` 与 `styles.friendCircleLite` 托管加载。
