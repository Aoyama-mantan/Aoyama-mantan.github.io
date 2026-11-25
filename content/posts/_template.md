---
title: 示例文章标题
type: 笔记
date: 2026-11-25
summary: 一句话摘要，用于页面 meta description
draft: true
---

## 说明

文件名以 `_` 开头，或 front matter 中 `draft: true` 的文章会被构建脚本自动跳过。

发布新文章时：
1. 在 `content/posts/` 下新建 `.md` 文件（例如 `content/posts/hello.md`）。
2. 删掉 `draft: true`（或设为 `false`）。
3. 推送到 `main` 分支，GitHub Actions 会自动构建并部署到 GitHub Pages。
