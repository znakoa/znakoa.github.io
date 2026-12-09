---
slug: bento-grid-ui-guide
title: 程序员 UI 地图 01：顶级 AI 产品都在用的 Bento 布局与源码模板
description: 写独立开发、AI Demo 或个人主页时，如何摆脱呆板后台感？拆解 Apple、Linear 与 Vercel 常用的 Bento Grid 布局 3 条核心铁律，并附零依赖单文件 HTML 源码模板。
date: 2026-12-08T16:30
authors: [znakoa]
tags: [设计, 前端]
---

做独立开发、写 AI Demo 或者搭个人主页时，最让工程师头疼的往往不是写接口，而是功能都跑通了，页面却长得像十年前的后台管理系统。这篇文章拆解 **Bento Grid（便当盒网格布局）** 的 3 条核心设计铁律，并附上可直接复用的完整单文件代码。

{/* truncate */}

其实你不需要精通设计软件，只要掌握最近在 Apple、Linear、Vercel 以及各大 AI 产品官网常见的 **Bento Grid（便当盒网格布局）**，页面质感就会明显提升。

## 一、Bento Grid 的 3 条设计铁律

1. **打破呆板等分**：用 12 列 CSS Grid 做大小不对称跨度（如 `7 + 5`、`4 + 8`），让大卡片承接核心视觉、小卡片承接高对比关键信息，视觉立刻有主次节奏。
2. **同心圆角公式**：记住 `外圆角 = 内圆角 + 内边距（Padding）`，例如外圆角 `24px`、内边距 `16px`，内层小容器圆角取 `8px`，卡片嵌套瞬间顺眼。
3. **克制的暗夜层次**：底色用深蓝黑（如 `#070D19`）代替纯黑，卡片加 `1px` 半透明细描边（`rgba(255, 255, 255, 0.08)`），亮色点缀全屏克制使用，数字开启 `font-variant-numeric: tabular-nums` 保持等宽对齐。

## 二、可直接复用的单文件源码模板

下面这份零依赖 HTML/CSS 模板可直接保存为 `.html` 在浏览器里打开预览，也方便直接拆进 Vue / React 项目中：

```html
<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Bento Grid 暗夜科技风模板</title>
  <style>
    :root {
      --bg-canvas: #070D19;
      --bg-card: #0F172A;
      --border-subtle: rgba(255, 255, 255, 0.08);
      --border-hover: rgba(34, 211, 238, 0.4);
      --accent-cyan: #22D3EE;
      --accent-coral: #FF6B35;
      --text-primary: #F8FAFC;
      --text-muted: #94A3B8;
      --radius-outer: 24px;
      --pad-card: 16px;
      /* 同心圆角公式：24 - 16 = 8px */
      --radius-inner: calc(var(--radius-outer) - var(--pad-card));
    }

    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      min-height: 100vh;
      background:
        radial-gradient(circle at 20% 20%, rgba(34, 211, 238, 0.08), transparent 40%),
        radial-gradient(circle at 80% 80%, rgba(255, 107, 53, 0.07), transparent 40%),
        var(--bg-canvas);
      color: var(--text-primary);
      font-family: "Segoe UI", "Microsoft YaHei UI", system-ui, -apple-system, sans-serif;
      padding: 48px 24px;
      display: flex;
      justify-content: center;
      align-items: center;
    }

    .bento-grid {
      width: 100%;
      max-width: 1040px;
      display: grid;
      grid-template-columns: repeat(12, minmax(0, 1fr));
      gap: 16px;
    }

    .card {
      background: linear-gradient(155deg, rgba(15, 23, 42, 0.92), rgba(10, 18, 34, 0.96));
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-outer);
      padding: 24px;
      transition: border-color 0.2s ease, transform 0.2s ease;
    }
    .card:hover {
      border-color: var(--border-hover);
      transform: translateY(-2px);
    }

    .span-7 { grid-column: span 7; }
    .span-5 { grid-column: span 5; }
    .span-4 { grid-column: span 4; }
    .span-8 { grid-column: span 8; }

    h2 { font-size: 22px; font-weight: 800; margin-bottom: 8px; }
    p { font-size: 14px; color: var(--text-muted); line-height: 1.6; }

    .metric {
      font-size: 44px;
      font-weight: 900;
      font-variant-numeric: tabular-nums;
      letter-spacing: -0.03em;
      background: linear-gradient(90deg, #FFFFFF, var(--accent-cyan));
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      margin: 10px 0 6px;
    }

    .inner-box {
      margin-top: 16px;
      padding: 14px;
      border-radius: var(--radius-inner);
      background: rgba(255, 255, 255, 0.03);
      border: 1px solid rgba(255, 255, 255, 0.06);
      font-family: Consolas, monospace;
      font-size: 13px;
      color: #BAE6FD;
    }

    @media (max-width: 768px) {
      .span-7, .span-5, .span-4, .span-8 { grid-column: span 12; }
    }
  </style>
</head>
<body>
  <main class="bento-grid">
    <section class="card span-7">
      <h2>用 12 列不对称网格，告别呆板后台</h2>
      <p>大卡片承接核心视觉与折线数据，小卡片放高对比关键指标，一眼分出主次。</p>
      <div class="inner-box">&gt; grid-template-columns: repeat(12, 1fr);</div>
    </section>

    <section class="card span-5">
      <div class="metric">99.98%</div>
      <p>数字启用 tabular-nums 等宽对齐，实时跳动不抖动。</p>
    </section>

    <section class="card span-4">
      <h2>同心圆角公式</h2>
      <p>外圆角 24px − 内边距 16px = 内圆角 8px，嵌套丝滑贴合。</p>
    </section>

    <section class="card span-8">
      <h2>开箱即用的网格底座</h2>
      <p>可直接复用于个人作品集、独立 SaaS 官网与 AI Agent 控制台，零外部依赖。</p>
    </section>
  </main>
</body>
</html>
```
