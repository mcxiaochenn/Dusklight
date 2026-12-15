---
title: Markdown 扩展语法
description: Dusklight 文章写作支持的所有 Markdown 扩展语法：Admonition 提示块、代码块、数学公式、Mermaid、图片网格与盘古之白。
---

# Markdown 扩展语法

Dusklight 在 `astro.config.mjs` 中构建了完整的 Remark / Rehype 渲染管线，文章 Frontmatter 与正文均支持丰富的排版扩展。

## 文章 Frontmatter 常用字段

```yaml
---
title: 文章标题
date: 2026-04-15
description: 文章摘要，用于卡片展示与 SEO 描述
cover: https://example.com/cover.webp
bannerCover: https://example.com/wide-hero.webp # 可选：首页推荐轮播专用宽幅图
tags: [Astro, 教程]
category: 教程
abbrlink: custom-slug # 可选：固定短链接，生成 /posts/custom-slug/
draft: false
---
```

## Admonition 提示块

支持指令写法与 GitHub Alerts 写法，支持类型：`note`、`info`、`tip`、`important`、`warning`、`caution`：

````markdown
:::tip[小提示]
这是一条带自定义标题的提示块，暗色模式下会自动适配磨砂玻璃基底。
:::

> [!WARNING]
> 同样兼容标准 GitHub Alerts 语法。
````

## 行内剧透遮罩（Spoiler）

使用 `:spoiler[剧透内容]` 可渲染鼠标悬停显影的遮罩文字：

```markdown
结局其实是 :spoiler[主角从头到尾都在梦里]。
```

## Expressive Code 代码块

代码块由 `astro-expressive-code` 渲染，默认开启行号、语言徽章、一键复制与折叠区块，并强制跟随站内浅色 / 深色主题切换语法高亮。

## 数学公式（KaTeX）

为避免正文里的价格（如 `$10`）或 Shell 变量被误渲染为公式，Dusklight **关闭了单 `$` 行内公式**，行内与块级公式统一使用 `$$`：

```markdown
行内公式示例：质能方程 $$E = mc^2$$。

块级公式示例：

$$
\int_0^\infty e^{-x^2}\,dx = \frac{\sqrt{\pi}}{2}
$$
```

## Mermaid 图表与图片网格

- 代码块语言标记为 `mermaid` 时，构建期生成占位容器并由本地 `/vendor/mermaid.min.js` 按需渲染；
- 支持 `::github{repo="mcxiaochenn/Dusklight"}` 渲染 GitHub 仓库卡片，以及 `:::grid` 多图网格排版。

## 盘古之白（`remark-pangu`）

开启 `siteConfig.pangu` 后，构建期自动在中英文、数字之间补齐空格，并支持**跨行内节点边界**（如中文紧邻 `` `inlineCode` ``、`**加粗**`、`[链接](...)`、`~~删除线~~`、`$$公式$$` 与 `{% kbd %}`）：

- 空格仅插入在外层文本或公共父节点，绝不修改 `<code>` / 公式内部文本，也不会落入链接下划线或删除线内部；
- 与中文全角标点、全角括号相邻时自动保持紧凑，不误加空格。
