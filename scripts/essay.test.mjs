import test from "node:test";
import assert from "node:assert/strict";
import { parseYaml } from "../src/utils/yaml-parser.ts";
import {
  parseEssayYaml,
  loadEssayData,
  getEssayPreviewText,
  formatEssayDate,
} from "../src/utils/essay.ts";

test("parseYaml parses block scalars, nested objects, arrays, quotes and URLs", () => {
  const sample = `
# 注释行
title: 即刻短文 # 行尾注释
home_essay: true
limit: 20
essay_list:
  - content: |
      第一行内容
      第二行内容 https://blog.mcxiaochen.top
    date: 2026/12/14 13:00:00
    image:
      - https://example.com/a.webp
      - https://example.com/b.webp
    aplayer:
      server: netease
      id: "123456"
      title: "晴天"
`;
  const parsed = parseYaml(sample);
  assert.equal(parsed.title, "即刻短文");
  assert.equal(parsed.home_essay, true);
  assert.equal(parsed.limit, 20);
  assert.equal(parsed.essay_list.length, 1);
  assert.equal(
    parsed.essay_list[0].content,
    "第一行内容\n第二行内容 https://blog.mcxiaochen.top\n",
  );
  assert.deepEqual(parsed.essay_list[0].image, [
    "https://example.com/a.webp",
    "https://example.com/b.webp",
  ]);
  assert.equal(parsed.essay_list[0].aplayer.id, "123456");
  assert.equal(parsed.essay_list[0].aplayer.title, "晴天");
});

test("parseEssayYaml supports both anzhiyu top-level array and object formats, sorting newest first", () => {
  const anzhiyuStyle = `
- title: 闲言碎语
  subTitle: 咸鱼的日常生活
  button: 关于
  buttonLink: /about/
  limit: 15
  home_essay: true
  essay_list:
    - content: 较早的一条
      date: 2026/12/01 08:00:00
      image: https://example.com/single.jpg
    - content: 最新的一条
      date: 2026/12/14 20:30:00
      from: iPhone
      address: 杭州
      link: https://blog.mcxiaochen.top
`;
  const data = parseEssayYaml(anzhiyuStyle);
  assert.equal(data.title, "闲言碎语");
  assert.equal(data.buttonText, "关于");
  assert.equal(data.limit, 15);
  assert.equal(data.essayList.length, 2);
  assert.equal(data.essayList[0].content, "最新的一条");
  assert.equal(data.essayList[1].images.length, 1);
  assert.equal(formatEssayDate(data.essayList[0]), "2026-12-14 20:30");
  assert.equal(getEssayPreviewText(data.essayList[0]), "最新的一条 【链接】");
  assert.equal(getEssayPreviewText(data.essayList[1]), "较早的一条 【图片】");
});

test("loadEssayData loads default src/data/essay.yml", () => {
  const data = loadEssayData();
  assert.equal(data.title, "即刻短文");
  assert.ok(data.essayList.length >= 1);
});
