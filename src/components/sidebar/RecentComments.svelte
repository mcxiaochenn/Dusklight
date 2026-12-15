<script lang="ts">
  import { onMount } from "svelte";
  import { commentPageKey } from "../../utils/comment-path";
  import { fallbackCommentAvatar } from "../../utils/comment-avatar";
  import { commentPlainText } from "../../utils/comment-html";
  import { fetchRecentComments, type TwikooRecentComment } from "../../utils/twikoo";
  import { formatRelativeTime, toDateTime } from "../../utils/comment-time";

  interface RecentComment {
    avatar?: string;
    content: string;
    created: string | number;
    id: string;
    nick: string;
    href?: string;
  }

  let {
    envId,
    siteUrl,
    limit,
    includeReply,
    allCommentsPath,
    showAllLink,
  }: {
    envId: string;
    siteUrl: string;
    limit: number;
    includeReply: boolean;
    allCommentsPath: string;
    showAllLink: boolean;
  } = $props();

  let comments = $state<RecentComment[]>([]);
  let status = $state<"loading" | "ready" | "empty" | "error">("loading");
  let controller: AbortController | undefined;
  let lastLoadAt = 0;
  let refreshTimer: number | undefined;

  function normalizeHref(url: string | undefined, id: string): string | undefined {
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

  function normalize(items: TwikooRecentComment[]): RecentComment[] {
    return items.slice(0, limit).map((item) => ({
      avatar: item.avatar,
      content: item.commentText?.trim() || commentPlainText(item.comment || "") || "[空评论]",
      created: item.created,
      id: item.id,
      nick: item.nick?.trim() || "匿名访客",
      href: normalizeHref(item.url, item.id),
    }));
  }

  async function load(silent = false) {
    controller?.abort();
    if (!silent) status = "loading";
    controller = new AbortController();
    lastLoadAt = Date.now();
    try {
      const data = await fetchRecentComments({
        envId,
        includeReply,
        pageSize: Math.max(limit * 4, 20),
        signal: controller.signal,
      });
      comments = normalize(data);
      status = comments.length ? "ready" : "empty";
    } catch (error) {
      if ((error as Error).name === "AbortError") return;
      console.error("[RecentComments] 加载失败：", error);
      if (!silent || !comments.length) {
        comments = [];
        status = "error";
      }
    }
  }

  onMount(() => {
    load();

    const onCommentsUpdated = () => {
      // Twikoo 初次加载也会触发 onCommentLoaded；刚刚拉过就忽略，避免双请求。
      if (Date.now() - lastLoadAt < 1500) return;
      window.clearTimeout(refreshTimer);
      refreshTimer = window.setTimeout(() => {
        void load(true);
      }, 250);
    };

    document.addEventListener("dusklight:comments-updated", onCommentsUpdated);
    return () => {
      controller?.abort();
      window.clearTimeout(refreshTimer);
      document.removeEventListener("dusklight:comments-updated", onCommentsUpdated);
    };
  });
</script>

<section class="recent-comments" aria-labelledby="recent-comments-title" aria-busy={status === "loading"}>
  <header>
    <span class="recent-comments__icon icon-[fa7-solid--comments]" aria-hidden="true"></span>
    <h2 id="recent-comments-title">最新评论</h2>
    {#if showAllLink}
      <a class="recent-comments__all" href={allCommentsPath} aria-label="查看全站评论" title="查看全站评论">
        <span class="icon-[fa7-solid--arrow-right]" aria-hidden="true"></span>
      </a>
    {/if}
  </header>

  {#if status === "loading"}
    <p class="recent-comments__state">正在读取评论…</p>
  {:else if status === "empty"}
    <p class="recent-comments__state">暂时还没有评论</p>
  {:else if status === "error"}
    <div class="recent-comments__state">
      <span>评论暂时不可用</span>
      <button type="button" onclick={() => load()}>重试</button>
    </div>
  {:else}
    <ul>
      {#each comments as comment}
        <li>
          <a href={comment.href} aria-label={comment.href ? `查看 ${comment.nick} 的评论` : undefined}>
            <span class="recent-comments__avatar" aria-hidden="true">
              <span class="icon-[fa7-solid--user] recent-comments__avatar-fallback"></span>
              {#if comment.avatar}
                <img src={comment.avatar} alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer" onerror={(event) => fallbackCommentAvatar(event.currentTarget)} />
              {/if}
            </span>
            <span class="recent-comments__body">
              <span class="recent-comments__meta">
                <strong>{comment.nick}</strong>
                <time datetime={toDateTime(comment.created)}>{formatRelativeTime(comment.created)}</time>
              </span>
              <span class="recent-comments__content">{comment.content}</span>
            </span>
          </a>
        </li>
      {/each}
    </ul>
  {/if}
</section>

<style>
  .recent-comments {
    padding: var(--space-4);
    border: 1px solid var(--glass-border);
    border-radius: var(--radius-lg);
    background: var(--glass-bg);
    -webkit-backdrop-filter: blur(var(--glass-blur)) saturate(var(--glass-saturation)) brightness(var(--glass-brightness));
    backdrop-filter: blur(var(--glass-blur)) saturate(var(--glass-saturation)) brightness(var(--glass-brightness));
    box-shadow: var(--shadow-sm), var(--glass-highlight);
    transition:
      border-color var(--duration-fast) var(--ease-material),
      box-shadow var(--duration-fast) var(--ease-material);
  }

  .recent-comments:hover {
    border-color: var(--accent);
    box-shadow: var(--glass-hover-shadow), var(--glass-highlight);
  }

  header {
    display: flex;
    align-items: center;
    gap: var(--space-2);
    margin-bottom: var(--space-3);
    color: var(--accent);
  }

  .recent-comments__icon {
    flex: 0 0 auto;
    width: 16px;
    height: 16px;
  }

  h2 {
    margin: 0;
    font-size: var(--text-sm);
    color: var(--foreground);
  }

  .recent-comments__all {
    display: grid;
    place-items: center;
    flex: 0 0 auto;
    width: 24px;
    height: 24px;
    margin-left: auto;
    border-radius: var(--radius-full);
    color: var(--foreground-muted);
    text-decoration: none;
    transition:
      color var(--duration-fast) var(--ease-material),
      background var(--duration-fast) var(--ease-material),
      transform var(--duration-fast) var(--ease-material);
  }

  .recent-comments__all:hover {
    color: var(--accent);
    background: var(--accent-subtle);
    transform: translateX(1px);
  }

  .recent-comments__all:focus-visible {
    outline: 2px solid var(--accent);
    outline-offset: 2px;
  }

  .recent-comments__all span {
    width: 13px;
    height: 13px;
  }

  ul {
    display: flex;
    flex-direction: column;
    gap: var(--space-1);
    margin: 0;
    padding: 0;
    list-style: none;
  }

  li a {
    display: flex;
    gap: var(--space-2);
    padding: var(--space-2);
    border-radius: var(--radius-md);
    color: inherit;
    text-decoration: none;
    transition: background var(--duration-fast) var(--ease-material);
  }

  li a:hover { background: var(--accent-subtle); }

  li a:not([href]) { cursor: default; }

  li a:not([href]):hover { background: transparent; }

  .recent-comments__avatar {
    position: relative;
    flex: 0 0 34px;
    width: 34px;
    height: 34px;
    display: grid;
    place-items: center;
    overflow: hidden;
    border: 1px solid var(--border-subtle);
    border-radius: 50%;
    background: var(--surface-2);
    color: var(--foreground-muted);
  }

  .recent-comments__avatar img {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  .recent-comments__avatar-fallback { width: 14px; height: 14px; }

  .recent-comments__body {
    min-width: 0;
    display: flex;
    flex: 1;
    flex-direction: column;
    gap: 2px;
  }

  .recent-comments__meta {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: var(--space-2);
  }

  .recent-comments__meta strong {
    overflow: hidden;
    font-size: var(--text-xs);
    color: var(--foreground);
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .recent-comments__meta time {
    flex-shrink: 0;
    font-size: 0.6875rem;
    color: var(--foreground-muted);
  }

  .recent-comments__content {
    display: -webkit-box;
    overflow: hidden;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    font-size: var(--text-xs);
    line-height: 1.45;
    color: var(--foreground-secondary);
    overflow-wrap: anywhere;
  }

  .recent-comments__state {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-2);
    min-height: 3rem;
    margin: 0;
    color: var(--foreground-muted);
    font-size: var(--text-xs);
  }

  .recent-comments__state button {
    padding: var(--space-1) var(--space-2);
    border-radius: var(--radius-sm);
    color: var(--accent);
    background: var(--accent-subtle);
    cursor: pointer;
  }
</style>
