import { visit } from "unist-util-visit";
import pangu from "pangu";

/**
 * 本插件排在 remarkDirective 之前（顺序见 astro.config.mjs：pangu 第 2 位、
 * remarkDirective 第 5 位），此时 `:::note[标题]` / `:spoiler[内容]` 还是普通
 * text 节点。pangu 会在指令名与紧随的 `[` / `{` 之间补一个空格，把指令头打断：
 *   :::note[注意事项]  →  :::note [注意事项]     指令解析失败，按字面量渲染
 *   :spoiler[剧透]     →  :spoiler [剧透]
 * 这里把这一个空格还原。现网内容暂未踩到，只因唯一一处 :spoiler 的内容以 `~~`
 * 开头，GFM 删除线先把文本节点切开、指令头单独成节点不含 CJK —— 属侥幸而非设计。
 *
 * 之所以不改成"把 pangu 挪到 remarkDirective 之后"：remarkContent（摘录与
 * 字数统计）在第 3 位，挪过去会让摘录/字数退回未补空格的文本。
 */
function repairDirectiveHeads(value) {
	return value.replace(/(^|\s)(:{1,3}[a-zA-Z][a-zA-Z0-9_-]*) (?=[[{])/g, "$1$2");
}

const INLINE_WRAPPERS = new Set([
	"strong",
	"emphasis",
	"delete",
	"link",
	"linkReference",
	"legacyInline",
	"textDirective",
]);

const OPAQUE_INLINE_LEAVES = new Set(["inlineCode", "inlineMath"]);

function firstChar(str) {
	if (!str) return "";
	const cp = str.codePointAt(0);
	return cp === undefined ? "" : String.fromCodePoint(cp);
}

function lastChar(str) {
	if (!str) return "";
	const chars = Array.from(str);
	return chars.length > 0 ? chars[chars.length - 1] : "";
}

function needsBoundarySpace(prevEdge, nextEdge) {
	if (!prevEdge || !nextEdge) return false;
	if (/\s/.test(prevEdge) || /\s/.test(nextEdge)) return false;
	return pangu.spaceText(prevEdge + nextEdge) === `${prevEdge} ${nextEdge}`;
}

function getEdgeChar(node, side) {
	if (node.type === "text") {
		return side === "end" ? lastChar(node.value) : firstChar(node.value);
	}
	if (OPAQUE_INLINE_LEAVES.has(node.type)) {
		return node.value ? "a" : "";
	}
	return "";
}

function isInlineNode(node) {
	return (
		node &&
		(node.type === "text" ||
			OPAQUE_INLINE_LEAVES.has(node.type) ||
			INLINE_WRAPPERS.has(node.type))
	);
}

/**
 * 收集块级容器内的连续行内叶节点流，并补齐跨节点边界缺失的盘古之白。
 * 空格始终插入在两节点的最低公共祖先（LCA）层，绝不修改 inlineCode / inlineMath
 * 内部内容，也不会把空格落入 link 下划线或 delete 删除线内部。
 */
function spaceContainerBoundaries(container) {
	const runs = [];
	let currentRun = [];

	function flushRun() {
		if (currentRun.length > 1) {
			runs.push(currentRun);
		}
		currentRun = [];
	}

	function collect(node, path) {
		if (!node) return;
		if (node.type === "text") {
			if (node.value && node.value.length > 0) {
				currentRun.push({ node, path });
			}
			return;
		}
		if (OPAQUE_INLINE_LEAVES.has(node.type)) {
			if (node.value && node.value.length > 0) {
				currentRun.push({ node, path });
			}
			return;
		}
		if (INLINE_WRAPPERS.has(node.type) && Array.isArray(node.children)) {
			for (const child of node.children) {
				collect(child, [...path, child]);
			}
			return;
		}
		flushRun();
	}

	for (const child of container.children) {
		collect(child, [container, child]);
	}
	flushRun();

	for (const run of runs) {
		for (let i = run.length - 2; i >= 0; i--) {
			const prev = run[i];
			const next = run[i + 1];
			const prevEdge = getEdgeChar(prev.node, "end");
			const nextEdge = getEdgeChar(next.node, "start");
			if (!needsBoundarySpace(prevEdge, nextEdge)) continue;

			let lcaDepth = 0;
			const maxDepth = Math.min(prev.path.length, next.path.length) - 1;
			while (
				lcaDepth < maxDepth &&
				prev.path[lcaDepth + 1] === next.path[lcaDepth + 1]
			) {
				lcaDepth++;
			}

			const lca = prev.path[lcaDepth];
			if (prev.node.type === "text" && prev.path.length === lcaDepth + 2) {
				prev.node.value += " ";
			} else if (next.node.type === "text" && next.path.length === lcaDepth + 2) {
				next.node.value = ` ${next.node.value}`;
			} else if (Array.isArray(lca.children)) {
				const prevBranch = prev.path[lcaDepth + 1];
				const idx = lca.children.indexOf(prevBranch);
				if (idx !== -1) {
					lca.children.splice(idx + 1, 0, { type: "text", value: " " });
				}
			}
		}
	}
}

/**
 * remark-pangu — 构建期为 CJK 与西文/数字之间补空格（盘古之白）。
 *
 * 在 mdast 文本节点上调用 pangu.spaceText，并补齐跨行内节点边界
 * （inlineCode / inlineMath / strong / emphasis / delete / link / legacyInline）
 * 缺失的空格，属于渲染管线内的源头变换 —— 无运行时成本、无样式优先级问题。
 * code / inlineCode / math 内部文本永不被修改，代码与公式内容零污染。
 *
 * @param {{ mode?: "off" | "global" | "posts" }} options
 *   off    — 完全关闭
 *   global — 所有 markdown（默认）
 *   posts  — 仅文章（vfile 路径含 /posts/）
 */
export function remarkPangu(options = {}) {
	const mode = options.mode ?? "global";
	return (tree, file) => {
		if (mode === "off") return;
		if (mode === "posts") {
			const p = String(file?.path ?? "").replace(/\\/g, "/");
			if (!p.includes("/posts/")) return;
		}
		visit(tree, "text", (node) => {
			node.value = repairDirectiveHeads(pangu.spaceText(node.value));
		});
		visit(tree, (node) => {
			if (
				!Array.isArray(node.children) ||
				node.children.length < 2 ||
				INLINE_WRAPPERS.has(node.type)
			) {
				return;
			}
			if (node.children.some(isInlineNode)) {
				spaceContainerBoundaries(node);
			}
		});
	};
}
