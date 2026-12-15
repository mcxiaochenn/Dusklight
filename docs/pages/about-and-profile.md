---
title: 关于、设备、技能与追番
description: 配置关于页（/about/）、设备展示页（src/data/devices.ts）、技能页（src/data/skills.ts）以及 B 站追番页（/anime/）。
---

# 关于、设备、技能与追番

## 关于本站（`/about/`）

`/about/` 采用多卡片组合布局，由两部分数据驱动：

- **结构化个人卡片**：维护在 `src/config/profile.ts`（头像、标签、性格/座右铭、技能栈、坐标地图、生涯卡片、赞赏信息等）；
- **补充正文内容**：优先读取私有内容仓库 `content/blog/spec/about.md`，未配置时回退至 `src/content/spec/about.md`。

::: tip 隐藏调试彩蛋
在 `/about/` 页面连续点击头像 **5 次**，可唤醒全站跨页持久的前端调试面板（实时 FPS HUD、毛玻璃边界高亮与 `1280px` 版心标尺）。
:::

## 我的设备（`/devices/`）

设备数据维护在 `src/data/devices.ts`，按品牌或自定义分类分组展示（同时保留 `/equipment/` 兼容路径）：

```ts
export interface Device {
  name: string;        // 设备名称
  image: string;       // 设备图片（支持远程 URL 或 public/ 下路径）
  specs: string;       // 规格参数简述
  description: string; // 使用体验简介
  link: string;        // 官网或详情链接
}

export const devicesData: DeviceCategory = {
  Xiaomi: [
    {
      name: "Xiaomi 17 Pro",
      image: "https://example.com/phone.png",
      specs: "White / 16G + 512G",
      description: "旗舰主力机。",
      link: "https://www.mi.com/",
    },
  ],
};
```

## 我的追番（`/anime/`）

追番页数据在构建期自动拉取，零客户端跨域请求：

1. 在 `src/config/site.ts` 中填写你的 B 站 UID：
   ```ts
   anime: {
     vmid: "123757127",
   }
   ```
2. 执行 `pnpm update-anime`（或 `pnpm build`）会自动拉取追番列表并写入 `src/data/bilibili-data.json`；
3. 配合 GitHub Actions 定时任务即可每日自动刷新追番进度。

## 技能栈（`/skills/`）

维护在 `src/data/skills.ts`，独立展示技术栈与工具链图标矩阵，与首页左栏的斜向技能墙视觉呼应。
