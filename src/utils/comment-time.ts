const relativeFormatter = new Intl.RelativeTimeFormat("zh-CN", { numeric: "auto" });

/** 评论时间：近期用相对时间，超过 30 天显示短日期。 */
export function formatRelativeTime(value: string | number): string {
  const date = new Date(value);
  if (Number.isNaN(date.valueOf())) return "";

  const seconds = Math.round((date.valueOf() - Date.now()) / 1000);
  if (Math.abs(seconds) < 60) return relativeFormatter.format(seconds, "second");

  const minutes = Math.round(seconds / 60);
  if (Math.abs(minutes) < 60) return relativeFormatter.format(minutes, "minute");

  const hours = Math.round(minutes / 60);
  if (Math.abs(hours) < 24) return relativeFormatter.format(hours, "hour");

  const days = Math.round(hours / 24);
  if (Math.abs(days) < 30) return relativeFormatter.format(days, "day");

  return date.toLocaleDateString("zh-CN", { year: "numeric", month: "short", day: "numeric" });
}

export function toDateTime(value: string | number): string | undefined {
  const date = new Date(value);
  return Number.isNaN(date.valueOf()) ? undefined : date.toISOString();
}

export function formatAbsoluteTime(value: string | number): string {
  const date = new Date(value);
  if (Number.isNaN(date.valueOf())) return "";
  return date.toLocaleString("zh-CN", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}