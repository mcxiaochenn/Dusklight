<script lang="ts">
  import { onMount } from "svelte";
  import { commentPageKey } from "../../utils/comment-path";
  import { fallbackCommentAvatar } from "../../utils/comment-avatar";
  import { sanitizeCommentHtml } from "../../utils/comment-html";
  import { formatAbsoluteTime, formatRelativeTime, toDateTime } from "../../utils/comment-time";
  import {
    fetchAllPageComments,
    fetchRecentComments,
    type TwikooComment,
    type TwikooRecentComment,
  } from "../../utils/twikoo";

  interface CommentPage {
    path: string;
    title: string;
  }

  interface WallComment {
    id: string;
    url: string;
    nick: string;
    avatar?: string;
    html: string;
    created: number;
    pid?: string;
    ruser?: string;
    isReply: boolean;
    pageTitle: string;
    href?: string;
    source: "recent" | "full";
  }

  let {
    envId,
    siteUrl,
    pages,
    initialBatch = 24,
  }: {
    envId: string;
    siteUrl: string;
    pages: CommentPage[];
    initialBatch?: number;
  } = $props();

  const CACHE_VERSION = 1;
  const CACHE_TTL = 10 * 60 * 1000;
  const cacheKey = `dusklight:comment-wall:v${CACHE_VERSION}:${envId}`;

  let comments = $state<WallComment[]>([]);
  let status = $state<"loading" | "ready" | "empty" | "error">("loading");
  let visibleCount = $state(initialBatch);
  let colCount = $state(3);
  let loadingAll = $state(false);
  let allLoaded = $state(false);
  let crawlDone = $state(0);
  let crawlTotal = $state(0);
  let crawlFailures = $state<string[]>([]);
  let notice = $state("");
  let controller: AbortController | undefined;
  let crawlController: AbortController | undefined;

  let visible = $derived(comments.slice(0, visibleCount));
  let columns = $derived.by(() => {
    const count = Math.max(1, colCount);
    const cols: WallComment[][] = Array.from({ length: count }, () => []);
    for (let i = 0; i < visible.length; i += 1) {
      cols[i % count].push(visible[i]);
    }
    return cols;
  });
  let skeletonColumns = $derived.by(() => {
    const count = Math.max(1, colCount);
    const variants = ["short", "tall", "mid", "mid", "short", "tall"];
    const cols: string[][] = Array.from({ length: count }, () => []);
    for (let i = 0; i < variants.length; i += 1) {
      cols[i % count].push(variants[i]);
    }
    return cols;
  });
  let remaining = $derived(Math.max(comments.length - visibleCount, 0));
  let progress = $derived(crawlTotal > 0 ? Math.min(100, Math.round((crawlDone / crawlTotal) * 100)) : 0);
  let totalLabel = $derived(
    allLoaded
      ? `共 ${comments.length} 条评论`
      : comments.length >= 100
        ? "最近 100 条评论"
        : `最近 ${comments.length} 条评论`,
  );

  const pageTitles = new Map(pages.map((page) => [page.path, page.title]));

  function pathOf(url: string): string {
    try {
      return new URL(url, siteUrl).pathname;
    } catch {
      return url;
    }
  }

  function buildHref(url: string, id: string): string | undefined {
    if (!url) return undefined;
    try {
      const target = new URL(url, siteUrl);
      const canonical = new URL(siteUrl);
      if (target.origin !== canonical.origin && target.origin !== window.location.origin) return undefined;
      return `${commentPageKey(target.pathname)}#${encodeURIComponent(id)}`;
    } catch {
      return undefined;
    }
  }

  function titleFor(url: string): string {
    const path = pathOf(url);
    const known = pageTitles.get(path);
    if (known) return known;
    const readable = path.replace(/^\/+|\/+$/g, "");
    return readable ? readable : "首页";
  }

  function normalize(
    comment: TwikooRecentComment | TwikooComment,
    isReply: boolean,
    source: "recent" | "full",
  ): WallComment {
    const url = comment.url || "";
    const raw = comment.comment || comment.commentText || "";
    const full = comment as TwikooComment;
    return {
      id: comment.id,
      url,
      nick: comment.nick?.trim() || "匿名访客",
      avatar: comment.avatar,
      html: raw ? sanitizeCommentHtml(raw) : "[空评论]",
      created: Number(comment.created) || 0,
      pid: full.pid,
      ruser: full.ruser,
      isReply,
      pageTitle: titleFor(url),
      href: buildHref(url, comment.id),
      source,
    };
  }

  function merge(base: WallComment[], incoming: WallComment[]): WallComment[] {
    const map = new Map<string, WallComment>();
    for (const comment of base) map.set(comment.id, comment);
    for (const comment of incoming) {
      const existing = map.get(comment.id);
      if (!existing) {
        map.set(comment.id, comment);
        continue;
      }
      const preferred = existing.source === "full" ? existing : comment.source === "full" ? comment : existing;
      const other = preferred === existing ? comment : existing;
      map.set(comment.id, {
        ...other,
        ...preferred,
        isReply: preferred.source === "full" ? preferred.isReply : existing.isReply || comment.isReply,
        ruser: preferred.ruser || other.ruser,
        pid: preferred.pid || other.pid,
      });
    }
    return [...map.values()].sort((a, b) => b.created - a.created);
  }

  function readCache(): WallComment[] | null {
    try {
      const raw = sessionStorage.getItem(cacheKey);
      if (!raw) return null;
      const parsed = JSON.parse(raw) as { version?: number; ts?: number; comments?: WallComment[] };
      if (parsed.version !== CACHE_VERSION || !parsed.ts || Date.now() - parsed.ts > CACHE_TTL) return null;
      if (!Array.isArray(parsed.comments)) return null;
      return parsed.comments.map((comment) => ({ ...comment, source: "full" as const }));
    } catch {
      return null;
    }
  }

  function writeCache(items: WallComment[]): void {
    try {
      sessionStorage.setItem(cacheKey, JSON.stringify({ version: CACHE_VERSION, ts: Date.now(), comments: items }));
    } catch {
      // sessionStorage 满或禁用时静默降级，页面本身仍然可用。
    }
  }

  async function loadInitial(): Promise<void> {
    controller?.abort();
    controller = new AbortController();
    status = "loading";

    try {
      const [withReplies, topLevel] = await Promise.all([
        fetchRecentComments({ envId, pageSize: 100, includeReply: true, signal: controller.signal }),
        fetchRecentComments({ envId, pageSize: 100, includeReply: false, signal: controller.signal }).catch(() => null),
      ]);
      const topIds = new Set((topLevel || []).map((comment) => comment.id));
      const recent = withReplies.map((comment) =>
        normalize(comment, topLevel ? !topIds.has(comment.id) : false, "recent"),
      );
      const cached = readCache();
      comments = merge(cached || [], recent);
      allLoaded = Boolean(cached);
      status = comments.length ? "ready" : "empty";
    } catch (error) {
      if ((error as Error).name === "AbortError") return;
      console.error("[CommentWall] 加载失败：", error);
      const cached = readCache();
      if (cached?.length) {
        comments = cached;
        allLoaded = true;
        status = "ready";
        notice = "评论服务暂时不可用，当前展示最近一次缓存。";
      } else {
        comments = [];
        status = "error";
      }
    }
  }

  async function loadAll(): Promise<void> {
    if (loadingAll) return;
    loadingAll = true;
    allLoaded = false;
    crawlFailures = [];
    notice = "";
    crawlController = new AbortController();

    const knownPages = new Map<string, string>();
    for (const page of pages) {
      if (!page.path || page.path === "/comments/" || page.path === "/comments-wall/") continue;
      knownPages.set(page.path, page.title);
    }
    for (const comment of comments) {
      const path = pathOf(comment.url);
      if (!path || path === "/comments/" || path === "/comments-wall/" || path === "/" || knownPages.has(path)) continue;
      knownPages.set(path, titleFor(comment.url));
    }

    const queue = [...knownPages.keys()];
    crawlTotal = queue.length;
    crawlDone = 0;
    const collected: WallComment[] = [];
    const failures: string[] = [];

    const worker = async () => {
      while (queue.length) {
        if (crawlController?.signal.aborted) return;
        const path = queue.shift();
        if (!path) return;
        try {
          const records = await fetchAllPageComments({
            envId,
            url: path,
            signal: crawlController?.signal,
          });
          for (const record of records) {
            collected.push(normalize(record, Boolean(record.pid || record.rid), "full"));
          }
        } catch (error) {
          if (crawlController?.signal.aborted) return;
          console.warn("[CommentWall] 页面汇总失败：", path, error);
          failures.push(path);
        } finally {
          crawlDone += 1;
        }
      }
    };

    await Promise.all(Array.from({ length: 4 }, () => worker()));

    comments = merge(comments, collected);
    loadingAll = false;
    crawlFailures = failures;

    if (crawlController.signal.aborted) {
      notice = `已取消汇总，当前显示 ${comments.length} 条。`;
      return;
    }

    if (failures.length) {
      notice = `有 ${failures.length} 个页面加载失败，已展示其余评论。可再次点击重试。`;
      return;
    }

    allLoaded = true;
    writeCache(comments);
    status = comments.length ? "ready" : "empty";
    notice = "已汇总当前站点可枚举的全部评论。";
  }

  function cancelCrawl(): void {
    crawlController?.abort();
  }

  onMount(() => {
    const desktopMq = window.matchMedia("(min-width: 1040px)");
    const tabletMq = window.matchMedia("(min-width: 680px)");
    const syncColumns = () => {
      colCount = desktopMq.matches ? 3 : tabletMq.matches ? 2 : 1;
    };
    syncColumns();
    desktopMq.addEventListener("change", syncColumns);
    tabletMq.addEventListener("change", syncColumns);

    void loadInitial();
    return () => {
      desktopMq.removeEventListener("change", syncColumns);
      tabletMq.removeEventListener("change", syncColumns);
      controller?.abort();
      crawlController?.abort();
    };
  });
</script>

<section class="comment-wall" aria-busy={status === "loading"}>
  <div class="comment-wall__toolbar">
    <p class="comment-wall__count" role="status">{totalLabel}</p>
    <div class="comment-wall__actions">
      {#if allLoaded}
        <span class="comment-wall__done">
          <span class="icon-[fa7-solid--circle-check]" aria-hidden="true"></span>
          已加载全部评论
        </span>
      {:else}
        <button type="button" class="comment-wall__load-all" onclick={loadAll} disabled={loadingAll || status === "loading"}>
          <span class="icon-[fa7-solid--layer-group]" aria-hidden="true"></span>
          {loadingAll ? `正在汇总 ${crawlDone}/${crawlTotal}` : "加载全部历史评论"}
        </button>
        {#if loadingAll}
          <button type="button" class="comment-wall__cancel" onclick={cancelCrawl}>取消</button>
        {/if}
      {/if}
    </div>
  </div>

  {#if loadingAll}
    <div class="comment-wall__progress" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow={progress}>
      <span style={`width: ${progress}%`}></span>
    </div>
  {/if}

  {#if notice}
    <p class="comment-wall__notice" role="status">{notice}</p>
  {/if}

  {#if status === "loading"}
    <div class="comment-wall__masonry" aria-hidden="true">
      {#each skeletonColumns as col, colIdx (colIdx)}
        <div class="comment-wall__column">
          {#each col as variant, itemIdx (itemIdx)}
            <div class={`comment-card comment-card--skeleton comment-card--skeleton-${variant}`}>
              <span class="comment-card__skeleton-avatar"></span>
              <span class="comment-card__skeleton-line"></span>
              <span class="comment-card__skeleton-line comment-card__skeleton-line--short"></span>
            </div>
          {/each}
        </div>
      {/each}
    </div>
  {:else if status === "error"}
    <div class="comment-wall__state">
      <span class="icon-[fa7-solid--triangle-exclamation] comment-wall__state-icon" aria-hidden="true"></span>
      <h2>评论暂时不可用</h2>
      <p>可能是评论服务正在维护，稍后再试。</p>
      <button type="button" onclick={loadInitial}>重新加载</button>
    </div>
  {:else if status === "empty"}
    <div class="comment-wall__state">
      <span class="icon-[fa7-solid--comments] comment-wall__state-icon" aria-hidden="true"></span>
      <h2>还没有评论</h2>
      <p>去文章里留下第一句话吧。</p>
    </div>
  {:else}
    <div class="comment-wall__masonry">
      {#each columns as col, colIdx (colIdx)}
        <div class="comment-wall__column">
          {#each col as comment (comment.id)}
            <a
              class="comment-card"
              href={comment.href}
              aria-label={`查看 ${comment.nick} 在${comment.pageTitle}的评论`}
            >
              <header class="comment-card__head">
                <span class="comment-card__avatar" aria-hidden="true">
                  <span class="icon-[fa7-solid--user] comment-card__avatar-fallback"></span>
                  {#if comment.avatar}
                    <img
                      src={comment.avatar}
                      alt=""
                      loading="lazy"
                      decoding="async"
                      referrerpolicy="no-referrer"
                      onerror={(event) => fallbackCommentAvatar(event.currentTarget)}
                    />
                  {/if}
                </span>
                <span class="comment-card__identity">
                  <strong>{comment.nick}</strong>
                  <span class="comment-card__meta">
                    <time datetime={toDateTime(comment.created)} title={formatAbsoluteTime(comment.created)}>
                      {formatRelativeTime(comment.created)}
                    </time>
                    {#if comment.isReply}
                      <span class="comment-card__reply">
                        <span class="icon-[fa7-solid--reply]" aria-hidden="true"></span>
                        回复{#if comment.ruser} @{comment.ruser}{/if}
                      </span>
                    {/if}
                  </span>
                </span>
                <span class="comment-card__arrow icon-[fa7-solid--arrow-up-right-from-square]" aria-hidden="true"></span>
              </header>

              <div class="comment-card__content">{@html comment.html}</div>

              <footer class="comment-card__foot">
                <span class="icon-[fa7-solid--file-lines]" aria-hidden="true"></span>
                <span>{comment.pageTitle}</span>
              </footer>
            </a>
          {/each}
        </div>
      {/each}
    </div>

    {#if remaining > 0}
      <button type="button" class="comment-wall__more" onclick={() => (visibleCount += initialBatch)}>
        加载更多（剩余 {remaining} 条）
      </button>
    {/if}
  {/if}
</section>

<style>
  .comment-wall {
    display: flex;
    flex-direction: column;
    gap: var(--space-5);
    min-width: 0;
  }

  .comment-wall__toolbar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-3);
    flex-wrap: wrap;
    padding-bottom: var(--space-3);
    border-bottom: 1px solid var(--border-subtle);
  }

  .comment-wall__count {
    margin: 0;
    color: var(--foreground-muted);
    font-size: var(--text-sm);
    font-variant-numeric: tabular-nums;
  }

  .comment-wall__actions {
    display: flex;
    align-items: center;
    gap: var(--space-2);
    flex-wrap: wrap;
  }

  .comment-wall__load-all,
  .comment-wall__cancel,
  .comment-wall__more,
  .comment-wall__state button {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: var(--space-2);
    min-height: 38px;
    padding: 0 var(--space-4);
    border: 1px solid color-mix(in oklab, var(--accent) 28%, var(--glass-border));
    border-radius: var(--radius-full);
    background: var(--accent-subtle);
    color: var(--accent);
    font-family: inherit;
    font-size: var(--text-sm);
    font-weight: 600;
    cursor: pointer;
    transition:
      background var(--duration-fast) var(--ease-material),
      border-color var(--duration-fast) var(--ease-material),
      transform var(--duration-fast) var(--ease-material),
      opacity var(--duration-fast) var(--ease-material);
  }

  .comment-wall__load-all:hover:not(:disabled),
  .comment-wall__more:hover,
  .comment-wall__state button:hover {
    border-color: var(--accent);
    background: color-mix(in oklab, var(--accent) 16%, transparent);
    transform: translateY(-1px);
  }

  .comment-wall__load-all:disabled {
    opacity: 0.58;
    cursor: progress;
  }

  .comment-wall__cancel {
    border-color: var(--glass-border);
    background: transparent;
    color: var(--foreground-muted);
  }

  .comment-wall__cancel:hover {
    color: var(--danger);
    border-color: color-mix(in oklab, var(--danger) 45%, var(--glass-border));
    background: transparent;
  }

  .comment-wall__done {
    display: inline-flex;
    align-items: center;
    gap: var(--space-2);
    color: var(--success);
    font-size: var(--text-sm);
    font-weight: 600;
  }

  .comment-wall__done span {
    width: 15px;
    height: 15px;
  }

  .comment-wall__progress {
    height: 4px;
    overflow: hidden;
    border-radius: var(--radius-full);
    background: var(--surface-2);
  }

  .comment-wall__progress span {
    display: block;
    height: 100%;
    border-radius: inherit;
    background: linear-gradient(90deg, var(--accent), var(--accent-bright));
    transition: width var(--duration-normal) var(--ease-material);
  }

  .comment-wall__notice {
    margin: 0;
    padding: var(--space-2) var(--space-3);
    border: 1px solid var(--glass-border);
    border-radius: var(--radius-md);
    background: var(--accent-subtle);
    color: var(--foreground-secondary);
    font-size: var(--text-xs);
    line-height: 1.6;
  }

  .comment-wall__masonry {
    display: grid;
    grid-template-columns: repeat(var(--wall-cols, 3), minmax(0, 1fr));
    gap: var(--space-4);
    align-items: start;
  }

  .comment-wall__column {
    display: flex;
    flex-direction: column;
    gap: var(--space-4);
    min-width: 0;
  }

  @media (max-width: 1039px) {
    .comment-wall__masonry {
      --wall-cols: 2;
    }
  }

  @media (max-width: 679px) {
    .comment-wall__masonry {
      --wall-cols: 1;
    }
  }

  .comment-card {
    position: relative;
    display: flex;
    flex-direction: column;
    gap: var(--space-3);
    min-width: 0;
    padding: var(--space-4);
    border: 1px solid var(--glass-border);
    border-radius: var(--radius-lg);
    background: color-mix(in oklab, var(--surface-1) 78%, transparent);
    box-shadow: var(--shadow-sm), var(--glass-highlight);
    color: inherit;
    text-decoration: none;
    transition:
      border-color var(--duration-fast) var(--ease-material),
      background var(--duration-fast) var(--ease-material),
      box-shadow var(--duration-normal) var(--ease-material),
      transform var(--duration-normal) var(--ease-decelerate);
  }

  .comment-card:hover {
    border-color: color-mix(in oklab, var(--accent) 48%, var(--glass-border));
    background: color-mix(in oklab, var(--surface-1) 88%, transparent);
    box-shadow: var(--glass-hover-shadow), var(--glass-highlight);
    transform: translateY(-2px);
  }

  .comment-card:focus-visible {
    outline: 2px solid var(--accent);
    outline-offset: 2px;
  }

  .comment-card__head {
    display: flex;
    align-items: flex-start;
    gap: var(--space-3);
    min-width: 0;
  }

  .comment-card__avatar {
    position: relative;
    flex: 0 0 38px;
    width: 38px;
    height: 38px;
    display: grid;
    place-items: center;
    overflow: hidden;
    border: 1px solid var(--border-subtle);
    border-radius: 50%;
    background: var(--surface-2);
    color: var(--foreground-muted);
  }

  .comment-card__avatar img {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  .comment-card__avatar-fallback {
    width: 15px;
    height: 15px;
  }

  .comment-card__identity {
    display: flex;
    flex: 1;
    flex-direction: column;
    gap: 3px;
    min-width: 0;
  }

  .comment-card__identity strong {
    overflow: hidden;
    color: var(--foreground);
    font-size: var(--text-sm);
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .comment-card__meta {
    display: flex;
    align-items: center;
    gap: var(--space-2);
    flex-wrap: wrap;
    color: var(--foreground-muted);
    font-size: 0.6875rem;
  }

  .comment-card__reply {
    display: inline-flex;
    align-items: center;
    gap: 3px;
    padding: 1px 6px;
    border-radius: var(--radius-full);
    background: var(--accent-subtle);
    color: var(--accent);
    font-weight: 600;
  }

  .comment-card__reply span {
    width: 10px;
    height: 10px;
  }

  .comment-card__arrow {
    flex: 0 0 auto;
    width: 13px;
    height: 13px;
    color: var(--foreground-muted);
    opacity: 0;
    transform: translate(-2px, 2px);
    transition:
      opacity var(--duration-fast) var(--ease-material),
      transform var(--duration-fast) var(--ease-material),
      color var(--duration-fast) var(--ease-material);
  }

  .comment-card:hover .comment-card__arrow {
    color: var(--accent);
    opacity: 1;
    transform: translate(0, 0);
  }

  .comment-card__content {
    max-height: 15rem;
    overflow: hidden;
    color: var(--foreground-secondary);
    font-size: var(--text-sm);
    line-height: 1.65;
    overflow-wrap: anywhere;
  }

  .comment-card__content :global(p) {
    margin: 0 0 0.55em;
  }

  .comment-card__content :global(p:last-child) {
    margin-bottom: 0;
  }

  .comment-card__content :global(a),
  .comment-card__content :global(.comment-wall__link-text) {
    color: var(--accent);
    text-decoration: underline;
    text-decoration-color: color-mix(in oklab, currentColor 45%, transparent);
  }

  .comment-card__content :global(blockquote) {
    display: -webkit-box;
    -webkit-line-clamp: 4;
    -webkit-box-orient: vertical;
    overflow: hidden;
    margin: 0.55em 0;
    padding: 0.45em 0.7em;
    border-left: 2px solid var(--accent);
    border-radius: var(--radius-sm);
    background: var(--accent-subtle);
    color: var(--foreground-muted);
  }

  .comment-card__content :global(code) {
    padding: 0.1em 0.35em;
    border-radius: var(--radius-xs);
    background: var(--surface-2);
    font-family: var(--font-mono);
    font-size: 0.85em;
  }

  .comment-card__content :global(pre) {
    margin: 0.55em 0;
    padding: var(--space-3);
    overflow-x: auto;
    border-radius: var(--radius-md);
    background: var(--surface-2);
    font-family: var(--font-mono);
    font-size: 0.8em;
  }

  .comment-card__content :global(pre code) {
    padding: 0;
    background: transparent;
  }

  .comment-card__content :global(img) {
    display: block;
    max-width: 100%;
    max-height: 11rem;
    height: auto;
    margin: 0.55em 0;
    border-radius: var(--radius-md);
  }

  .comment-card__content :global(img.tk-owo-emotion) {
    display: inline-block;
    max-height: 1.25em;
    margin: 0 0.1em;
    vertical-align: -0.2em;
  }

  .comment-card__foot {
    display: flex;
    align-items: center;
    gap: 6px;
    min-width: 0;
    padding-top: var(--space-2);
    border-top: 1px solid var(--border-subtle);
    color: var(--foreground-muted);
    font-size: var(--text-xs);
  }

  .comment-card__foot span:first-child {
    flex: 0 0 auto;
    width: 11px;
    height: 11px;
  }

  .comment-card__foot span:last-child {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .comment-wall__more {
    align-self: center;
  }

  .comment-wall__state {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: var(--space-2);
    padding: var(--space-12) var(--space-4);
    color: var(--foreground-muted);
    text-align: center;
  }

  .comment-wall__state-icon {
    width: 28px;
    height: 28px;
    color: var(--accent);
  }

  .comment-wall__state h2 {
    margin: 0;
    color: var(--foreground);
    font-size: var(--text-lg);
  }

  .comment-wall__state p {
    margin: 0 0 var(--space-2);
    font-size: var(--text-sm);
  }

  .comment-card--skeleton {
    min-height: 9.5rem;
    pointer-events: none;
  }

  .comment-card--skeleton-short {
    min-height: 8.5rem;
  }

  .comment-card--skeleton-mid {
    min-height: 10.5rem;
  }

  .comment-card--skeleton-tall {
    min-height: 13rem;
  }

  .comment-card__skeleton-avatar {
    width: 38px;
    height: 38px;
    border-radius: 50%;
    background: var(--surface-2);
    animation: comment-wall-pulse 1.4s ease-in-out infinite;
  }

  .comment-card__skeleton-line {
    width: 100%;
    height: 12px;
    border-radius: var(--radius-full);
    background: var(--surface-2);
    animation: comment-wall-pulse 1.4s ease-in-out infinite;
  }

  .comment-card__skeleton-line--short {
    width: 62%;
  }

  @keyframes comment-wall-pulse {
    0%, 100% { opacity: 0.55; }
    50% { opacity: 1; }
  }

  @media (max-width: 640px) {
    .comment-wall__toolbar {
      align-items: flex-start;
      flex-direction: column;
    }

    .comment-wall__actions {
      width: 100%;
    }

    .comment-wall__load-all {
      flex: 1;
    }

    .comment-card__content {
      max-height: 12rem;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .comment-card,
    .comment-card__arrow,
    .comment-wall__load-all,
    .comment-wall__more,
    .comment-wall__state button {
      transition: none;
    }

    .comment-card:hover {
      transform: none;
    }

    .comment-card__skeleton-avatar,
    .comment-card__skeleton-line {
      animation: none;
    }
  }
</style>
