---
title: Material 3 Expressive 与植物版画的融合实验
type: DESIGN
date: 2026-11-30
summary: 记录如何将 Google Material Design 3 的语义化表面色阶、动态种子色与版画繁花视觉结合。
---

在重构个人数字花园时，一个核心命题是如何兼具 **设计系统的秩序感** 与 **个人审美的辨识度**。直接套用移动端组件往往会让网页显得千篇一律，而抽离出 Material Design 3（M3）底层的 Token 架构，则能为版画玫瑰（*Rosa*）与波斯菊（*Cosmos*）赋予呼吸感。

## 表面色调阶梯（Tonal Elevation）

传统网页常依赖大量 `1px` 实线边框与深色阴影来切分区域。在 M3 体系中，前后景层次主要通过不同明度的 `surface-container` 容器自然过渡：

| 语义令牌（Design Token） | 页面应用场景 | 视觉层级作用 |
| :--- | :--- | :--- |
| `--md-sys-color-surface` | 全局背景与 Canvas 繁花底色 | 最底层画布基准 |
| `--md-sys-color-surface-glass-strong` | 首屏锚点卡、归档主面板、阅读器 | 磨砂半透承载层，透出漫舞花瓣 |
| `--md-sys-color-surface-container-low` | 标本图谱外框、代码块与引用底色 | 柔和内嵌分区，替代硬边框 |
| `--md-sys-color-primary-container` | 激活态胶囊指示器、次级动作按钮 | 低视觉疲劳的高亮强调 |

> 设计系统的真正价值不在于限制形状，而在于保证任意一次动态换肤下，文字对比度与容器层级依然严丝合缝。

## 物理曲线职责分离

在实现 M3 Expressive 弹性微交互时，需要注意将 **几何位移动画** 与 **属性插值** 解耦：

```css
/* 位移与缩放使用带轻微超调的物理弹簧曲线 */
--md-sys-motion-spring: cubic-bezier(0.34, 1.56, 0.64, 1);

/* 圆角与透明度过渡使用无超调的强调减速曲线，避免负值截断 */
--md-sys-motion-emphasized: cubic-bezier(0.2, 0, 0, 1);
```

如果你对底层零框架静态构建流程感兴趣，可以继续阅读另一篇归档笔记：[零框架繁花静态引擎设计手记](./zero-framework-static-garden.md)。
