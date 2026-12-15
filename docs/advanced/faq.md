---
title: 常见问题与调试彩蛋
description: 解答 Dusklight 使用、构建缓存、样式调试与内置彩蛋相关的常见问题。
---

# 常见问题与调试彩蛋

## 修改 Remark 插件后，文章渲染没有变化？

Astro Content Layer 会将 Markdown 的渲染结果缓存在 `.astro/data-store.json`。如果只修改了插件代码而未改动 `.md` 源文件，构建时可能复用旧缓存。

执行以下命令强制清缓存重建即可：

```bash
pnpm astro build --force
```

## 本地 `pnpm dev` 打开页面看不到搜索结果？

Pagefind 中文索引是在 `pnpm build` 时生成的。运行 `pnpm build && pnpm preview` 即可完整体验站内搜索。

## `pnpm assets:check` 报错怎么办？

Dusklight 对首屏资源体积设有硬性预算守门：

- 单张背景图 ≤ `1 MiB`
- 首页本地样式总量 ≤ `130 KiB`

若新增了较大的背景图，请使用 `pnpm assets:optimize` 或手动压缩为 WebP 后重试。

## 内置实用彩蛋

1. **前端性能与布局调试面板**：在 `/about/` 页面连续点击博主头像 **5 次**，即可开启跨页持久的实时 **FPS 帧率 HUD**、毛玻璃边界高亮与 `1280px` 版心标尺；
2. **仿 AnZhiYu 右键菜单**：在页面任意空白、文字、链接或图片上右键可呼出液态毛玻璃菜单；在输入框内或按住 `Ctrl + 右键` 自动放行浏览器原生菜单；
3. **控制台彩蛋**：按下 `F12` 会弹出友好版权协议提示并在控制台输出 `DUSKLIGHT` ASCII 字符画。
