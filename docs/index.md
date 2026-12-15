---
layout: home
title: Dusklight 官方文档
titleTemplate: 一个基于 Astro 7 的现代液态玻璃风格个人博客主题

hero:
  name: Dusklight
  text: 现代液态玻璃风格博客主题
  tagline: 基于 Astro 7 与 Svelte 5 构建，融合高饱和分层磨砂玻璃、苹果大圆角、即刻短文、Pagefind 搜索、Twikoo 评论与全站评论墙。
  image:
    src: /logo.png
    alt: Dusklight Logo
  actions:
    - theme: brand
      text: 快速开始 →
      link: /guide/quick-start
    - theme: alt
      text: 主题页面
      link: /pages/
    - theme: alt
      text: 主题配置
      link: /config/
    - theme: alt
      text: 在线演示
      link: https://blog.mcxiaochen.top/

features:
  - icon: 🪟
    title: 分层液态玻璃与大 R 角
    details: 统一收敛于 src/styles/tokens.css 的高饱和磨砂玻璃分层体系（8px / 16px / 20px 景深模糊）、1280px 版心与苹果几何大圆角。
  - icon: ⚡
    title: Astro 7 静态优先 + Svelte 5 交互岛
    details: 纯静态 HTML 输出，仅搜索、评论墙、海报等客户端交互使用按需水合的 Svelte 5 岛屿，兼顾首屏性能与流畅体验。
  - icon: ✍️
    title: 丰富 Markdown 与 Anzhiyu 兼容
    details: 内置盘古之白跨节点自动补空格、Admonition 提示块、Expressive Code、KaTeX、Mermaid、图片网格与 Hexo/Anzhiyu 遗留标签兼容。
  - icon: 💬
    title: Twikoo 评论与全站评论墙
    details: 深度集成 Twikoo 2.0.18，支持侧栏最新评论、独立留言板与响应式横向分列瀑布流全站评论墙（/comments-wall/）。
  - icon: 🗞️
    title: 即刻短文、友链与追番生态
    details: 内置零依赖 YAML 即刻短文（支持 B 站卡片、图片灯箱、一键引用评论）、友链可达性检测、朋友圈与 B 站追番自动同步。
  - icon: 🔒
    title: 独立私有内容仓库与安全外链
    details: 支持主题代码与个人文章仓库分离同步、文章前端加密、全站外链 /go/ 二次提醒以及自动构建审计与首屏资源预算守门。
---
