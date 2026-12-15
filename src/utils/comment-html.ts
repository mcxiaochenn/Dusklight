const ALLOWED_TAGS = new Set([
  "p",
  "br",
  "strong",
  "b",
  "em",
  "i",
  "del",
  "s",
  "code",
  "pre",
  "blockquote",
  "ul",
  "ol",
  "li",
  "span",
  "img",
  "hr",
  "div",
]);

const DROP_TAGS = new Set([
  "script",
  "style",
  "iframe",
  "object",
  "embed",
  "link",
  "meta",
  "svg",
  "math",
  "form",
  "input",
  "button",
  "textarea",
  "select",
  "option",
  "video",
  "audio",
  "source",
  "track",
  "canvas",
  "template",
  "base",
]);

const SAFE_IMAGE_SRC = /^(?:https?:)?\/\/|^\//i;

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (char) => {
    switch (char) {
      case "&":
        return "&amp;";
      case "<":
        return "&lt;";
      case ">":
        return "&gt;";
      case '"':
        return "&quot;";
      default:
        return "&#39;";
    }
  });
}

function sanitizeNode(parent: ParentNode): void {
  const children = [...parent.childNodes];
  for (const child of children) {
    if (child.nodeType === Node.TEXT_NODE) continue;
    if (child.nodeType !== Node.ELEMENT_NODE) {
      child.remove();
      continue;
    }

    const element = child as HTMLElement;
    const tag = element.tagName.toLowerCase();

    if (DROP_TAGS.has(tag)) {
      element.remove();
      continue;
    }

    if (tag === "a") {
      const span = element.ownerDocument.createElement("span");
      span.className = "comment-wall__link-text";
      while (element.firstChild) span.appendChild(element.firstChild);
      element.replaceWith(span);
      sanitizeNode(span);
      continue;
    }

    if (!ALLOWED_TAGS.has(tag)) {
      const fragment = element.ownerDocument.createDocumentFragment();
      while (element.firstChild) fragment.appendChild(element.firstChild);
      element.replaceWith(fragment);
      sanitizeNode(fragment);
      continue;
    }

    if (tag === "img") {
      const src = element.getAttribute("src") || "";
      if (!SAFE_IMAGE_SRC.test(src)) {
        element.remove();
        continue;
      }
      for (const attr of [...element.attributes]) {
        if (!["src", "alt", "class"].includes(attr.name)) element.removeAttribute(attr.name);
      }
      element.setAttribute("loading", "lazy");
      element.setAttribute("decoding", "async");
      element.setAttribute("referrerpolicy", "no-referrer");
      if (element.getAttribute("class") !== "tk-owo-emotion") element.removeAttribute("class");
      continue;
    }

    for (const attr of [...element.attributes]) element.removeAttribute(attr.name);
    sanitizeNode(element);
  }
}

/**
 * 评论 HTML 的客户端白名单清洗。
 * Twikoo 服务端已经做过一次 XSS 过滤；这里再做一层是为了把评论卡片
 * 不需要的标签/属性收窄，并让 <a> 不嵌套在卡片自身的链接里。
 */
export function sanitizeCommentHtml(html: string): string {
  if (!html) return "";
  if (typeof DOMParser === "undefined") return escapeHtml(html);

  const document = new DOMParser().parseFromString(html, "text/html");
  sanitizeNode(document.body);
  return document.body.innerHTML;
}

export function commentPlainText(html: string): string {
  if (!html) return "";
  if (typeof DOMParser === "undefined") {
    return html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
  }
  const document = new DOMParser().parseFromString(html, "text/html");
  return document.body.textContent?.replace(/\s+/g, " ").trim() || "";
}