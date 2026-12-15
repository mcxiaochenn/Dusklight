import test from "node:test";
import assert from "node:assert/strict";
import { remarkPangu } from "../src/plugins/remark-pangu.mjs";

function text(value) {
	return { type: "text", value };
}

function inlineCode(value) {
	return { type: "inlineCode", value };
}

function inlineMath(value) {
	return { type: "inlineMath", value };
}

function wrap(type, children, extra = {}) {
	return { type, children, ...extra };
}

function run(children, options = {}, file = { path: "/content/posts/demo.md" }) {
	const tree = { type: "root", children };
	remarkPangu(options)(tree, file);
	return tree;
}

function serialize(node) {
	if (!node) return "";
	if (node.type === "text") return node.value;
	if (node.type === "inlineCode") return `<code>${node.value}</code>`;
	if (node.type === "inlineMath") return `<math>${node.value}</math>`;
	if (node.type === "break") return "<br>";
	if (node.type === "strong") return `<strong>${node.children.map(serialize).join("")}</strong>`;
	if (node.type === "emphasis") return `<em>${node.children.map(serialize).join("")}</em>`;
	if (node.type === "delete") return `<del>${node.children.map(serialize).join("")}</del>`;
	if (node.type === "link") return `<a>${node.children.map(serialize).join("")}</a>`;
	if (node.type === "legacyInline") return `<kbd>${node.children.map(serialize).join("")}</kbd>`;
	if (Array.isArray(node.children)) return node.children.map(serialize).join("");
	return "";
}

test("p7b47 真实场景：中文与 inlineCode 边界补空格，全角标点前不补空格", () => {
	const tree = run([
		wrap("paragraph", [
			text("往"),
			inlineCode("anzhiyu>layout>includes>page>about.pug"),
			text("塞 "),
			wrap("strong", [text("进度函数")]),
			text(" 这一步，少了一行"),
			inlineCode("script."),
			text("，导致函数被误认为模板语法！"),
		]),
	]);

	assert.equal(
		serialize(tree.children[0]),
		"往 <code>anzhiyu>layout>includes>page>about.pug</code> 塞 <strong>进度函数</strong> 这一步，少了一行 <code>script.</code>，导致函数被误认为模板语法！",
	);
});

test("中文内容的 inlineCode 与汉字间补空格，全角括号与标点内不补空格", () => {
	const tree = run([
		wrap("paragraph", [
			text("点击"),
			inlineCode("设置"),
			text("按钮（"),
			inlineCode("安装证书"),
			text("），然后继续"),
		]),
	]);

	assert.equal(
		serialize(tree.children[0]),
		"点击 <code>设置</code> 按钮（<code>安装证书</code>），然后继续",
	);
});

test("strong / emphasis / delete / link 跨节点边界补空格且空格落在外层", () => {
	const tree = run([
		wrap("paragraph", [
			text("使用"),
			wrap("strong", [text("Astro")]),
			text("和"),
			wrap("link", [text("GitHub")]),
			text("替换"),
			wrap("delete", [text("old")]),
			text("与"),
			wrap("emphasis", [text("README")]),
			text("文档"),
		]),
	]);

	assert.equal(
		serialize(tree.children[0]),
		"使用 <strong>Astro</strong> 和 <a>GitHub</a> 替换 <del>old</del> 与 <em>README</em> 文档",
	);
});

test("嵌套行内节点与相邻装饰节点通过 LCA 在公共父节点插入空格", () => {
	const tree = run([
		wrap("paragraph", [
			text("使用"),
			wrap("strong", [wrap("link", [text("Astro")])]),
			text("构建，"),
			inlineCode("foo"),
			wrap("strong", [text("中文")]),
			inlineCode("bar"),
		]),
	]);

	assert.equal(
		serialize(tree.children[0]),
		"使用 <strong><a>Astro</a></strong> 构建，<code>foo</code> <strong>中文</strong> <code>bar</code>",
	);
});

test("inlineMath、legacyInline 与 break 阻断边界行为正确", () => {
	const tree = run([
		wrap("paragraph", [
			text("公式"),
			inlineMath("E=mc^2"),
			text("与按"),
			wrap("legacyInline", [text("Ctrl")]),
			text("键"),
			{ type: "break" },
			inlineCode("next"),
			text("行"),
		]),
	]);

	assert.equal(
		serialize(tree.children[0]),
		"公式 <math>E=mc^2</math> 与按 <kbd>Ctrl</kbd> 键<br><code>next</code> 行",
	);
});

test("保留指令头修复且不破坏 inlineCode 内部文本", () => {
	const tree = run([
		wrap("paragraph", [
			text(":::note[注意事项] :spoiler[剧透] "),
			inlineCode("中文abc不改"),
		]),
	]);

	assert.equal(
		serialize(tree.children[0]),
		":::note[注意事项] :spoiler[剧透] <code>中文abc不改</code>",
	);
});

test("幂等性：重复运行两次不会产生双倍空格", () => {
	const tree = {
		type: "root",
		children: [
			wrap("paragraph", [
				text("往"),
				inlineCode("about.pug"),
				text("塞"),
				wrap("strong", [text("Astro")]),
				text("代码"),
			]),
		],
	};

	const transformer = remarkPangu({ mode: "global" });
	transformer(tree, { path: "/content/posts/a.md" });
	const once = serialize(tree.children[0]);
	transformer(tree, { path: "/content/posts/a.md" });
	const twice = serialize(tree.children[0]);

	assert.equal(once, "往 <code>about.pug</code> 塞 <strong>Astro</strong> 代码");
	assert.equal(twice, once);
});

test("mode 选项支持 off 与 posts 路径过滤", () => {
	const makeTree = () => [wrap("paragraph", [text("使用"), inlineCode("Astro")])];

	const offTree = run(makeTree(), { mode: "off" }, { path: "/content/posts/a.md" });
	assert.equal(serialize(offTree.children[0]), "使用<code>Astro</code>");

	const nonPostTree = run(makeTree(), { mode: "posts" }, { path: "/content/spec/about.md" });
	assert.equal(serialize(nonPostTree.children[0]), "使用<code>Astro</code>");

	const postTree = run(makeTree(), { mode: "posts" }, { path: "D:\\repo\\content\\posts\\a.md" });
	assert.equal(serialize(postTree.children[0]), "使用 <code>Astro</code>");
});
