<div align="center">

# Dusklight

一款基于 Astro 7 的现代个人博客主题。

以高饱和分层液态玻璃质感、苹果几何大圆角、轻快阅读体验与渐进增强为核心，在纯静态输出中组合 Svelte 5 交互岛、即刻短文、全文搜索、Twikoo 评论与丰富的 Markdown 能力。

[在线演示](https://blog.mcxiaochen.top/) · [v2.0 发布说明](https://github.com/mcxiaochenn/Dusklight/releases/latest) · [快速开始](#快速开始) · [问题反馈](https://github.com/mcxiaochenn/Dusklight/issues)

[![Release](https://img.shields.io/github/v/release/mcxiaochenn/Dusklight?style=flat-square&color=14b8a6)](https://github.com/mcxiaochenn/Dusklight/releases/latest)
[![Deploy](https://img.shields.io/github/actions/workflow/status/mcxiaochenn/Dusklight/deploy.yml?branch=main&style=flat-square&label=deploy)](https://github.com/mcxiaochenn/Dusklight/actions/workflows/deploy.yml)
[![Astro](https://img.shields.io/badge/Astro-7.5-BC52EE?style=flat-square&logo=astro&logoColor=white)](https://astro.build/)
[![License](https://img.shields.io/github/license/mcxiaochenn/Dusklight?style=flat-square&color=14b8a6)](LICENSE)

</div>

## 预览

<table>
  <tr>
    <th width="72%">桌面端</th>
    <th width="28%">移动端</th>
  </tr>
  <tr>
    <td valign="top"><img src="assets/preview-desktop.png" alt="Dusklight v2.0 桌面端首页预览" width="100%"></td>
    <td valign="top"><img src="assets/preview-mobile.png" alt="Dusklight v2.0 移动端首页预览" width="100%"></td>
  </tr>
</table>

## 亮点

- **分层液态玻璃与大 R 角**：采用高饱和度分层磨砂玻璃体系（`saturate(180%)` + `8px/16px/20px` 景深模糊、深色 `#1e1e1e99` 炭灰表面与 `#42444a` 细边框），全站统一 `1280px` 版心与苹果美学几何大圆角（`10px / 14px / 22px / 28px`）。
- **首页与阅读页架构**：首页顶部集成即刻短文轮播条（`#bbTimeList`）与全宽双栏 `#home-top`（左栏标语、`-30deg` 斜向技能墙、上下大字「随便逛逛」悬停卡与动态伸展渐变分类卡；右栏全站推荐轮播）；全站复用统一右侧栏（公告、粘性目录、无聊湾、春节倒计时与站点统计、最新评论），分页独立排布并与末篇文章卡片底边平齐。
- **即刻短文（`/essay/`）**：仿照 AnZhiYu 主题打造，内置零依赖 YAML 解析器（优先读取私有内容仓库 `content/blog/essay.yml`，自动回退内置示例），支持三列卡片流、行内 `~~删除线~~`、图片灯箱联动与 Twikoo 一键引用评论。
- **仿 AnZhiYu 右键菜单与调试彩蛋**：页面内右键呼出液态毛玻璃快捷菜单（顶部 4 键导航 + 文本/链接/图片上下文操作 + 昼夜切换，输入框与 `Ctrl + 右键` 自动放行原生菜单）；`/about/` 连点 5 下头像可唤醒跨页持久 **FPS 帧率 HUD** 与毛玻璃/版心调试面板；按 `F12` 弹出友好版权协议提醒并在控制台输出 `DUSKLIGHT` 字符画。
- **轻快字体与精致排版**：界面、正文与代码均跟随用户设备系统默认字体，省去 WebFont CDN 加载开销并避免安卓端字体与字重冲突；Markdown 正文内置删除线默认灰显、GFM 任务列表、暗色优化的 Admonition 提示块、`<details>` 折叠块、脚注、KaTeX、Mermaid、图片网格与 Expressive Code。
- **外链安全与全站 SEO**：静态外链与动态评论/朋友圈外链统一接入 `/go/` 二次提醒，并为页脚与友链卡片提供 `data-no-redirect` 白名单以兼顾权重传递；内置 Sitemap 智能过滤、`WebSite` / `BlogPosting` / `BreadcrumbList` 结构化数据与美化版 RSS 2.0 / Atom 1.0 浏览器订阅页。
- **全文搜索与站点服务**：Pagefind Extended 中文静态搜索（`Ctrl/Cmd + K`）、Twikoo 2.0.18 评论、Umami 访问统计、基于双仓库最新 Commit 的阶梯「最后活动」统计、友链状态检测、朋友圈与 B 站追番定时自动刷新。

## 技术栈

| 分类 | 方案 |
| --- | --- |
| 框架 | Astro 7.5、TypeScript、Svelte 5 |
| 样式 | 原生 CSS Token、Tailwind CSS 4 Utilities |
| 内容 | Astro Content Collections、Markdown、MDX、YAML（即刻短文） |
| 搜索 | Pagefind Extended |
| 图标 | Font Awesome 7、Simple Icons、Iconify |
| 字体 | 用户设备系统默认字体（`system-ui` / `ui-monospace`）、KaTeX 数学字体 |
| 评论 | Twikoo 2.0.18 |
| 部署 | GitHub Actions（支持双仓库联动与定时追番）、GitHub Pages / EdgeOne Pages |

## 快速开始

### 环境要求

- Node.js 22.12.0 或更高版本
- pnpm 9

### 本地运行

```bash
git clone https://github.com/mcxiaochenn/Dusklight.git
cd Dusklight
pnpm install
pnpm dev
```

打开 `http://localhost:4321/` 即可使用仓库内置的演示内容预览站点。

### 构建

```bash
pnpm build
pnpm preview
```

生产构建会依次同步内容、更新追番数据、生成 Astro 静态站点和 Pagefind 中文索引，执行链接审计与首屏资源检查，最终产物位于 `dist/`。

## 配置

站点配置集中在 `src/config/`：

| 文件 | 用途 |
| --- | --- |
| `site.ts` | 站点信息、URL、全站推荐 `featuredSlugs`、首页顶端标语与分类卡、外链跳转与功能开关 |
| `profile.ts` | 个人资料、头像、社交链接、地图配置与 About 内容 |
| `announcement.ts` | 侧边栏公告文案、键盘提示、访客欢迎框坐标与诗句 |
| `nav.ts` | 顶部导航与下拉菜单 |
| `comment.ts` | Twikoo 评论与最近评论配置 |
| `seo.ts` | SEO 默认信息、OG 图与搜索引擎验证 |
| `resources.ts` | 运行时第三方 JS / CSS 资源唯一入口 |
| `theme.ts` | 主题参考说明（真实设计令牌统一收敛至 `src/styles/tokens.css`） |

主要视觉变量位于 `src/styles/tokens.css`。修改强调色、表面层级、间距、字号和圆角 Token，即可统一调整全站视觉。

首页推荐文章的宽幅图片尺寸、构图与压缩要求见 [首页推荐图规范](docs/dev/HERO-IMAGES.md)。

## 使用独立内容仓库

Dusklight 支持将文章、独立页与即刻短文保存在独立私有仓库中，使主题代码与个人内容分离。复制环境变量模板并填写内容仓库配置：

```bash
cp .env.example .env
```

```dotenv
ENABLE_CONTENT_SYNC=true
CONTENT_REPO_URL=https://github.com/your-name/your-content-repository.git
CONTENT_BRANCH=main
```

未启用同步时，开发与构建流程会继续使用 `src/content/` 与 `src/data/essay.yml` 中的演示内容。私有仓库可在 CI 中通过具备只读权限的凭据访问，请勿将 Token 提交到版本库。

## 部署与自动化

仓库已提供 GitHub Actions 工作流（`.github/workflows/deploy.yml`）：

- 推送到 `main` 分支，或通过私有内容仓库的 `.github/content-repo-trigger.yml`（`repository_dispatch: content-updated`）自动触发构建并发布至 `gh-pages` 分支；
- 每天北京时间凌晨 `04:00` 定时自动构建刷新 Bilibili 追番列表，不产生新 Commit，不影响侧栏「最后活动」统计；
- 使用私有内容仓库时，在主仓库 Secrets 中配置 `CONTENT_REPO_URL`，并在内容仓库 Secrets 中配置 `FRAMEWORK_REPO_TOKEN`；如需获取更全 B 站追番进度，可选配置 `BILI_SESSDATA`。

## 项目结构

```text
src/
├── components/     # Astro 组件（含右键菜单、即刻轮播条、侧栏等）与 Svelte 交互岛
├── config/         # 站点、公告、导航、资源、评论与个人配置
├── content/        # 内置演示内容
├── data/           # 即刻短文默认数据、友链、设备、技能、赞助等结构化数据
├── layouts/        # 基础页面与文章布局
├── pages/          # 页面（含 /essay/、/go/ 等）、动态路由与静态 JSON Endpoint
├── plugins/        # Markdown / MDX 渲染插件
├── styles/         # Token、玻璃材质、排版、动效与全局样式
└── utils/          # YAML 解析、文章时间/活动统计、外链、加密与评论路径工具
```

## 常用页面

| 路径 | 内容 |
| --- | --- |
| `/` | 首页即刻轮播条、`#home-top` 双栏、文章流与侧边栏 |
| `/posts/<slug>/` | 文章独立英雄头卡、正文、目录、分享、许可与评论 |
| `/essay/` | 仿 AnZhiYu 即刻短文页（YAML 存储 + Twikoo 一键引用评论） |
| `/categories/`、`/tags/` | 分类与标签索引（外层 `.page-surface` 遮罩） |
| `/archive/` | 文章归档 |
| `/about/` | 关于页面（动态技能墙、地图/信息栏、统计板、连点 5 下头像调试面板） |
| `/link/` | 友链（直链白名单）、状态检测与朋友圈摘要 |
| `/anime/` | 追番页面（Bilibili 每日定时自动刷新） |
| `/devices/`、`/skills/` | 设备清单与技术栈 |
| `/timeline/` | 项目开发时间线 |
| `/rss.xml`、`/atom.xml` | 液态玻璃美化版 RSS 2.0 与 Atom 1.0 订阅 |

## 致谢与许可

第三方资源的来源、版本和许可信息见 [NOTICE.md](NOTICE.md)。

Dusklight 使用 [MIT License](LICENSE) 开源。使用本项目时，请同时遵守内容、图片及所接入第三方服务各自的许可与使用条款。
