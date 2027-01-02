<?xml version="1.0" encoding="utf-8"?>
<xsl:stylesheet version="1.0" xmlns:xsl="http://www.w3.org/1999/XSL/Transform">
<xsl:output method="html" encoding="utf-8" indent="yes" />

<xsl:template match="/">
<html lang="zh-CN">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title><xsl:value-of select="rss/channel/title" /> · RSS 2.0 订阅源</title>
<style>
*{margin:0;padding:0;box-sizing:border-box}
:root{
  --hue:170;
  --bg:oklch(0.96 0.012 var(--hue));
  --glass-bg:oklch(0.985 0.006 var(--hue) / 0.72);
  --surface:oklch(0.945 0.014 var(--hue));
  --text:oklch(0.18 0.015 var(--hue));
  --text-secondary:oklch(0.42 0.020 var(--hue));
  --text-muted:oklch(0.52 0.015 var(--hue));
  --accent:oklch(0.55 0.16 var(--hue));
  --accent-dim:oklch(0.45 0.12 var(--hue));
  --accent-soft:oklch(0.55 0.16 var(--hue) / 0.12);
  --border:oklch(0.88 0.012 var(--hue) / 0.65);
  --shadow:0 8px 28px oklch(0.18 0.015 var(--hue) / 0.08);
  --shadow-hover:0 12px 32px oklch(0.55 0.16 var(--hue) / 0.14);
  --radius-xl:28px;
  --radius-lg:22px;
  --radius-md:14px;
  --radius-sm:10px;
}
@media(prefers-color-scheme:dark){:root{
  --bg:oklch(0.14 0.012 var(--hue));
  --glass-bg:rgba(30,30,30,0.68);
  --surface:oklch(0.21 0.016 var(--hue));
  --text:oklch(0.93 0.008 var(--hue));
  --text-secondary:oklch(0.72 0.014 var(--hue));
  --text-muted:oklch(0.56 0.012 var(--hue));
  --accent:oklch(0.72 0.14 var(--hue));
  --accent-dim:oklch(0.80 0.14 var(--hue));
  --accent-soft:oklch(0.72 0.14 var(--hue) / 0.15);
  --border:#42444a;
  --shadow:0 10px 30px rgba(0,0,0,0.35);
  --shadow-hover:0 12px 32px oklch(0.72 0.14 var(--hue) / 0.18);
}}
body{
  font-family:system-ui,-apple-system,sans-serif;
  background-color:var(--bg);
  background-image:
    radial-gradient(circle at 15% 10%, oklch(from var(--accent) l c h / 0.16), transparent 42%),
    radial-gradient(circle at 85% 20%, oklch(from var(--accent) l c h / 0.10), transparent 38%);
  background-attachment:fixed;
  color:var(--text);
  min-height:100vh;
  line-height:1.65;
  padding:0 1.25rem;
}
a{color:inherit;text-decoration:none}
.wrap{max-width:860px;margin:0 auto;padding:2rem 0 3.5rem}
.topbar{display:flex;align-items:center;justify-content:space-between;gap:.75rem;flex-wrap:wrap;margin-bottom:1.5rem}
.pill-link{
  display:inline-flex;align-items:center;gap:.45rem;
  padding:.5rem .95rem;border-radius:999px;
  background:var(--glass-bg);border:1px solid var(--border);
  backdrop-filter:blur(12px) saturate(180%);-webkit-backdrop-filter:blur(12px) saturate(180%);
  font-size:.85rem;font-weight:600;color:var(--text-secondary);
  transition:border-color .18s,color .18s,transform .18s;
}
.pill-link:hover{border-color:var(--accent);color:var(--accent);transform:translateY(-1px)}
.topbar__right{display:flex;align-items:center;gap:.5rem;flex-wrap:wrap}
.hero{
  padding:2.25rem 2rem;margin-bottom:1.75rem;
  background:var(--glass-bg);border:1px solid var(--border);border-radius:var(--radius-xl);
  backdrop-filter:blur(14px) saturate(180%);-webkit-backdrop-filter:blur(14px) saturate(180%);
  box-shadow:var(--shadow);
}
.hero__head{display:flex;align-items:center;gap:1.1rem;margin-bottom:1rem;flex-wrap:wrap}
.hero__badge-icon{
  width:52px;height:52px;border-radius:var(--radius-md);flex-shrink:0;
  display:flex;align-items:center;justify-content:center;
  background:var(--accent-soft);color:var(--accent);
}
.hero__eyebrow{
  display:inline-flex;align-items:center;gap:.4rem;
  font-size:.75rem;font-weight:700;letter-spacing:.05em;
  color:var(--accent);margin-bottom:.25rem;
}
.hero__title{font-size:clamp(1.35rem,2.4vw,1.75rem);font-weight:800;letter-spacing:-.02em;line-height:1.25}
.hero__desc{color:var(--text-secondary);font-size:.94rem;margin-bottom:1.25rem}
.sub-box{
  display:flex;align-items:center;gap:.65rem;flex-wrap:wrap;
  padding:.65rem .75rem .65rem 1rem;
  border-radius:var(--radius-md);background:var(--surface);border:1px solid var(--border);
}
.sub-box__url{
  flex:1;min-width:200px;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;
  font-size:.82rem;color:var(--text-secondary);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;
}
.sub-box__btn{
  padding:.48rem 1rem;border:none;border-radius:var(--radius-sm);
  background:var(--accent);color:#fff;font-size:.82rem;font-weight:700;cursor:pointer;
  transition:opacity .18s,transform .18s;
}
.sub-box__btn:hover{opacity:.9;transform:translateY(-1px)}
.sub-box__btn[data-copied="1"]{background:#16a34a}
.hero__hint{margin-top:.75rem;font-size:.8rem;color:var(--text-muted)}
.section-head{display:flex;align-items:center;justify-content:space-between;margin:0 .25rem .9rem;font-size:.85rem;color:var(--text-muted);font-weight:600}
.list{display:flex;flex-direction:column;gap:.9rem}
.card{
  display:block;padding:1.35rem 1.5rem;
  background:var(--glass-bg);border:1px solid var(--border);border-radius:var(--radius-lg);
  backdrop-filter:blur(10px) saturate(180%);-webkit-backdrop-filter:blur(10px) saturate(180%);
  box-shadow:var(--shadow);
  transition:border-color .18s,box-shadow .18s,transform .18s;
}
.card:hover{border-color:var(--accent);box-shadow:var(--shadow-hover);transform:translateY(-2px)}
.card__title{font-size:1.08rem;font-weight:700;line-height:1.45;color:var(--text);margin-bottom:.45rem;transition:color .18s}
.card:hover .card__title{color:var(--accent)}
.card__meta{display:flex;align-items:center;flex-wrap:wrap;gap:.5rem;margin-bottom:.6rem;font-size:.78rem;color:var(--text-muted)}
.card__date{font-variant-numeric:tabular-nums}
.card__tags{display:inline-flex;flex-wrap:wrap;gap:.35rem}
.card__tag{padding:.1rem .55rem;border-radius:999px;background:var(--accent-soft);color:var(--accent);font-weight:600;font-size:.72rem}
.card__desc{color:var(--text-secondary);font-size:.9rem;line-height:1.7}
.card__more{display:inline-block;margin-top:.75rem;font-size:.8rem;font-weight:600;color:var(--accent)}
.footer{text-align:center;margin-top:2.25rem;padding-top:1.5rem;border-top:1px dashed var(--border);color:var(--text-muted);font-size:.8rem}
@media(max-width:600px){
  .hero{padding:1.5rem 1.25rem}
  .card{padding:1.1rem 1.15rem}
}
</style>
</head>
<body>
<div class="wrap">
  <nav class="topbar" aria-label="订阅页导航">
    <a class="pill-link" href="{rss/channel/link}">&#x2190; 返回博客首页</a>
    <div class="topbar__right">
      <a class="pill-link" href="/atom.xml">切换至 Atom 1.0</a>
    </div>
  </nav>

  <header class="hero">
    <div class="hero__head">
      <div class="hero__badge-icon" aria-hidden="true">
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M4 11a9 9 0 0 1 9 9" />
          <path d="M4 4a16 16 0 0 1 16 16" />
          <circle cx="5" cy="19" r="1.2" fill="currentColor" />
        </svg>
      </div>
      <div>
        <div class="hero__eyebrow">RSS 2.0 订阅源</div>
        <h1 class="hero__title"><xsl:value-of select="rss/channel/title" /></h1>
      </div>
    </div>
    <p class="hero__desc"><xsl:value-of select="rss/channel/description" /></p>
    <div class="sub-box">
      <code class="sub-box__url" id="feed-url"><xsl:value-of select="rss/channel/link" />rss.xml</code>
      <button type="button" class="sub-box__btn" id="copy-feed-btn">复制订阅链接</button>
    </div>
    <p class="hero__hint">复制上方链接并粘贴到 Follow、NetNewsWire、Inoreader、Feedly 等 RSS 阅读器中即可订阅本站更新。</p>
  </header>

  <div class="section-head">
    <span>最新文章</span>
    <span>共 <xsl:value-of select="count(rss/channel/item)" /> 篇</span>
  </div>

  <main class="list">
    <xsl:for-each select="rss/channel/item">
    <a class="card" href="{link}">
      <h2 class="card__title"><xsl:value-of select="title" /></h2>
      <div class="card__meta">
        <time class="card__date" data-raw-date="{pubDate}" title="{pubDate}"><xsl:value-of select="pubDate" /></time>
        <xsl:if test="category">
          <span class="card__tags">
            <xsl:for-each select="category">
              <span class="card__tag">#<xsl:value-of select="." /></span>
            </xsl:for-each>
          </span>
        </xsl:if>
      </div>
      <p class="card__desc"><xsl:value-of select="description" /></p>
      <span class="card__more">阅读全文 &#x2192;</span>
    </a>
    </xsl:for-each>
  </main>

  <footer class="footer">
    <xsl:value-of select="rss/channel/title" /> · RSS 2.0 Feed
  </footer>
</div>
<script>
(function(){
  var urlEl = document.getElementById("feed-url");
  if (urlEl) urlEl.textContent = window.location.href;
  var btn = document.getElementById("copy-feed-btn");
  if (btn) {
    btn.addEventListener("click", function() {
      var text = window.location.href;
      if (navigator.clipboard) {
        navigator.clipboard.writeText(text).then(function() {
          btn.textContent = "已复制链接";
          btn.setAttribute("data-copied", "1");
          window.setTimeout(function() {
            btn.textContent = "复制订阅链接";
            btn.removeAttribute("data-copied");
          }, 2000);
        });
      }
    });
  }
  var pad = function(n) { return String(n).padStart(2, "0"); };
  document.querySelectorAll("[data-raw-date]").forEach(function(el) {
    var ts = Date.parse(el.getAttribute("data-raw-date") || "");
    if (!Number.isNaN(ts)) {
      var d = new Date(ts);
      el.textContent = d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
    }
  });
})();
</script>
</body>
</html>
</xsl:template>
</xsl:stylesheet>
