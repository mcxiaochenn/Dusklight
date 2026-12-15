---
title: 页面清单与 Front-matter
description: Dusklight 开箱即用的所有内置页面清单，以及文章 Front-matter 完整字段参考。
---

# 页面清单与 Front-matter

Dusklight 开箱提供完整的个人博客功能页面体系，所有独立页面均包裹在 `.page-surface` 统一磨砂玻璃表面内，保持全站视觉一致性。

## 内置页面一览

| 页面名称 | 路由 | 数据来源 / 配置文件 | 说明 |
| --- | --- | --- | --- |
| 首页 | `/` | `blog` 集合 + `site.ts` | 即刻短文条、双栏 Hero 推荐、文章列表与右侧栏 |
| 归档 / 分类 / 标签 | `/archive/`、`/categories/`、`/tags/` | `blog` 集合 | 自动聚合文章时间线、分类与标签索引 |
| 即刻短文 | `/essay/` | `content/blog/essay.yml` / `src/data/essay.yml` | 三列短文流，支持图片灯箱、B 站卡片与一键引用评论 |
| 友情链接 | `/link/` | `src/data/friends.ts` | 分组友链卡片、可达性状态角标与友链申请区 |
| 友链朋友圈 | `/Friend-Circle-Lite/` | `siteConfig.fcliteApiUrl` | 聚合友链最新文章动态 |
| 全站评论墙 | `/comments-wall/` | Twikoo API | 响应式横向分列瀑布流全站评论汇总 |
| 留言板 | `/envelope/` | Twikoo | 信封风格留言板页面 |
| 关于本站 | `/about/` | `src/config/profile.ts` + `spec/about.md` | AnZhiYu 风格个人介绍页（含连点头像调试彩蛋） |
| 我的追番 | `/anime/` | `src/data/bilibili-data.json` | 构建期自动拉取 B 站追番列表 |
| 我的设备 | `/devices/` | `src/data/devices.ts` | 硬件与数码装备展示页（兼容 `/equipment/`） |
| 技能栈 | `/skills/` | `src/data/skills.ts` | 技术栈与工具链图标矩阵 |
| 更新日志 | `/timeline/` | 时间线数据 | 站点迭代与里程碑记录 |
| 外链中转 | `/go/` | Query `url` 参数 | 外链倒计时安全二次提醒页 |
| 订阅源 | `/rss.xml`、`/atom.xml` | `blog` 集合 | 带 XSL 样式美化的 RSS 2.0 / Atom 1.0 订阅 |

## 文章 Front-matter 字段参考

每篇博客文章（`.md` / `.mdx`）开头均通过 YAML Front-matter 声明元数据：

```yaml
---
title: 为使用 anzhiyu 主题的博客加上十年之约进度条
date: 2025-08-18
updated: 2025-08-20
description: 为使用 anzhiyu 主题的博客添加十年之约进度条功能
cover: https://example.com/cover.webp
bannerCover: https://example.com/wide-banner.webp
tags: [教程, 博客, 实战]
category: 教程
abbrlink: p7b47
draft: false
---
```

| 字段 | 必填 | 类型 | 说明 |
| --- | --- | --- | --- |
| `title` | 是 | `string` | 文章标题 |
| `date` | 是 | `Date` | 发布日期（用于时间排序与归档） |
| `updated` | 否 | `Date` | 最后更新日期 |
| `description` | 否 | `string` | 文章摘要（缺省时由 `remark-content` 自动提取正文首段） |
| `cover` | 否 | `string` | 列表卡片封面图 URL |
| `bannerCover` | 否 | `string` | 首页「全站推荐」轮播专用宽幅图，详见 [首页推荐图规范](/dev/HERO-IMAGES) |
| `category` | 否 | `string` | 文章分类名称 |
| `tags` | 否 | `string[]` | 文章标签数组 |
| `abbrlink` | 否 | `string` | 固定短链接标识，生成 `/posts/<abbrlink>/` 永久路径 |
| `draft` | 否 | `boolean` | 为 `true` 时在生产构建中跳过发布 |
