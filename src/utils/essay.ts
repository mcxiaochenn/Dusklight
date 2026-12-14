import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { parseYaml } from "./yaml-parser.ts";

export interface EssayMusic {
  title?: string;
  artist?: string;
  server?: string;
  id?: string;
  url?: string;
}

export interface EssayBilibili {
  bvid: string;
  url: string;
  title?: string;
  cover?: string;
  duration?: string;
}

export interface EssayItem {
  content: string;
  date: string;
  isoDate: string;
  timestamp: number;
  images: string[];
  videos: string[];
  link?: string;
  linkText?: string;
  from?: string;
  address?: string;
  music?: EssayMusic;
  bilibili?: EssayBilibili;
}

export interface EssayData {
  title: string;
  subTitle: string;
  tips: string;
  buttonText: string;
  buttonLink: string;
  limit: number;
  homeEssay: boolean;
  topBackground: string;
  essayList: EssayItem[];
}

const DEFAULT_ESSAY_DATA: EssayData = {
  title: "即刻短文",
  subTitle: "随时随地，分享生活与灵感。",
  tips: "记录当下的碎片想法",
  buttonText: "关于我",
  buttonLink: "/about/",
  limit: 30,
  homeEssay: true,
  topBackground: "",
  essayList: [],
};

function toStringList(value: unknown): string[] {
  if (typeof value === "string") {
    const trimmed = value.trim();
    return trimmed ? [trimmed] : [];
  }
  if (Array.isArray(value)) {
    return value
      .map((item) => (typeof item === "string" ? item.trim() : String(item ?? "").trim()))
      .filter(Boolean);
  }
  return [];
}

function asOptionalString(value: unknown): string | undefined {
  if (typeof value !== "string" && typeof value !== "number") return undefined;
  const trimmed = String(value).trim();
  return trimmed || undefined;
}

function parseDateValue(rawDate: unknown): { raw: string; iso: string; timestamp: number } {
  const raw = asOptionalString(rawDate) ?? "";
  if (!raw) return { raw: "", iso: "", timestamp: 0 };

  // 兼容 YYYY/MM/DD HH:mm:ss 与 YYYY-MM-DD HH:mm:ss（按北京时间 +08:00 解析无时区字符串）
  const normalized = raw.replace(/\//g, "-");
  const hasTimezone = /(?:Z|[+-]\d{2}:?\d{2})$/i.test(normalized);
  const candidate = hasTimezone
    ? normalized
    : normalized.includes(" ")
      ? `${normalized.replace(" ", "T")}+08:00`
      : `${normalized}T00:00:00+08:00`;

  const parsed = Date.parse(candidate);
  if (Number.isNaN(parsed)) {
    return { raw, iso: raw, timestamp: 0 };
  }
  return {
    raw,
    iso: new Date(parsed).toISOString(),
    timestamp: parsed,
  };
}

function parseMusicField(raw: unknown): EssayMusic | undefined {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return undefined;
  const obj = raw as Record<string, unknown>;
  const server = asOptionalString(obj.server);
  const id = asOptionalString(obj.id);
  const title = asOptionalString(obj.title) ?? asOptionalString(obj.name);
  const artist = asOptionalString(obj.artist) ?? asOptionalString(obj.author);
  let url = asOptionalString(obj.url);

  if (!url && server && id) {
    if (server === "netease") {
      url = `https://music.163.com/#/song?id=${encodeURIComponent(id)}`;
    } else if (server === "tencent") {
      url = `https://y.qq.com/n/ryqq/songDetail/${encodeURIComponent(id)}`;
    }
  }

  if (!title && !artist && !url && !id) return undefined;
  return { title, artist, server, id, url };
}

/**
 * 从 BV 号或 B 站视频链接中提取标准 BV 号
 */
export function extractBilibiliBvid(input?: string): string | undefined {
  if (!input) return undefined;
  const trimmed = input.trim();
  const directMatch = trimmed.match(/^(BV[0-9A-Za-z]{10})$/);
  if (directMatch) return directMatch[1];
  const urlMatch = trimmed.match(/(?:bilibili\.com\/video\/|bvid=)(BV[0-9A-Za-z]{10})/i);
  return urlMatch ? urlMatch[1] : undefined;
}

function parseBilibiliField(raw: unknown, fallbackLink?: string, fallbackTitle?: string): EssayBilibili | undefined {
  if (typeof raw === "string") {
    const bvid = extractBilibiliBvid(raw);
    if (!bvid) return undefined;
    return { bvid, url: `https://www.bilibili.com/video/${bvid}` };
  }
  if (raw && typeof raw === "object" && !Array.isArray(raw)) {
    const obj = raw as Record<string, unknown>;
    const rawId = asOptionalString(obj.bvid) ?? asOptionalString(obj.bv) ?? asOptionalString(obj.id) ?? asOptionalString(obj.url);
    const bvid = extractBilibiliBvid(rawId);
    if (!bvid) return undefined;
    return {
      bvid,
      url: asOptionalString(obj.url) ?? `https://www.bilibili.com/video/${bvid}`,
      title: asOptionalString(obj.title),
      cover: asOptionalString(obj.cover) ?? asOptionalString(obj.pic),
      duration: asOptionalString(obj.duration),
    };
  }
  // 兼容将 B 站链接直接写在 link 字段的 AnZhiYu 习惯写法
  const linkBvid = extractBilibiliBvid(fallbackLink);
  if (linkBvid) {
    return {
      bvid: linkBvid,
      url: `https://www.bilibili.com/video/${linkBvid}`,
      title: fallbackTitle,
    };
  }
  return undefined;
}

export function parseEssayYaml(yamlContent: string): EssayData {
  const parsed = parseYaml(yamlContent);
  if (!parsed) return { ...DEFAULT_ESSAY_DATA };

  // 兼容原版 AnZhiYu 单元素数组写法（- title: ... / essay_list: [...]）与顶层对象写法
  const root = (Array.isArray(parsed) ? parsed[0] : parsed) as Record<string, unknown> | undefined;
  if (!root || typeof root !== "object") return { ...DEFAULT_ESSAY_DATA };

  const rawList = Array.isArray(root.essay_list) ? root.essay_list : [];
  const essayList: EssayItem[] = [];

  for (const entry of rawList) {
    if (!entry || typeof entry !== "object" || Array.isArray(entry)) continue;
    const item = entry as Record<string, unknown>;
    const content = typeof item.content === "string" ? item.content.trim() : "";
    const images = toStringList(item.image ?? item.images);
    const rawVideos = toStringList(item.video ?? item.videos);
    const rawLink = asOptionalString(item.link);
    const linkText = asOptionalString(item.linkText) ?? asOptionalString(item.link_text);
    const music = parseMusicField(item.aplayer ?? item.music);

    // 提取 B 站视频（支持 bilibili 字段，也兼容直接写在 link / video 中的 B 站链接）
    let bilibili = parseBilibiliField(item.bilibili ?? item.bili, rawLink, linkText);
    const videos: string[] = [];
    for (const v of rawVideos) {
      if (!bilibili && extractBilibiliBvid(v)) {
        bilibili = parseBilibiliField(v);
      } else {
        videos.push(v);
      }
    }
    const link = bilibili && rawLink && extractBilibiliBvid(rawLink) === bilibili.bvid ? undefined : rawLink;

    // 跳过完全空白的条目
    if (!content && images.length === 0 && videos.length === 0 && !link && !music && !bilibili) continue;

    const { raw, iso, timestamp } = parseDateValue(item.date);
    essayList.push({
      content,
      date: raw,
      isoDate: iso,
      timestamp,
      images,
      videos,
      link,
      linkText,
      from: asOptionalString(item.from),
      address: asOptionalString(item.address),
      music,
      bilibili,
    });
  }

  // 按时间倒序排列（时间相同保持原始顺序）
  essayList.sort((a, b) => b.timestamp - a.timestamp);

  const rawLimit = typeof root.limit === "number" && root.limit > 0 ? Math.floor(root.limit) : DEFAULT_ESSAY_DATA.limit;

  return {
    title: asOptionalString(root.title) ?? DEFAULT_ESSAY_DATA.title,
    subTitle: asOptionalString(root.subTitle) ?? DEFAULT_ESSAY_DATA.subTitle,
    tips: asOptionalString(root.tips) ?? DEFAULT_ESSAY_DATA.tips,
    buttonText: asOptionalString(root.buttonText) ?? asOptionalString(root.button) ?? DEFAULT_ESSAY_DATA.buttonText,
    buttonLink: asOptionalString(root.buttonLink) ?? DEFAULT_ESSAY_DATA.buttonLink,
    limit: rawLimit,
    homeEssay: typeof root.home_essay === "boolean" ? root.home_essay : DEFAULT_ESSAY_DATA.homeEssay,
    topBackground: asOptionalString(root.top_background) ?? "",
    essayList,
  };
}

/**
 * 构建期加载即刻短文数据：
 * 优先读取私有内容仓库 content/blog/essay.yml，不存在则回退到 src/data/essay.yml。
 */
export function loadEssayData(projectRoot = process.cwd()): EssayData {
  const candidates = [
    resolve(projectRoot, "content/blog/essay.yml"),
    resolve(projectRoot, "content/blog/essay.yaml"),
    resolve(projectRoot, "src/data/essay.yml"),
    resolve(projectRoot, "src/data/essay.yaml"),
  ];

  for (const filePath of candidates) {
    if (existsSync(filePath)) {
      const content = readFileSync(filePath, "utf-8");
      return parseEssayYaml(content);
    }
  }

  return { ...DEFAULT_ESSAY_DATA };
}

/**
 * 生成首页轮播条单行预览文案（仿 AnZhiYu：折叠换行并附带媒体标记）
 */
export function getEssayPreviewText(item: EssayItem, maxLength = 72): string {
  const singleLine = item.content
    .replace(/\[([^\]\n]+)\]\((?:https?:\/\/[^\s)]+|\/[^\s)]*)\)/g, "$1")
    .replace(/~~([^~\n]+)~~/g, "$1")
    .replace(/\s+/g, " ")
    .trim();
  const badges: string[] = [];
  if (item.images.length > 0) badges.push("【图片】");
  if (item.bilibili) badges.push("【B站视频】");
  if (item.videos.length > 0) badges.push("【视频】");
  if (item.link) badges.push("【链接】");
  if (item.music) badges.push("【音乐】");

  const suffix = badges.join("");
  if (!singleLine) return suffix || "一条即刻短文";

  const truncated = singleLine.length > maxLength ? `${singleLine.slice(0, maxLength)}…` : singleLine;
  return suffix ? `${truncated} ${suffix}` : truncated;
}

/**
 * 生成引用评论摘要文案
 */
export function getEssayQuoteText(item: EssayItem, maxLength = 80): string {
  const singleLine = item.content
    .replace(/\[([^\]\n]+)\]\((?:https?:\/\/[^\s)]+|\/[^\s)]*)\)/g, "$1")
    .replace(/~~([^~\n]+)~~/g, "$1")
    .replace(/\s+/g, " ")
    .trim();
  if (!singleLine) return "分享了一条动态";
  return singleLine.length > maxLength ? `${singleLine.slice(0, maxLength)}…` : singleLine;
}

/**
 * 格式化短文展示日期（如 2026-12-14 13:00）
 */
export function formatEssayDate(item: EssayItem): string {
  if (!item.timestamp) return item.date;
  const d = new Date(item.timestamp + 8 * 60 * 60 * 1000);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())} ${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}`;
}

/**
 * 提取链接域名用于外链卡片展示
 */
export function formatLinkLabel(url: string, customText?: string): string {
  if (customText) return customText;
  try {
    const parsed = new URL(url);
    return parsed.hostname.replace(/^www\./, "");
  } catch {
    return "相关链接";
  }
}
