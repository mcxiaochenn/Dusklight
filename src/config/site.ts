/**
 * 站点基础配置
 */
export const siteConfig = {
  // 站点信息
  title: "辰渊尘の博客",
  subtitle: "辰渊尘 的个人博客",
  description: "辰渊尘的个人博客，分享安卓搞机、Linux 运维、前端开发折腾记录、数码体验与日常生活思考。",
  site: "https://blog.mcxiaochen.top",
  lang: "zh-CN",
  author: "辰渊尘",

  // 时区
  timezone: "Asia/Shanghai",

  // 项目仓库地址
  repoUrl: "https://github.com/mcxiaochenn/Dusklight",

  // 外链中转页：所有合法 HTTP(S) 地址统一倒计时后跳转。
  externalRedirect: {
    enabled: true,
    countdownSeconds: 5,
  },

  postLicense: {
    name: "CC BY-NC-SA 4.0",
    url: "https://creativecommons.org/licenses/by-nc-sa/4.0/deed.zh-hans",
  },

  // 私有内容仓库没有可公开的 Commit URL，因此默认不生成 Hash 外链。
  contentRepoPublicUrl: "",

  // 建站日期 — 侧栏「运行天数」的起点
  siteStartDate: "2025-07-17",

  // pangu 盘古之白（CJK 与西文间自动补空格，构建期渲染管线处理）
  // "off" 关闭 | "global" 全部 markdown（默认） | "posts" 仅文章
  pangu: "global" as "off" | "global" | "posts",

  // 追番页 — scripts/update-anime.mjs 构建期从 Bilibili 拉取（vmid = B 站 UID）
  anime: {
    vmid: "123757127",
  },

  // 背景图（相对 public/ 的路径）
  backgroundImages: {
    light: "/images/bg/xiowo-bg-light.webp",
    dark: "/images/bg/xiowo-bg-dark.webp",
  },

  // ICP 备案
  icp: [
    { label: "萌ICP备20257721号", url: "https://icp.gov.moe/?keyword=20257721" },
    { label: "浙ICP备2026011009号", url: "https://beian.miit.gov.cn/" },
  ],

  // Friend-Circle-Lite API
  fcliteApiUrl: "https://fc.mcxiaochen.top/",

  // check-flink 友链可达性检测结果
  flinkStatusUrl: "https://check-flink.mcxiaochen.top/result.json",

  // Umami 访问统计
  analytics: {
    websiteId: "9b066975-f44d-4b3c-bd7a-7077c58e2bdd",
    apiUrl: "https://rainyun-apiumami.mcxiaochen.top/",
  },

  // 分页
  postsPerPage: 8,

  // 首页全站推荐固定置顶文章（按顺序匹配 abbrlink 或 post.id）
  featuredSlugs: ["p6eae1621", "mi-unlock-713", "p801b", "pae3"] as const,

  // 首页顶端左栏（Mo 的记事簿 #home_top 风格）
  homeTop: {
    titleLines: ["有志不在年高，", "无志空活百岁。"],
    subtitle: "blog.mcxiaochen.top",
    categories: [
      { name: "教程", href: "/categories/教程/", theme: "blue", icon: "fa7-solid:book-open" },
      { name: "日常", href: "/categories/日常/", theme: "green", icon: "fa7-solid:mug-hot" },
      { name: "福利", href: "/categories/福利/", theme: "orange", icon: "fa7-solid:gift" },
    ],
  },

  // 防镜像站 — 检测到非官方域名时重定向到提醒页
  antiMirror: {
    enabled: true,
  },

  // 功能开关
  features: {
    comments: true,
    search: true,
    analytics: true,
    rss: true,
  },
} as const;
