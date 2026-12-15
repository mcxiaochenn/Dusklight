---
title: 设计令牌与视觉定制
description: 通过 src/styles/tokens.css 统一调整 Dusklight 的强调色、液态玻璃景深、大圆角与版心宽度。
---

# 设计令牌与视觉定制

Dusklight 的全部视觉变量统一收敛在 `src/styles/tokens.css`（`src/config/theme.ts` 仅作说明索引），通过修改 CSS Custom Properties 即可安全、全局地定制主题外观。

## 核心版心与圆角体系

| 令牌 | 默认值 | 说明 |
| --- | --- | --- |
| `--page-width` | `1280px` | 全站统一最大版心宽度 |
| `--radius-sm` | `10px` | 行内代码、标签、小型按钮 |
| `--radius-md` | `14px` | 输入框、提示块、二级卡片 |
| `--radius-lg` | `22px` | 正文卡片、代码块、评论卡片 |
| `--radius-xl` | `28px` | 外层 `.page-surface`、大型容器 |

::: tip 几何大圆角规范
Dusklight 采用苹果美学几何大 R 角体系，不使用兼容性受限的 `corner-shape: squircle`。自定义页面与浏览列表页外层统一使用 `.page-surface` 整体毛玻璃遮罩，防止全屏背景图影响文字可读性。
:::

## 分层液态玻璃体系

全站磨砂玻璃材质统一复用 `--glass-*` 令牌与 `.glass-panel` 景深层级，禁止在组件内私自硬编码脱离令牌的 `backdrop-filter` 参数：

| 景深层级 | 模糊度与饱和度 | 适用场景 |
| --- | --- | --- |
| 基础层 | `saturate(180%) blur(8px)` | 导航栏、文章主体、内容卡片、侧边栏卡片 |
| 中景层 | `blur(16px)` | 导航下拉菜单、Expressive Code 代码框 |
| 顶层遮罩 | `blur(20px)` | 搜索弹窗、右键菜单、分享海报弹窗 |

## 明暗主题与代码高亮联动

- 站内提供「浅色 / 深色 / 跟随系统」三档切换，通过 `html.light` 与 `html.dark` 控制；
- Expressive Code 代码块已关闭默认 `useDarkModeMediaQuery`，强制跟随站内 `.dark` / `.light` 切换 `github-dark` / `github-light` 语法主题，避免“系统深色 + 站点浅色”时出现文字不可读问题。
