---
slug: domain-coded-docusaurus-theme
title: 我的博客改版记：用「分色归档」体系，把 Docusaurus 主题做出辨识度
description: 一个技术博客最怕打开跟初始模板几乎一个样。复盘用「索书号 / Domain-coded」分色体系重构 Docusaurus 主题的完整过程：为什么要分色、如何通过 CSS 变量和 clientModules 落地，以及踩过的坑。
date: 2026-10-10T15:00
authors: [znakoa]
tags: [设计, 前端]
---

一个技术博客最怕的是什么？不是内容少，而是打开一看跟 Docusaurus 初始模板几乎一个样。这篇文章复盘如何用「索书号 / Domain-coded」分色体系重构技术笔记主题：为什么要分色、怎么落地、踩了哪些坑。

{/* truncate */}

## 一、设计出发点的转变：颜色不是装饰，是导航

原主题是七个高饱和糖果色同时出现、硬边框实色投影、卡片还带轻微旋转。乍一看挺有“设计感”，但信息一多就吵。

这个知识库包含多个前端主题（JS / Vue / React / Node / 小程序 / 工程化）加手写题。读者真正的问题是：**“我读到哪一章了？”“怎么在 6 个主题里快速定位？”**

于是我做了一个决定：**让颜色承担导航职责，而不是装饰职责。** 每个主题分配一个低饱和色位：

- JavaScript 蓝 `#3B5BA5` · Vue 青 `#2F7F76` · React 紫 `#6B5493`
- Node 橄榄 `#6E7B3E` · 小程序 橙 `#A6603A` · 工程化 石板 `#4A5A6A`
- 手写题 酒红 `#8E3B4A` · 随记 蓝灰 `#5D7285`

这一个色位，贯穿侧栏方标、正文左缘“书脊”、标题左标、代码块左轨、表头、折叠答案抽屉、页内索引。于是“这是哪一章”这件事，在导航栏里就被颜色交代了。

## 二、落地第一步：把颜色收敛成令牌

Docusaurus 的主题全在 `src/css/custom.css`。我的做法是先定义一套语义变量（`--sc-*`），亮色一套、暗色一套，再映射到 Docusaurus 的 `--ifm-*`：

```css
:root {
  --sc-paper: #fbfbfa;
  --sc-ink: #1a1c1f;
  --sc-shelf: var(--sc-shelf-l, #3b5ba5);
  --ifm-color-primary: var(--sc-shelf);
  --ifm-font-family-base: "Noto Sans SC", "PingFang SC", "Microsoft YaHei", sans-serif;
}
[data-theme="dark"] {
  --sc-paper: #14161a;
  --sc-ink: #e6e8ea;
  --sc-shelf: var(--sc-shelf-d, #8fa8e0);
}
```

关键点：**正文里不要出现写死的色值，全部走变量。** 这样亮暗双模只需要切一层变量，不需要重写任何组件样式。

## 三、落地第二步：让颜色“跟着路由走”

侧栏色点是静态的，但正文那个“书脊”颜色要跟当前文档的主题一致。Docusaurus 支持 `clientModules` 钩子，用 `onRouteDidUpdate` 按路由把色位写进 `<html>`：

```js
// src/clientModules/shelfHue.js
const SHELF = [
  [/basics-javascript/i, '#3b5ba5', '#8fa8e0'],
  [/basics-vue/i, '#2f7f76', '#79c3b7'],
  // ... 每个主题一条
];
export function onRouteDidUpdate({ location }) {
  const hit = SHELF.find(([re]) => re.test(location.pathname));
  const [light, dark] = hit ? [hit[1], hit[2]] : DEFAULT;
  document.documentElement.style.setProperty('--sc-shelf-l', light);
  document.documentElement.style.setProperty('--sc-shelf-d', dark);
}
```

为什么要拆成 `-l` / `-d` 两支？因为如果直接写 `--sc-shelf`，会被内联样式覆盖，暗色切换就失效了。侧栏色点则用 front-matter 的 `sidebar_class_name` 静态着色——**JS 挂了也不影响导航可读性**，这是降级设计。

## 四、亮暗双模，三行配置

```ts
colorMode: {
  defaultMode: 'light',
  disableSwitch: false,            // 打开手动切换
  respectPrefersColorScheme: true, // 默认跟随系统
},
```

别忘了 Prism 代码高亮要亮暗各配一套（`theme` 和 `darkTheme`），否则代码块在暗色下会很刺眼。

## 五、踩过的三个坑

1. **`future.experimental_faster` 改名为 `future.faster`**：Docusaurus 3.10.2 会直接报错提示，一改就好。
2. **Google Fonts 的 `@import` 在大陆访问不稳定**：会拖慢首屏，换成系统 CJK 字体栈最省心（Noto Sans SC、PingFang、微软雅黑都在）。
3. **`<details>` 折叠块别乱缩进**：Chrome 会把 details 内容包进 `::details-content` 槽位，而 Docusaurus 需要正确识别 `<summary>` 才能渲染成对应组件。顶格写 `<details>` / `<summary>`，问题就没了。

## 结语

设计要克制。把这套主题的“大胆”只留给一个签名元素——贯穿文档区的色位；其余全部是发丝线、留白和一套可复用的令牌。改完再看，它终于不像模板了。
