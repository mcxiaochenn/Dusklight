---
title: 架构设计与前端规范
description: Dusklight 工程架构、样式与图标约定、Remark/Rehype 管线顺序、性能与路由维护红线。
---

# 架构设计与前端规范

本文档面向参与 Dusklight 主题维护与二次开发的开发者，明确核心架构边界与必须遵守的工程红线。

## 1. 样式与前端组件约定

- **Tailwind CSS 边界**：仅使用 Tailwind CSS 4 的 theme 与 utilities，**禁止引入 Preflight**，禁止用 Tailwind 全站重写现有 Astro CSS；
- **Svelte 5 岛屿边界**：Svelte 仅用于需要客户端状态的局部交互岛（如搜索弹窗、全站评论墙、分享海报等），非关键岛屿优先使用 `client:idle` 或 `client:visible`；
- **运行时外部资源**：`.astro` / `.svelte` / 客户端 TS/JS 中**禁止硬编码运行时第三方 JS/CSS URL**，必须统一通过 `src/config/resources.ts` 引用；
- **图标优先级**：优先使用 `fa7-solid` / `fa7-regular` / `fa7-brands`，品牌图标使用 `simple-icons`，均缺失时才保留本地自定义 SVG；
- **字体策略**：UI、正文与代码块跟随系统默认字体（`system-ui` / `ui-monospace`），不强制加载第三方 WebFont，数学公式保留 KaTeX 字体；
- **统一表面与圆角**：全局版心统一为 `--page-width: 1280px`，圆角采用 `--radius-*`（`10px / 14px / 22px / 28px`），自定义页与浏览列表页外层使用 `.page-surface` 整体毛玻璃遮罩。

## 2. 侧栏与文章页布局架构

首页与文章阅读页共用 `src/components/sidebar/Sidebar.astro`，**禁止**在 `BlogPost.astro` 中单独维护侧栏卡片清单。

- 文章页 `.article-layout` 须保持 `align-items: stretch`，以支撑粘性目录（TOC）在距导航栏 `20px` 处固定并在文末自然滑离；
- 全局前端调试面板（FPS HUD、毛玻璃边界高亮、1280px 版心标尺）统一由 `src/components/common/GlobalScripts.astro` 管理，支持 `ClientRouter` 跨页持久。

## 3. Markdown 渲染管线顺序（`astro.config.mjs`）

Remark 插件执行顺序具有严格依赖关系，调整时务必注意：

1. `remarkLegacyAnzhiyu`：最先运行，避免 `{% folding %}` 等遗留标签被后续插件拆散；
2. `remarkMath`（关闭单 `$`）：在盘古之白前识别 `$$...$$` 公式节点；
3. `remarkPangu`：处理单节点与跨行内节点盘古之白，并还原指令头空格；
4. `remarkContent`：基于补完空格的文本计算摘录、字数与阅读时长；
5. `remarkFixGithubAdmonitions` → `remarkDirective` → `remarkEscapeNumericColons` → `remarkSectionize` → `parseDirectiveNode` → `remarkMermaid`。

## 4. 性能与路由维护红线

- **单一滚动调度器**：全局滚动状态只能由一个 `passive` + `requestAnimationFrame` 调度器更新；位移、进度等视觉变化优先使用 `transform`，禁止在滚动回调中反复读写布局尺寸；
- **玻璃与背景性能**：禁止在常驻全屏背景图层上叠加重型 `filter`、`mix-blend-mode` 或 SVG 噪点；移动端（`≤ 768px`）不加载全屏站点背景图；所有玻璃材质统一复用 `tokens.css` 的 `--glass-*` 令牌；
- **`ClientRouter` 幂等性**：`window` / `document` 监听器只能在模块顶层绑定一次，事件回调中动态查询当前 DOM；页面初始化须幂等，避免连续换页累积监听器或闭包；
- **资源预算守门**：涉及首屏资源时必须通过 `pnpm assets:check`（单张背景图 ≤ `1 MiB`、首页本地样式总量 ≤ `130 KiB`）。

## 5. 文档站维护约定

本 VitePress 文档站位于 `docs/`，通过 `docs/pnpm-workspace.yaml` 与宿主 Astro 仓库隔离：

```bash
# 本地开发文档站
pnpm --dir docs dev

# 构建静态文档产物（输出至 docs/.vitepress/dist）
pnpm --dir docs build
```

新增内部技术规范或审查记录时，统一放入 `docs/dev/`，补齐 `title` / `description` Frontmatter 并在 `docs/.vitepress/config.mts` 与 `docs/dev/index.md` 中登记入口。
