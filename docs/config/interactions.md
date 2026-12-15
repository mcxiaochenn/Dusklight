---
title: 右键菜单、防镜像与互动
description: 了解 Dusklight 的仿 AnZhiYu 液态毛玻璃右键菜单、防镜像站重定向、F12 版权提醒与前端性能调试面板。
---

# 右键菜单、防镜像与互动

Dusklight 内置了多项面向日常浏览与站点防护的客户端交互增强，均采用单一模块级事件委托并兼容 Astro `ClientRouter` 跨页持久化。

## 1. 仿 AnZhiYu 液态毛玻璃右键菜单

组件位置：`src/components/common/ContextMenu.astro`

- **顶部 4 键快捷栏**：后退、前进、刷新、回到顶部；
- **智能上下文感知**：
  - 选中文本时：显示「复制选中文本」「站内搜索选中词」；
  - 右键链接时：显示「新标签页打开」「复制链接地址」；
  - 右键图片时：显示「复制图片地址」「新标签页查看原图」；
  - 通用操作：昼夜主题切换、随机逛逛等；
- **原生菜单放行**：在 `<input>`、`<textarea>`、`contenteditable` 输入区域内，或按住 **`Ctrl + 右键`** 时，自动放行浏览器原生右键菜单，绝不干扰正常编辑与调试。

## 2. 防镜像站保护（`antiMirror`）

在 `src/config/site.ts` 中控制开关：

```ts
export const siteConfig = {
  // 检测到非官方域名访问时，自动弹出提醒并重定向回官方主站
  antiMirror: {
    enabled: true,
  },
} as const;
```

构建后置脚本 `scripts/obfuscate-anti-mirror.js` 会对检测逻辑做轻量混淆，防止恶意镜像站直接通过简单字符串替换绕过。

::: warning 切换新域名或测试域名时
如需将构建产物部署到临时预览域名，请先将 `siteConfig.site` 改为对应域名，或临时将 `antiMirror.enabled` 设为 `false`，否则打开测试站会跳转回原主站。
:::

## 3. F12 版权提醒与控制台彩蛋

统一由 `src/components/common/GlobalScripts.astro` 管理：

- 访客按下 `F12` 开发者工具快捷键时，在页面弹出友好的版权协议提醒（不阻塞或劫持 DevTools 打开）；
- 同时在浏览器控制台输出 `DUSKLIGHT` ASCII 艺术字与仓库信息。

## 4. 隐藏前端调试面板（FPS HUD + 标尺）

在 `/about/` 页面**连续点击博主头像 5 次**，即可唤出全站跨页持久的前端调试面板：

| 开关 | 功能 |
| --- | --- |
| 实时 FPS HUD | 在右上角显示当前页面帧率与单帧耗时（ms） |
| 毛玻璃边界高亮 | 标出全站所有 `.glass-panel` 玻璃表面范围，便于排查层叠与性能 |
| `1280px` 版心标尺 | 显示 `--page-width: 1280px` 居中参考线，核对页面对齐精度 |
