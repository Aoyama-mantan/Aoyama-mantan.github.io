---
title: 零框架繁花静态引擎设计手记
type: DESIGN
date: 2026-11-05
summary: 用不到四百行 Python 脚本与原生 ES Module 构建无依赖、长期可维护的数字标本馆。
---

个人博客与研究归档往往面临一个悖论：笔记内容本身可以跨越十年，但承载笔记的前端脚手架却常常在两三年内因为依赖链断裂而无法构建。因此，本站从最初便选择了 **零前端构建框架 + 单脚本静态生成** 的克制路线。

## 核心设计约束

- **零构建运行时包袱**：浏览器端直接使用原生 CSS 变量与 ES Modules（`theme.js`、`backdrop.js`、`motion.js`），不经过复杂打包器转译。
- **内容哈希防缓存陈旧**：`scripts/build.py` 在构建时对样式与脚本计算 SHA-256 摘要前 8 位，自动注入 `?v=` 查询参数。
- **站内相对链接自愈**：在编写 Markdown 时可以直接引用相对路径 `.md` 文件（例如回到 [Material 3 Expressive 与植物版画的融合实验](./m3-botanical-design-system.md)），构建脚本会自动将其改写为最终输出的 `.html` 路由并校验断链。

## Canvas 离屏精灵图缓存策略

为了在保持高帧率的同时绘制复杂的负空间版画玫瑰与波斯菊，背景画布并没有在每一帧重复执行贝塞尔路径光栅化，而是在初始化时按昼夜色板预渲染离屏 `280×280` Sprite：

```javascript
function createEmblemSprite(kind, color) {
  const size = 280;
  const off = document.createElement('canvas');
  off.width = size;
  off.height = size;
  const g = off.getContext('2d');
  g.translate(size / 2, size / 2);
  // 仅在切换明暗主题时光栅化一次，动画帧只执行轻量 drawImage
  renderWoodcutRose(g, color, kind === 'rose_mirror');
  return off;
}
```

这种做法让页面即便同时漂浮十余朵版画繁花并触发点击花瓣漫散（`garden:bloom`），主线程绘制开销依然微乎其微。
