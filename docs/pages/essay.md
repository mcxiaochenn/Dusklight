---
title: 即刻短文（Essay）
description: 配置与编写 Dusklight 即刻短文（/essay/），支持 YAML 数据源、图片灯箱、B 站卡片与 Twikoo 一键引用评论。
---

# 即刻短文（Essay）

`/essay/` 页面仿照 AnZhiYu 主题的即刻短文风格打造，同时在首页顶部提供单行轮播条（`#bbTimeList`）快速展示最新动态。

## 数据源优先级

即刻短文内置零依赖 YAML 解析器，构建期按以下优先级读取数据：

1. 私有内容仓库：`content/blog/essay.yml`
2. 主题内置示例：`src/data/essay.yml`

## `essay.yml` 编写格式

```yaml
- class_name: 即刻短文
  essay_list:
    - content: 给博客加上了仿 AnZhiYu 风格的即刻短文页面，以后日常碎碎念和折腾记录都放在这里。
      date: 2026-04-12 20:30:00
      address: 浙江 · 嘉兴
      from: 辰渊尘
      image:
        - https://example.com/demo.webp
      link: https://blog.mcxiaochen.top/
```

## 支持的增强能力

- **行内 Markdown**：支持行内 `~~删除线~~` 与标准超链接 `[文本](https://...)`；
- **图片灯箱联动**：配置 `image` 数组即可自动渲染缩略图网格，点击呼出灯箱大图查看；
- **B 站视频卡片**：配置 B 站视频链接时自动渲染仿 AnZhiYu 风格美观视频卡片；
- **一键引用评论**：每条短文右下角支持点击引用图标，自动将短文正文填入下方 Twikoo 评论框的 `>` 引用块中发起讨论。
