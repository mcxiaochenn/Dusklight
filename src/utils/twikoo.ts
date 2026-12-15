/**
 * Twikoo 公开 API 的最小封装。
 * 只覆盖站点用到的两个事件：GET_RECENT_COMMENTS 与 COMMENT_GET。
 */

export interface TwikooRecentComment {
  id: string;
  url?: string;
  nick: string;
  avatar?: string;
  mailMd5?: string;
  link?: string;
  comment: string;
  commentText?: string;
  created: number;
}

export interface TwikooComment extends TwikooRecentComment {
  pid?: string;
  rid?: string;
  ruser?: string;
  replies?: TwikooComment[];
}

export interface TwikooPageResult {
  data: TwikooComment[];
  more: boolean;
  count: number;
}

interface TwikooEnvelope<T> {
  code?: number;
  message?: string;
  data?: T;
  more?: boolean;
  count?: number;
}

export interface RecentCommentsOptions {
  envId: string;
  pageSize?: number;
  includeReply?: boolean;
  signal?: AbortSignal;
}

export interface PageCommentsOptions {
  envId: string;
  url: string;
  before?: number;
  signal?: AbortSignal;
}

export interface AllPageCommentsOptions {
  envId: string;
  url: string;
  signal?: AbortSignal;
  maxPages?: number;
}

function clampPageSize(value: number | undefined, fallback: number): number {
  const size = Number(value);
  if (!Number.isFinite(size) || size <= 0) return fallback;
  return Math.min(Math.floor(size), 100);
}

async function request<T>(envId: string, body: Record<string, unknown>, signal?: AbortSignal): Promise<TwikooEnvelope<T>> {
  const response = await fetch(envId, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    signal,
  });
  if (!response.ok) throw new Error(`Twikoo HTTP ${response.status}`);

  const payload = (await response.json()) as TwikooEnvelope<T>;
  if (typeof payload?.code === "number" && payload.code !== 0) {
    throw new Error(payload.message || `Twikoo ${payload.code}`);
  }
  return payload;
}

export async function fetchRecentComments({
  envId,
  pageSize = 20,
  includeReply = true,
  signal,
}: RecentCommentsOptions): Promise<TwikooRecentComment[]> {
  const payload = await request<TwikooRecentComment[]>(
    envId,
    {
      event: "GET_RECENT_COMMENTS",
      includeReply,
      pageSize: clampPageSize(pageSize, 20),
    },
    signal,
  );
  if (!Array.isArray(payload?.data)) throw new Error("Twikoo 返回了无效的最新评论数据");
  return payload.data;
}

export async function fetchPageComments({
  envId,
  url,
  before,
  signal,
}: PageCommentsOptions): Promise<TwikooPageResult> {
  const payload = await request<TwikooComment[]>(
    envId,
    {
      event: "COMMENT_GET",
      url,
      sort: "newest",
      ...(before === undefined ? {} : { before }),
    },
    signal,
  );
  if (!Array.isArray(payload?.data)) throw new Error("Twikoo 返回了无效的评论列表");
  return {
    data: payload.data,
    more: payload.more === true,
    count: Number(payload.count) || 0,
  };
}

/** COMMENT_GET 的回复没有 url 字段，展开时统一补上所属页面路径。 */
export function flattenComments(comments: TwikooComment[], pageUrl: string): TwikooComment[] {
  const output: TwikooComment[] = [];
  for (const comment of comments || []) {
    output.push({ ...comment, url: comment.url || pageUrl });
    if (Array.isArray(comment.replies) && comment.replies.length) {
      output.push(...flattenComments(comment.replies, pageUrl));
    }
  }
  return output;
}

/**
 * 逐页拉取某个页面下的全部评论（含回复）。
 * COMMENT_GET 的 pageSize 由服务端 COMMENT_PAGE_SIZE 决定，客户端用 before 游标翻页。
 */
export async function fetchAllPageComments({
  envId,
  url,
  signal,
  maxPages = 60,
}: AllPageCommentsOptions): Promise<TwikooComment[]> {
  const output: TwikooComment[] = [];
  let before: number | undefined;

  for (let page = 0; page < maxPages; page += 1) {
    const result = await fetchPageComments({ envId, url, before, signal });
    const flat = flattenComments(result.data, url);
    output.push(...flat);

    if (!result.more || !result.data.length) break;
    const oldest = result.data[result.data.length - 1]?.created;
    if (!Number.isFinite(oldest)) break;
    before = oldest;
  }

  return output;
}