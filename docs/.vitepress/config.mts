import { defineConfig, type HeadConfig } from 'vitepress'

const SITE_URL = 'https://docs.dusklight.mcxiaochen.top'
const SITE_NAME = 'Dusklight 官方文档'
const SITE_DESC = 'Dusklight — 基于 Astro 7 的现代液态玻璃风格个人博客主题官方文档'
const OG_IMAGE = `${SITE_URL}/logo.png`

export default defineConfig({
  lang: 'zh-CN',
  title: 'Dusklight',
  description: SITE_DESC,
  cleanUrls: true,
  lastUpdated: true,

  sitemap: {
    hostname: SITE_URL,
  },

  head: [
    ['link', { rel: 'icon', href: '/favicon.ico' }],
    ['link', { rel: 'icon', type: 'image/png', href: '/logo.png' }],
    ['meta', { name: 'theme-color', content: '#14b8a6' }],
    ['meta', { name: 'author', content: '辰渊尘 (ChenDusk)' }],
    ['meta', { name: 'keywords', content: 'Dusklight, Astro, Astro 博客主题, Svelte 5, 液态玻璃, 个人博客, VitePress, Twikoo, Pagefind' }],
    ['meta', { name: 'robots', content: 'index, follow' }],
    ['meta', { property: 'og:site_name', content: SITE_NAME }],
    ['meta', { property: 'og:locale', content: 'zh_CN' }],
    ['meta', { property: 'og:image', content: OG_IMAGE }],
    ['meta', { name: 'twitter:card', content: 'summary' }],
    ['meta', { name: 'twitter:image', content: OG_IMAGE }],
    [
      'script',
      { type: 'application/ld+json' },
      JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        name: SITE_NAME,
        url: `${SITE_URL}/`,
        description: SITE_DESC,
        inLanguage: 'zh-CN',
        author: {
          '@type': 'Person',
          name: '辰渊尘 (ChenDusk)',
          url: 'https://github.com/mcxiaochenn',
        },
      }),
    ],
  ],

  transformHead({ pageData, siteData }) {
    const cleanPath = pageData.relativePath
      .replace(/(^|\/)index\.md$/, '$1')
      .replace(/\.md$/, '')
    const canonicalUrl = `${SITE_URL}/${cleanPath}`
    const isHome = pageData.frontmatter.layout === 'home'
    const pageTitle = isHome
      ? SITE_NAME
      : pageData.title
        ? `${pageData.title} | ${siteData.title}`
        : SITE_NAME
    const pageDesc = pageData.description || siteData.description || SITE_DESC

    const head: HeadConfig[] = [
      ['link', { rel: 'canonical', href: canonicalUrl }],
      ['meta', { property: 'og:type', content: isHome ? 'website' : 'article' }],
      ['meta', { property: 'og:url', content: canonicalUrl }],
      ['meta', { property: 'og:title', content: pageTitle }],
      ['meta', { property: 'og:description', content: pageDesc }],
      ['meta', { name: 'twitter:title', content: pageTitle }],
      ['meta', { name: 'twitter:description', content: pageDesc }],
    ]
    return head
  },

  themeConfig: {
    logo: '/logo.png',
    siteTitle: 'Dusklight Docs',

    nav: [
      { text: '快速开始', link: '/guide/', activeMatch: '^/guide/' },
      { text: '主题页面', link: '/pages/', activeMatch: '^/pages/' },
      { text: '主题配置', link: '/config/', activeMatch: '^/config/' },
      { text: '标签与写作', link: '/advanced/markdown', activeMatch: '^/advanced/' },
      { text: '开发文档', link: '/dev/', activeMatch: '^/dev/' },
      {
        text: '相关链接',
        items: [
          { text: '在线演示站点', link: 'https://blog.mcxiaochen.top/' },
          { text: '更新日志', link: '/advanced/changelog' },
          { text: 'GitHub 仓库', link: 'https://github.com/mcxiaochenn/Dusklight' },
          { text: '问题反馈', link: 'https://github.com/mcxiaochenn/Dusklight/issues' },
        ],
      },
    ],

    sidebar: {
      '/guide/': [
        {
          text: '快速开始',
          items: [
            { text: '主题简介', link: '/guide/' },
            { text: '安装与启动', link: '/guide/quick-start' },
            { text: '目录结构与数据流', link: '/guide/structure' },
            { text: '独立内容仓库', link: '/guide/content-repo' },
            { text: '部署与自动化', link: '/guide/deploy' },
          ],
        },
      ],
      '/pages/': [
        {
          text: '主题页面',
          items: [
            { text: '页面清单与 Front-matter', link: '/pages/' },
            { text: '即刻短文（Essay）', link: '/pages/essay' },
            { text: '友情链接与朋友圈', link: '/pages/friends-and-circle' },
            { text: '关于、设备、技能与追番', link: '/pages/about-and-profile' },
            { text: '留言板与全站评论墙', link: '/pages/comments-wall' },
          ],
        },
      ],
      '/config/': [
        {
          text: '基础配置',
          items: [
            { text: '配置体系总览', link: '/config/' },
            { text: '站点与首页双栏配置', link: '/config/site' },
            { text: '导航、公告与个人资料', link: '/config/nav-and-sidebar' },
            { text: '设计令牌与液态玻璃', link: '/config/theme-and-style' },
          ],
        },
        {
          text: '进阶配置',
          items: [
            { text: '评论系统与站内搜索', link: '/config/comment-and-search' },
            { text: 'SEO、外链与外部资源', link: '/config/seo-and-resources' },
            { text: '右键菜单、防镜像与互动', link: '/config/interactions' },
          ],
        },
      ],
      '/advanced/': [
        {
          text: '标签外挂与写作',
          items: [
            { text: 'Markdown 扩展语法', link: '/advanced/markdown' },
            { text: 'Anzhiyu 遗留标签兼容', link: '/advanced/legacy-anzhiyu' },
            { text: '文章加密与解密', link: '/advanced/encryption' },
          ],
        },
        {
          text: '问答与版本',
          items: [
            { text: '常见问题（FAQ）', link: '/advanced/faq' },
            { text: '更新日志（Changelog）', link: '/advanced/changelog' },
          ],
        },
      ],
      '/dev/': [
        {
          text: '核心架构与规范',
          items: [
            { text: '开发文档总览', link: '/dev/' },
            { text: '架构设计与前端规范', link: '/dev/architecture' },
            { text: '首页推荐图规范', link: '/dev/HERO-IMAGES' },
          ],
        },
        {
          text: '历史审查与迁移归档',
          collapsed: false,
          items: [
            { text: '评论墙与遗留标签审查计划', link: '/dev/COMMENT-WALL-REVIEW' },
            { text: '导航响应式修复与验收', link: '/dev/NAVIGATION-REGRESSION' },
            { text: '文章浏览页面规范', link: '/dev/PAGE-POLISH' },
            { text: '类型提示清理与回归', link: '/dev/TYPE-CHECK-CLEANUP' },
            { text: '评论迁移备忘', link: '/dev/COMMENT-MIGRATION' },
            { text: '评论头像解析补丁', link: '/dev/COMMENT-AVATAR-PATCH' },
            { text: '评论邮件模板说明', link: '/dev/COMMENT-EMAIL-TEMPLATES' },
            { text: '评论控件样式规范', link: '/dev/COMMENT-UI' },
          ],
        },
      ],
    },

    search: {
      provider: 'local',
      options: {
        translations: {
          button: {
            buttonText: '搜索文档',
            buttonAriaLabel: '搜索文档',
          },
          modal: {
            noResultsText: '无法找到相关结果',
            resetButtonTitle: '清除查询条件',
            footer: {
              selectText: '选择',
              navigateText: '切换',
              closeText: '关闭',
            },
          },
        },
      },
    },

    outline: {
      level: [2, 3],
      label: '页面导航',
    },

    docFooter: {
      prev: '上一页',
      next: '下一页',
    },

    lastUpdated: {
      text: '最后更新于',
      formatOptions: {
        dateStyle: 'short',
        timeStyle: 'short',
      },
    },

    editLink: {
      pattern: 'https://github.com/mcxiaochenn/Dusklight/edit/main/docs/:path',
      text: '在 GitHub 上编辑此页',
    },

    returnToTopLabel: '回到顶部',
    sidebarMenuLabel: '菜单',
    darkModeSwitchLabel: '主题切换',
    lightModeSwitchTitle: '切换到浅色模式',
    darkModeSwitchTitle: '切换到深色模式',
    langMenuLabel: '多语言',
    skipToContentLabel: '跳转到正文',

    socialLinks: [
      { icon: 'github', link: 'https://github.com/mcxiaochenn/Dusklight' },
    ],
  },
})
