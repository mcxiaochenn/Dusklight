---
title: Anzhiyu 遗留标签兼容
description: 从 Hexo / AnZhiYu 主题迁移存量文章时，Dusklight 内置支持的 7 类遗留标签插件语法。
---

# Anzhiyu 遗留标签兼容

如果你是从 **Hexo + AnZhiYu / Butterfly** 主题迁移到 Dusklight，无需手动重写旧文章中的 Nunjucks 标签插件。

`src/plugins/remark-legacy-anzhiyu.mjs` 会在 Remark 管线最前端（`remark-pangu` 与 `remark-directive` 之前）自动识别并转换为原生样式组件，配套样式位于 `src/styles/legacy-content.css`。

## 支持的块级标签

### 1. 折叠面板（`folding`）

```markdown
{% folding 标题文本 %}
折叠内容支持标准 Markdown、图片与代码块。
{% endfolding %}
```

### 2. 选项卡（`tabs`）

```markdown
{% tabs demo %}
<!-- tab 选项一 -->
第一页内容
<!-- endtab -->

<!-- tab 选项二 -->
第二页内容
<!-- endtab -->
{% endtabs %}
```

### 3. 时间线（`timeline`）

```markdown
{% timeline 2026 %}
<!-- timeline 2026-04-01 -->
发布新版本
<!-- endtimeline -->
{% endtimeline %}
```

### 4. 提示框（`note`）

```markdown
{% note info flat %}
支持单行与跨段提示框内容。
{% endnote %}
```

## 支持的行内标签

| 标签 | 渲染效果 |
| --- | --- |
| `{% kbd Ctrl %}` | 键盘按键 `<kbd>` 样式 |
| `{% psw 隐藏文本 %}` | 行内剧透遮罩 |
| `{% btn url,文本,图标 %}` | 按钮链接（若指向已下线历史路径会自动降级为禁用态，避免死链） |

::: info 未闭合标签容错
如文章中存在语法不完整或未闭合的遗留标签，插件会保留原文并在构建日志中输出警告，不会导致整站构建中断。
:::
