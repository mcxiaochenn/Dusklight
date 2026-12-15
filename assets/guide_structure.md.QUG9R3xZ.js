import{at as e,it as t,n,vt as r}from"./chunks/framework.DG7cchuX.js";var i=JSON.parse(`{"title":"目录结构与数据流","description":"了解 Dusklight 项目的核心目录组织、配置入口、数据来源以及构建期全链路流程。","frontmatter":{"title":"目录结构与数据流","description":"了解 Dusklight 项目的核心目录组织、配置入口、数据来源以及构建期全链路流程。"},"headers":[],"relativePath":"guide/structure.md","filePath":"guide/structure.md","lastUpdated":1797312897000}`),a={name:`guide/structure.md`};function o(n,i,a,o,s,c){return r(),t(`div`,null,[...i[0]||=[e(`<h1 id="目录结构与数据流" tabindex="-1">目录结构与数据流 <a class="header-anchor" href="#目录结构与数据流" aria-label="Permalink to “目录结构与数据流”">​</a></h1><p>在深入配置与二次开发之前，先通过目录结构了解 Dusklight 各模块的职责边界。</p><h2 id="项目目录总览" tabindex="-1">项目目录总览 <a class="header-anchor" href="#项目目录总览" aria-label="Permalink to “项目目录总览”">​</a></h2><div class="language-text" dir="ltr"><button title="Copy code" data-copied="Copied" class="copy"></button><span class="lang">text</span><pre class="shiki shiki-themes github-light github-dark" style="--shiki-light:#24292e;--shiki-dark:#e1e4e8;--shiki-light-bg:#fff;--shiki-dark-bg:#24292e;" tabindex="0" dir="ltr"><code><span class="line"><span>Dusklight/</span></span>
<span class="line"><span>├── astro.config.mjs            # Astro 集成、Expressive Code、Remark/Rehype 管线与 Vite 配置</span></span>
<span class="line"><span>├── package.json                # 依赖清单与开发/构建/测试/审计脚本</span></span>
<span class="line"><span>├── AGENTS.md                   # 工程架构、样式与文档站维护约束</span></span>
<span class="line"><span>├── public/                     # 静态直出资源（背景图、favicon、/vendor 本地化脚本与样式）</span></span>
<span class="line"><span>├── scripts/                    # 自动化脚本（内容同步、追番更新、死链审计、资源检查、单元测试）</span></span>
<span class="line"><span>├── content/                    # [可选] 外部私有内容仓库同步落盘目录（不提交至主题仓库）</span></span>
<span class="line"><span>├── docs/                       # 独立 VitePress 文档站（含 docs/dev/ 内部开发文档）</span></span>
<span class="line"><span>└── src/</span></span>
<span class="line"><span>    ├── config/                 # 站点全部业务配置（site / nav / profile / comment / seo / resources）</span></span>
<span class="line"><span>    ├── content/                # 内置演示文章（posts/）与独立页正文（spec/）</span></span>
<span class="line"><span>    ├── data/                   # 结构化页面数据（friends / devices / skills / essay / bilibili-data）</span></span>
<span class="line"><span>    ├── layouts/                # 页面基础布局（BaseLayout.astro / BlogPost.astro）</span></span>
<span class="line"><span>    ├── pages/                  # Astro 文件路由（首页、文章页、特色页面、RSS/Atom、JSON API）</span></span>
<span class="line"><span>    ├── plugins/                # 自定义 Remark / Rehype 与 Expressive Code 插件</span></span>
<span class="line"><span>    ├── styles/                 # 设计令牌（tokens.css）、排版（typography.css）与分层样式</span></span>
<span class="line"><span>    ├── utils/                  # 通用工具（abbrlink、评论清洗、短文 YAML 解析、时间格式化）</span></span>
<span class="line"><span>    └── components/</span></span>
<span class="line"><span>        ├── blog/               # 文章卡片、目录 TOC、评论墙、分享海报等</span></span>
<span class="line"><span>        ├── common/             # 顶栏导航、页脚、右键菜单、主题切换、全局脚本与调试面板</span></span>
<span class="line"><span>        ├── home/               # 首页即刻短文条、双栏 Hero 推荐轮播</span></span>
<span class="line"><span>        ├── search/             # Pagefind 搜索弹窗（Svelte 5）</span></span>
<span class="line"><span>        └── sidebar/            # 统一右侧栏（名片、公告、无聊湾、站点统计与春节倒计时、最新评论）</span></span></code></pre></div><h2 id="构建期数据流" tabindex="-1">构建期数据流 <a class="header-anchor" href="#构建期数据流" aria-label="Permalink to “构建期数据流”">​</a></h2><div class="language-text" dir="ltr"><button title="Copy code" data-copied="Copied" class="copy"></button><span class="lang">text</span><pre class="shiki shiki-themes github-light github-dark" style="--shiki-light:#24292e;--shiki-dark:#e1e4e8;--shiki-light-bg:#fff;--shiki-dark-bg:#24292e;" tabindex="0" dir="ltr"><code><span class="line"><span>[私有内容仓库 / 内置演示内容]</span></span>
<span class="line"><span>        │  scripts/sync-content.js</span></span>
<span class="line"><span>        ▼</span></span>
<span class="line"><span>[Astro Content Collections + src/data/*]</span></span>
<span class="line"><span>        │  Remark 管线（legacy-anzhiyu → math → pangu → content → directive → mermaid）</span></span>
<span class="line"><span>        │  Rehype 管线（katex → external-redirect → slug → components → autolink）</span></span>
<span class="line"><span>        ▼</span></span>
<span class="line"><span>[静态 HTML/CSS/JS 输出至 dist/]</span></span>
<span class="line"><span>        │  Pagefind Extended 中文分词索引</span></span>
<span class="line"><span>        │  scripts/audit-dist.mjs（死链审计）</span></span>
<span class="line"><span>        │  scripts/check-assets.mjs（首屏体积守门）</span></span>
<span class="line"><span>        │  scripts/obfuscate-anti-mirror.js（防镜像保护）</span></span>
<span class="line"><span>        ▼</span></span>
<span class="line"><span>[最终可部署静态产物 dist/]</span></span></code></pre></div>`,6)]])}var s=n(a,[[`render`,o]]);export{i as __pageData,s as default};