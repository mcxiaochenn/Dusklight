import test from "node:test";
import assert from "node:assert/strict";
import { remarkLegacyAnzhiyu } from "../src/plugins/remark-legacy-anzhiyu.mjs";

function paragraph(value) {
  return { type: "paragraph", children: [{ type: "text", value }] };
}

function html(value) {
  return { type: "html", value };
}

function run(children) {
  const tree = { type: "root", children };
  const file = {
    messages: [],
    message(value) {
      this.messages.push(value);
    },
  };
  remarkLegacyAnzhiyu()(tree, file);
  return { tree, file };
}

test("folding 转成 legacy-folding 并保留内部图片节点", () => {
  const { tree } = run([
    paragraph("{% folding 骑车过程中的随手拍 %}"),
    { type: "paragraph", children: [{ type: "image", url: "/a.webp", alt: "" }] },
    paragraph("{% endfolding %}"),
  ]);

  assert.equal(tree.children.length, 1);
  const node = tree.children[0];
  assert.equal(node.type, "legacyBlock");
  assert.equal(node.data.hName, "legacy-folding");
  assert.equal(node.data.hProperties.title, "骑车过程中的随手拍");
  assert.equal(node.children.length, 1);
  assert.equal(node.children[0].children[0].type, "image");
});

test("folding 与图片在同一段落时也能正确拆分", () => {
  const { tree } = run([
    {
      type: "paragraph",
      children: [
        { type: "text", value: "{% folding 使用演示 %}\n" },
        { type: "image", url: "/a.webp", alt: "" },
        { type: "text", value: "\n{% endfolding %}" },
      ],
    },
  ]);

  const node = tree.children[0];
  assert.equal(node.data.hName, "legacy-folding");
  assert.equal(node.data.hProperties.title, "使用演示");
  assert.equal(node.children.length, 1);
  assert.equal(node.children[0].type, "image");
});

test("tabs 解析 <!-- tab --> 子面板并保留代码块", () => {
  const { tree } = run([
    paragraph("{% tabs 安装VSCode %}"),
    html("<!-- tab Arch -->"),
    { type: "code", lang: "shell", value: "yay -S code" },
    html("<!-- endtab -->"),
    html("<!-- tab Ubuntu/Debian -->"),
    { type: "code", lang: "shell", value: "sudo apt install code" },
    html("<!-- endtab -->"),
    paragraph("{% endtabs %}"),
  ]);

  const node = tree.children[0];
  assert.equal(node.data.hName, "legacy-tabs");
  assert.equal(node.data.hProperties.caption, "安装VSCode");
  assert.equal(node.children.length, 2);
  assert.equal(node.children[0].data.hProperties.dataTabLabel, "Arch");
  assert.equal(node.children[1].data.hProperties.dataTabLabel, "Ubuntu/Debian");
  assert.equal(node.children[0].children[0].type, "code");
});

test("timeline 解析日期和 <!-- timeline --> 条目", () => {
  const { tree } = run([
    paragraph("{% timeline 10-01 %}"),
    html("<!-- timeline 早上 -->"),
    paragraph("说走就在买了去黄山的火车票"),
    html("<!-- endtimeline -->"),
    html("<!-- timeline 下午 -->"),
    paragraph("转战泰山"),
    html("<!-- endtimeline -->"),
    paragraph("{% endtimeline %}"),
  ]);

  const node = tree.children[0];
  assert.equal(node.data.hName, "legacy-timeline");
  assert.equal(node.data.hProperties.date, "10-01");
  assert.equal(node.children.length, 2);
  assert.equal(node.children[0].data.hProperties.dataTimelineLabel, "早上");
  assert.equal(node.children[1].data.hProperties.dataTimelineLabel, "下午");
});

test("单行 note 转成 legacy-note 并读取 info flat", () => {
  const { tree } = run([paragraph("{% note info flat %}我建站时间过短{% endnote %}")]);

  const node = tree.children[0];
  assert.equal(node.data.hName, "legacy-note");
  assert.equal(node.data.hProperties.type, "info");
  assert.equal(node.data.hProperties.flat, "true");
  assert.equal(node.children[0].children[0].value, "我建站时间过短");
});

test("跨段 note 与未知类型映射", () => {
  const { tree } = run([
    paragraph("{% note success %}"),
    paragraph("正文"),
    paragraph("{% endnote %}"),
  ]);

  const node = tree.children[0];
  assert.equal(node.data.hName, "legacy-note");
  assert.equal(node.data.hProperties.type, "tip");
  assert.equal(node.children.length, 1);
});

test("kbd / psw / btn 在段落内拆成行内节点", () => {
  const { tree } = run([
    paragraph("能 {% kbd Ctrl %} 就 {% psw 不过安卓似乎可以 %}，{% btn '/x/',待办清单,anzhiyufont anzhiyu-icon-circle-arrow-right %}"),
  ]);

  const children = tree.children[0].children;
  assert.deepEqual(
    children.filter((node) => node.data?.hName).map((node) => node.data.hName),
    ["kbd", "span", "a"],
  );

  const button = children.find((node) => node.data?.hName === "a");
  assert.equal(button.data.hProperties.href, "/x/");
  assert.equal(button.children[0].value, "待办清单");
  assert.equal(button.children[1].data.hProperties.class, "legacy-btn__arrow");
});

test("已删除的旧按钮目标降级为禁用态而不是死链", () => {
  const { tree } = run([
    paragraph("{% btn '/todolist/',待办清单,anzhiyufont anzhiyu-icon-circle-arrow-right %}"),
  ]);

  const button = tree.children[0].children.find((node) => node.data?.hName === "span");
  assert.ok(button);
  assert.equal(button.data.hProperties.class, "legacy-btn legacy-btn--disabled");
  assert.equal(button.data.hProperties.ariaDisabled, "true");
  assert.equal(button.data.hProperties.href, undefined);
});

test("btn 兼容 smartypants 生成的弯引号", () => {
  const { tree } = run([
    paragraph("{% btn ‘/x/’,待办清单,anzhiyu-icon-circle-arrow-right %}"),
  ]);

  const button = tree.children[0].children.find((node) => node.data?.hName === "a");
  assert.equal(button.data.hProperties.href, "/x/");
  assert.equal(button.children[0].value, "待办清单");
});

test("btn 兼容 smartypants 把两端都转成左弯引号的情况", () => {
  const { tree } = run([
    paragraph("{% btn ‘/x/‘,待办清单,anzhiyu-icon-circle-arrow-right %}"),
  ]);

  const button = tree.children[0].children.find((node) => node.data?.hName === "a");
  assert.equal(button.data.hProperties.href, "/x/");
});

test("未闭合的折叠标签保留原文并报告警告", () => {
  const { tree, file } = run([paragraph("{% folding 未闭合 %}")]);

  assert.equal(tree.children[0].type, "paragraph");
  assert.equal(file.messages.length, 1);
  assert.match(file.messages[0], /未闭合/);
});

test("无结束标签的行内标签不会被误拆", () => {
  const { tree, file } = run([paragraph("这里只是提到 {% kbd 没有闭合")]);

  assert.equal(tree.children[0].children.length, 1);
  assert.equal(tree.children[0].children[0].type, "text");
  assert.equal(file.messages.length, 1);
});
