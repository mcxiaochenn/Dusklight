import { visit } from "unist-util-visit";

/**
 * Hexo / Anzhiyu 时代遗留标签的构建期兼容层。
 *
 * 线上存量文章里仍然保留着 `{% folding %}`、`{% tabs %}`、`{% timeline %}`
 * 这类 Hexo 标签。它们在 Markdown 里只是普通文本，如果不在 AST 阶段转换，
 * 会原样出现在正文里。本插件把这些标签映射成 rehype 阶段的 legacy-* 组件，
 * 由 src/plugins/rehype-component-legacy.mjs 输出 Dusklight 的新样式。
 *
 * 处理范围：
 * - 块级：folding / tabs / timeline / note（含单行 note）
 * - 行内：kbd / psw / btn
 *
 * 只访问 mdast 的 text 节点，代码块与行内代码天然不会被误伤。
 */

const BLOCK_TAGS = new Set(["folding", "tabs", "timeline", "note"]);
const INLINE_TAGS = new Set(["kbd", "psw", "btn"]);
const KNOWN_TAGS = new Set([...BLOCK_TAGS, ...INLINE_TAGS]);

/**
 * 旧站已删除、当前站点没有对应路由的按钮目标。
 * 继续生成 <a> 会制造死链（audit:dist 会直接失败），因此保留按钮外观但改成禁用态。
 */
const REMOVED_LEGACY_LINKS = new Set(["/todolist/"]);

const NOTE_TYPE_MAP = new Map([
  ["success", "tip"],
  ["danger", "caution"],
  ["error", "caution"],
  ["primary", "info"],
  ["secondary", "note"],
]);

function paragraphText(node) {
  if (node?.type !== "paragraph" || node.children?.length !== 1) return null;
  const child = node.children[0];
  return child?.type === "text" ? child.value.trim() : null;
}

function htmlText(node) {
  return node?.type === "html" ? String(node.value ?? "").trim() : "";
}

export function parseLegacyBlockTag(value) {
  const match = /^\{%\s*([a-zA-Z][\w-]*)\s*(.*?)\s*%\}$/s.exec(value);
  if (!match) return null;
  return { name: match[1].toLowerCase(), rest: match[2].trim() };
}

function parseInlineNote(value) {
  const match = /^\{%\s*note\b([^%]*)%\}\s*([\s\S]*?)\s*\{%\s*endnote\s*%\}$/i.exec(value);
  if (!match) return null;
  return { rest: match[1].trim(), inner: match[2].trim() };
}

function noteProperties(rest) {
  const tokens = rest.split(/\s+/).filter(Boolean);
  const rawType = (tokens[0] || "note").toLowerCase();
  const type = NOTE_TYPE_MAP.get(rawType) || (["note", "info", "tip", "important", "warning", "caution"].includes(rawType) ? rawType : "note");
  const flat = tokens.includes("flat");
  return flat ? { type, flat: "true" } : { type };
}

function noteNode(rest, children) {
  return {
    type: "legacyBlock",
    data: { hName: "legacy-note", hProperties: noteProperties(rest) },
    children,
  };
}

/**
 * 处理「开标签、内容、闭标签落在同一个段落」的写法。
 * 典型例子是折叠框里紧跟一张图片，Markdown 会把三行解析进同一个 paragraph，
 * 只按纯文本段落匹配会漏掉。这里把段落拆成 legacy 块节点。
 */
function parseInlineBlockParagraph(node) {
  if (node?.type !== "paragraph" || !node.children?.length) return null;
  const first = node.children[0];
  const last = node.children[node.children.length - 1];
  if (first?.type !== "text" || last?.type !== "text") return null;

  const open = /^\s*\{%\s*([a-zA-Z][\w-]*)\s*(.*?)\s*%\}\s*/s.exec(first.value);
  if (!open) return null;
  const name = open[1].toLowerCase();
  if (!BLOCK_TAGS.has(name)) return null;

  const close = new RegExp(`\\s*\\{%\\s*end${name}\\s*%\\}\\s*$`, "s").exec(last.value);
  if (!close) return null;

  const inner = node.children.slice(1, -1);
  if (node.children.length === 1) {
    const content = first.value.slice(open[0].length, close.index);
    if (content.trim()) inner.push({ type: "text", value: content });
  } else {
    const firstRest = first.value.slice(open[0].length);
    const lastRest = last.value.slice(0, close.index);
    if (firstRest.trim()) inner.unshift({ type: "text", value: firstRest });
    if (lastRest.trim()) inner.push({ type: "text", value: lastRest });
  }

  return blockNode({ name, rest: open[2].trim() }, inner);
}

function marker(node) {
  const value = htmlText(node);
  if (!value) return null;
  const tab = /^<!--\s*tab\s+([\s\S]*?)\s*-->$/i.exec(value);
  if (tab) return { type: "tab", label: tab[1].trim() };
  if (/^<!--\s*endtab\s*-->$/i.test(value)) return { type: "endtab" };
  const timeline = /^<!--\s*timeline\s+([\s\S]*?)\s*-->$/i.exec(value);
  if (timeline) return { type: "timeline", label: timeline[1].trim() };
  if (/^<!--\s*endtimeline\s*-->$/i.test(value)) return { type: "endtimeline" };
  return null;
}

function hasVisibleContent(children) {
  return (children || []).some((child) => {
    if (child.type === "text") return String(child.value ?? "").trim().length > 0;
    if (child.type === "html") return htmlText(child).length > 0;
    return true;
  });
}

function panelNode(label, children) {
  return {
    type: "legacyPanel",
    data: {
      hName: "div",
      hProperties: { class: "legacy-tabs__panel-source", dataTabLabel: label },
    },
    children,
  };
}

function timelineItemNode(label, children) {
  return {
    type: "legacyTimelineItem",
    data: {
      hName: "div",
      hProperties: { class: "legacy-timeline__item-source", dataTimelineLabel: label },
    },
    children,
  };
}

function collectPanels(children) {
  const panels = [];
  let current = null;
  let loose = [];

  for (const child of children) {
    const mark = marker(child);
    if (mark?.type === "tab") {
      current = { label: mark.label || "内容", children: [] };
      panels.push(current);
      continue;
    }
    if (mark?.type === "endtab") {
      current = null;
      continue;
    }
    if (current) current.children.push(child);
    else loose.push(child);
  }

  if (!panels.length) {
    panels.push({ label: "内容", children });
  } else if (hasVisibleContent(loose)) {
    panels.unshift({ label: "内容", children: loose });
  }
  return panels;
}

function collectTimelineItems(children) {
  const items = [];
  let current = null;
  let loose = [];

  for (const child of children) {
    const mark = marker(child);
    if (mark?.type === "timeline") {
      current = { label: mark.label, children: [] };
      items.push(current);
      continue;
    }
    if (mark?.type === "endtimeline") {
      current = null;
      continue;
    }
    if (current) current.children.push(child);
    else loose.push(child);
  }

  if (!items.length) {
    items.push({ label: "", children });
  } else if (hasVisibleContent(loose)) {
    items.unshift({ label: "", children: loose });
  }
  return items;
}

function blockNode(tag, children) {
  if (tag.name === "folding") {
    return {
      type: "legacyBlock",
      data: {
        hName: "legacy-folding",
        hProperties: { title: tag.rest || "展开查看" },
      },
      children,
    };
  }

  if (tag.name === "tabs") {
    return {
      type: "legacyBlock",
      data: {
        hName: "legacy-tabs",
        hProperties: { caption: tag.rest || "" },
      },
      children: collectPanels(children).map((panel) => panelNode(panel.label, panel.children)),
    };
  }

  if (tag.name === "timeline") {
    return {
      type: "legacyBlock",
      data: {
        hName: "legacy-timeline",
        hProperties: { date: tag.rest || "" },
      },
      children: collectTimelineItems(children).map((item) => timelineItemNode(item.label, item.children)),
    };
  }

  return noteNode(tag.rest, children);
}

function warn(file, message) {
  if (file && typeof file.message === "function") {
    file.message(message);
  }
}

function transformBlockChildren(children, file) {
  for (let index = 0; index < children.length; index += 1) {
    const child = children[index];

    const text = paragraphText(child);
    if (text) {
      const inlineNote = parseInlineNote(text);
      if (inlineNote) {
        children.splice(
          index,
          1,
          noteNode(inlineNote.rest, [
            {
              type: "paragraph",
              children: [{ type: "text", value: inlineNote.inner }],
            },
          ]),
        );
        continue;
      }
    }

    const inlineBlock = parseInlineBlockParagraph(child);
    if (inlineBlock) {
      transformBlockChildren(inlineBlock.children, file);
      children.splice(index, 1, inlineBlock);
      continue;
    }

    if (text) {
      const tag = parseLegacyBlockTag(text);
      if (tag && BLOCK_TAGS.has(tag.name)) {
        const endName = `end${tag.name}`;
        let depth = 0;
        let endIndex = -1;
        for (let cursor = index + 1; cursor < children.length; cursor += 1) {
          const siblingTag = parseLegacyBlockTag(paragraphText(children[cursor]) || "");
          if (!siblingTag) continue;
          if (siblingTag.name === tag.name) {
            depth += 1;
          } else if (siblingTag.name === endName) {
            if (depth === 0) {
              endIndex = cursor;
              break;
            }
            depth -= 1;
          }
        }

        if (endIndex === -1) {
          continue;
        }

        const inner = children.slice(index + 1, endIndex);
        transformBlockChildren(inner, file);
        children.splice(index, endIndex - index + 1, blockNode(tag, inner));
        continue;
      }
    }

    if (child?.children) transformBlockChildren(child.children, file);
  }
}

function parseButtonArgs(args) {
  const value = args.trim();
  if (!value) return { url: "", text: "", icon: "" };

  let url;
  let rest;
  // remark-smartypants 会把参数里的直引号变成弯引号，两种都要认。
  const quoteChars = new Set(["'", '"', "‘", "’", "“", "”"]);
  if (quoteChars.has(value[0])) {
    const closingQuotes =
      value[0] === "‘" || value[0] === "’"
        ? ["’", "‘"]
        : value[0] === "“" || value[0] === "”"
          ? ["”", "“"]
          : [value[0]];
    let end = -1;
    for (const quote of closingQuotes) {
      const index = value.indexOf(quote, 1);
      if (index !== -1 && (end === -1 || index < end)) end = index;
    }
    if (end !== -1) {
      url = value.slice(1, end);
      rest = value.slice(end + 1).replace(/^\s*,\s*/, "");
    }
  }

  if (url === undefined) {
    const comma = value.indexOf(",");
    if (comma === -1) return { url: value, text: value, icon: "" };
    url = value.slice(0, comma).trim();
    rest = value.slice(comma + 1);
  }

  const comma = rest.indexOf(",");
  const text = (comma === -1 ? rest : rest.slice(0, comma)).trim();
  const icon = comma === -1 ? "" : rest.slice(comma + 1).trim();
  return { url: url.trim(), text: text || url.trim(), icon };
}

function inlineNode(name, args) {
  if (name === "kbd") {
    return {
      type: "legacyInline",
      data: { hName: "kbd", hProperties: { class: "kbd" } },
      children: [{ type: "text", value: args.trim() }],
    };
  }

  if (name === "psw") {
    return {
      type: "legacyInline",
      data: {
        hName: "span",
        hProperties: {
          class: "spoiler",
          role: "button",
          tabIndex: 0,
          dataSpoiler: "true",
        },
      },
      children: [{ type: "text", value: args.trim() }],
    };
  }

  const button = parseButtonArgs(args);
  const children = [{ type: "text", value: button.text }];
  if (button.icon) {
    children.push({
      type: "legacyInline",
      data: {
        hName: "span",
        hProperties: { class: "legacy-btn__arrow", ariaHidden: "true" },
      },
      children: [],
    });
  }
  const removed = REMOVED_LEGACY_LINKS.has(button.url);
  return {
    type: "legacyInline",
    data: {
      hName: removed ? "span" : "a",
      hProperties: removed
        ? {
            class: "legacy-btn legacy-btn--disabled",
            title: "旧页面已下线",
            ariaDisabled: "true",
          }
        : { class: "legacy-btn", href: button.url },
    },
    children,
  };
}

function transformInlineChildren(node) {
  if (!node?.children) return;

  for (let index = 0; index < node.children.length; index += 1) {
    const child = node.children[index];
    if (child.type !== "text") {
      transformInlineChildren(child);
      continue;
    }

    const value = String(child.value ?? "");
    if (!value.includes("{%")) continue;

    const pattern = /\{%\s*(kbd|psw|btn)\b([\s\S]*?)\s*%\}/gi;
    const parts = [];
    let last = 0;
    let match;
    while ((match = pattern.exec(value)) !== null) {
      if (match.index > last) {
        parts.push({ type: "text", value: value.slice(last, match.index) });
      }
      parts.push(inlineNode(match[1].toLowerCase(), match[2] || ""));
      last = match.index + match[0].length;
    }
    if (!parts.length) continue;
    if (last < value.length) parts.push({ type: "text", value: value.slice(last) });

    node.children.splice(index, 1, ...parts);
    index += parts.length - 1;
  }
}

function warnRemainingLegacyTags(tree, file) {
  const reported = new Set();
  visit(tree, "text", (node) => {
    const pattern = /\{%\s*([a-zA-Z][\w-]*)/g;
    let match;
    while ((match = pattern.exec(String(node.value ?? ""))) !== null) {
      const name = match[1].toLowerCase();
      if (!KNOWN_TAGS.has(name) || reported.has(name)) continue;
      reported.add(name);
      warn(file, `未能转换的 Anzhiyu 标签：{% ${name} … %}，可能未闭合或写法不受支持`);
    }
  });
}

/**
 * @param {{ message?: (message: string) => void }} [file]
 */
export function remarkLegacyAnzhiyu() {
  return (tree, file) => {
    transformBlockChildren(tree.children, file);
    transformInlineChildren(tree);
    warnRemainingLegacyTags(tree, file);
  };
}
