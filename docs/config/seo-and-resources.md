---
title: SEO、外链与外部资源
description: 配置默认 OG 图、JSON-LD 结构化数据、外链 /go/ 二次提醒以及运行时第三方资源统一入口。
---

# SEO、外链与外部资源

## SEO 配置（`src/config/seo.ts`）

`seo.ts` 仅保留 `site.ts` 无法自动派生的字段，避免重复配置：

```ts
export const seoConfig = {
  defaults: {
    image: "/favicon/favicon.png", // 默认 OG 图，须指向 public/ 下真实文件
  },
  jsonLd: {
    organization: {
      logo: "/favicon/favicon.png",
    },
  },
  verification: {
    google: "",
    bing: "",
    baidu: "",
  },
  robots: {
    allow: ["/"],
    disallow: ["/api/", "/admin/"],
    sitemap: `${siteConfig.site}/sitemap-index.xml`,
  },
} as const;
```

全站自动输出：
- `WebSite`、`BlogPosting` 与 `BreadcrumbList` JSON-LD 结构化数据；
- 智能过滤后的 `sitemap-index.xml`（自动排除 `/go`、`/404` 等功能页）；
- 美化版 `/rss.xml`（RSS 2.0）与 `/atom.xml`（Atom 1.0）浏览器可读订阅页。

## 外链二次提醒（`/go/`）

- 开启 `siteConfig.externalRedirect.enabled` 后，文章正文里的外部链接由 `rehype-external-redirect` 自动重写为 `/go/?url=...` 倒计时中转页；
- 动态加载的评论与朋友圈外链同样接入统一提醒；
- 需要在特定位置（如友链卡片、页脚备案链接）直连并传递权重时，在 `<a>` 标签添加 `data-no-redirect` 即可豁免。

## 运行时外部资源唯一入口（`src/config/resources.ts`）

为便于自托管、CDN 切换与离线审计，Dusklight 规定 `.astro` / `.svelte` / 客户端脚本中**不得写死运行时第三方 JS/CSS URL**，必须统一登记在 `src/config/resources.ts`：

```ts
export const resourceConfig = {
  scripts: {
    umami: "https://umami.mcxiaochen.top/script.js",
    mermaid: "/vendor/mermaid.min.js",
    twikoo: "/vendor/twikoo.all.nocss.js",
    friendCircleLite: "/vendor/fclite.min.js",
    pagefind: "/pagefind/pagefind.js",
  },
  styles: {
    friendCircleLite: "/vendor/fclite.min.css",
  },
} as const;
```
