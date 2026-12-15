---
title: 类型提示清理与回归记录
description: Astro 与 TypeScript 严格检查零错误、零警告清理与构建验证记录。
outline: deep
---

# 类型提示清理与回归

2026-10-28，独立候选 pnpm check 为 0 错误、0 警告、0 提示；pnpm build 完整通过，包含静态产物审计、资源预算和 105 页混淆后处理。未升级依赖或关闭检查。

清理内容：Zod URL 写法、两个未使用导入、两处头像内联错误处理、加密密文 DOM 传递，以及 unified 动态 this 的误判。插件通过 Object.assign 更新 Processor 的 parser，保留普通函数和解析结果。

## 回归

- `node --test scripts/remark-numeric-colons.test.mjs` 两项通过，覆盖比例、图片替代文本、代码和指令原样保留，以及动态 this 安装解析器。
- 隔离集成候选的合成加密页面通过空/错误/正确密码、离开后返回、刷新、清理会话后重新解锁；HTTP 响应中无合成正文和密码。保留 data-astro-rerun。测试页不进入提交或最终构建。
- 头像原图失败后切到兜底，兜底再次失败仅请求一次，无循环。
- 不修改加密算法、文章地址、友链数据和评论头像映射。

合成页面、浏览器脚本和证据留在本机 Temp，不发布测试密码或私有文章内容。
