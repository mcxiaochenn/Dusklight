import { h } from "hastscript";

/**
 * Anzhiyu 遗留标签在 rehype 阶段的渲染组件。
 * 输入来自 src/plugins/remark-legacy-anzhiyu.mjs 生成的 legacy-* 自定义元素。
 */

function isElement(node) {
  return Boolean(node && node.type === "element");
}

function nonEmptyChildren(children) {
  return (children || []).filter((child) => child !== null && child !== undefined);
}

let tabsCounter = 0;

/** `{% folding 标题 %}` → 原生 details，保留无 JS 可用的折叠能力。 */
export function LegacyFoldingComponent(properties, children) {
  const title = String(properties?.title || "展开查看");
  return h("details", { class: "legacy-folding" }, [
    h("summary", { class: "legacy-folding__summary" }, [
      h("span", { class: "legacy-folding__title" }, title),
      h("span", { class: "legacy-folding__chevron", "aria-hidden": "true" }),
    ]),
    h("div", { class: "legacy-folding__content" }, nonEmptyChildren(children)),
  ]);
}

/** `{% tabs 标题 %}` + `<!-- tab 标签 -->` 子面板 → ARIA 标签页。 */
export function LegacyTabsComponent(properties, children) {
  const caption = String(properties?.caption || "").trim();
  const panels = (children || []).filter(
    (node) => isElement(node) && node.tagName === "div" && node.properties?.dataTabLabel !== undefined,
  );

  const sourcePanels = panels.length
    ? panels.map((panel, index) => ({
        label: String(panel.properties?.dataTabLabel || `标签 ${index + 1}`),
        children: nonEmptyChildren(panel.children),
      }))
    : [{ label: "内容", children: nonEmptyChildren(children) }];

  const groupId = `legacy-tabs-${(tabsCounter += 1)}`;
  const tabs = sourcePanels.map((panel, index) => ({
    ...panel,
    tabId: `${groupId}-tab-${index}`,
    panelId: `${groupId}-panel-${index}`,
  }));

  const tablist = h(
    "div",
    { class: "legacy-tabs__tablist", role: "tablist", "aria-label": caption || "内容标签页" },
    tabs.map((tab, index) =>
      h(
        "button",
        {
          type: "button",
          class: "legacy-tabs__tab",
          id: tab.tabId,
          role: "tab",
          "aria-controls": tab.panelId,
          "aria-selected": index === 0 ? "true" : "false",
          tabindex: index === 0 ? 0 : -1,
        },
        tab.label,
      ),
    ),
  );

  const panelsEl = h(
    "div",
    { class: "legacy-tabs__panels" },
    tabs.map((tab, index) =>
      h(
        "div",
        {
          class: "legacy-tabs__panel",
          id: tab.panelId,
          role: "tabpanel",
          "aria-labelledby": tab.tabId,
          tabindex: 0,
          hidden: index !== 0,
        },
        tab.children,
      ),
    ),
  );

  return h("div", { class: "legacy-tabs", dataLegacyTabs: "" }, [
    ...(caption ? [h("p", { class: "legacy-tabs__caption" }, caption)] : []),
    tablist,
    panelsEl,
  ]);
}

/** `{% timeline 10-01 %}` + `<!-- timeline 早上 -->` 条目 → 日期时间线。 */
export function LegacyTimelineComponent(properties, children) {
  const date = String(properties?.date || "").trim();
  const sourceItems = (children || []).filter(
    (node) => isElement(node) && node.tagName === "div" && node.properties?.dataTimelineLabel !== undefined,
  );

  const items = sourceItems.length
    ? sourceItems.map((item) => ({
        label: String(item.properties?.dataTimelineLabel || ""),
        children: nonEmptyChildren(item.children),
      }))
    : [{ label: "", children: nonEmptyChildren(children) }];

  return h("div", { class: "legacy-timeline" }, [
    ...(date ? [h("h3", { class: "legacy-timeline__date" }, date)] : []),
    h(
      "div",
      { class: "legacy-timeline__items" },
      items.map((item) =>
        h("div", { class: "legacy-timeline__item" }, [
          ...(item.label ? [h("span", { class: "legacy-timeline__label" }, item.label)] : []),
          h("div", { class: "legacy-timeline__content" }, item.children),
        ]),
      ),
    ),
  ]);
}

/** `{% note info flat %}` → 现有 admonition 样式，flat 只降低底色存在感。 */
export function LegacyNoteComponent(properties, children) {
  const type = String(properties?.type || "note");
  const flat = properties?.flat === "true" || properties?.flat === true;
  return h("blockquote", { class: `admonition bdm-${type}${flat ? " bdm-flat" : ""}` }, [
    h("span", { class: "bdm-title" }, type.toUpperCase()),
    ...nonEmptyChildren(children),
  ]);
}