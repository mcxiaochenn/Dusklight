---
title: 评论系统与站内搜索
description: 配置 Twikoo 2.0.18 评论服务、侧栏最新评论、全站评论墙以及 Pagefind Extended 中文全文搜索。
---

# 评论系统与站内搜索

## Twikoo 评论配置（`src/config/comment.ts`）

Dusklight 使用 **Twikoo 2.0.18** 作为评论后端，运行时脚本由 `src/config/resources.ts` 托管在本地 `/vendor/twikoo.all.nocss.js`，评论样式通过 `src/styles/twikoo.css` 深度适配液态玻璃风格。

```ts
export const commentConfig = {
  enabled: true,

  twikoo: {
    // 可通过环境变量 PUBLIC_TWIKOO_ENV_ID 覆盖，便于预览环境隔离
    envId: import.meta.env.PUBLIC_TWIKOO_ENV_ID || "https://twikoo.mcxiaochen.top/",
    region: "",
  },

  defaultAvatar: "/images/avatar-fallback.svg",

  // 全站评论墙入口（侧栏「最新评论」标题右侧箭头）
  allComments: {
    enabled: true,
    path: "/comments-wall/",
  },

  // 侧栏最新评论条数与是否包含回复
  recentComments: {
    enabled: true,
    limit: 5,
    includeReply: true,
  },
} as const;
```

### 评论路径兼容（`src/config/comment-paths.json`）

如果站点经历过从 Hexo 迁移或路由调整，可在 `src/config/comment-paths.json` 中声明历史路径映射，全站评论墙会自动纳入这些历史页面的评论。

## Pagefind 中文全文搜索

站内搜索基于 **Pagefind Extended** 实现，完全静态运行、无需任何第三方搜索后端：

- **快捷键**：桌面端支持 `Ctrl + K` / `Cmd + K` 随时唤起；
- **构建生成**：执行 `pnpm build` 时自动运行 `pagefind --site dist --force-language zh-cn` 生成中文分词索引；
- **排除噪声内容**：可在任意元素上添加 `data-pagefind-ignore` 属性，防止导航、目录锚点、评论墙等非正文区域干扰搜索结果。

::: tip 本地 `pnpm dev` 中搜索不可用？
Pagefind 索引在 `pnpm build` 阶段生成于 `dist/pagefind/`。若需在本地完整测试搜索交互，请先执行 `pnpm build` 后通过 `pnpm preview` 访问。
:::
