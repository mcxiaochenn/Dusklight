/**
 * 文章时间格式化与排序工具
 *
 * Astro / YAML 解析 frontmatter 中无时区的 `date: YYYY-MM-DD HH:mm:ss`
 * 时按 UTC 构造 Date 对象，因此按 UTC 读回即作者书写的面值时间。
 */

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

/** 统一输出 `yyyy年mm月dd日 hh:mm`（精确到分） */
export function formatPostDate(date: Date): string {
  return `${date.getUTCFullYear()}年${pad2(date.getUTCMonth() + 1)}月${pad2(date.getUTCDate())}日 ${pad2(date.getUTCHours())}:${pad2(date.getUTCMinutes())}`;
}

/** 按首次发布时间精确到秒降序比较 */
export function comparePostsByPublishedDesc(
  a: { data: { date: Date } },
  b: { data: { date: Date } },
): number {
  return b.data.date.valueOf() - a.data.date.valueOf();
}
