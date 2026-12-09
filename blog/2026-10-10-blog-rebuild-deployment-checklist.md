---
slug: blog-rebuild-deployment-checklist
title: 一次技术博客改造上线全记录：清理欠账 + 自动部署 + 避坑清单
description: 改主题只是面子，真正让一个老项目重新「能看、能上线」靠的是一堆不起眼的工程清理。复盘一次完整的 Docusaurus 博客改造与自动部署全流程，附可直接复用的上线检查清单。
date: 2026-10-10T18:00
authors: [znakoa]
tags: [更新, 日志]
---

改主题只是漂亮面子，真正让一个老项目重新“能看、能上线”，靠的是一堆不起眼的工程整理。这篇文章复盘一次完整的站点改造 + 上线全流程，文末附一份可直接复用的检查清单。

{/* truncate */}

## 一、先摸清家底，别急着动手

接手第一步不是写代码，是读项目。三个动作：

1. **读 `docusaurus.config.ts`**：发现 `url` 还是模板占位符 `your-docusaurus-site.example.com`，导致 sitemap、canonical、OG 图全部指向错误域名。
2. **读 `package.json`**：发现 `package-lock.json` 和 `pnpm-lock.yaml` 两个锁文件并存，CI 却只走 pnpm。
3. **读 Git 状态和部署分支**：发现废弃组件、模板页、无人引用的图片等一堆死文件。

这些都不是会崩的问题，但每一个都在悄悄拉低站点的专业度。

## 二、修掉会“破相”的 Markdown 病

真正会让页面渲染错乱的，是四类内容 bug：

- `## ## 8. xxx` **双井号标题**（连续 5 处）——批量误替换留下的。
- 裸的 `# 查看被锁定版本`——本是一条 bash 注释，没包进代码块，被渲染成了页面里**多余的一级标题**。
- 第 32 题缺 `##`——内容在，但**不进目录**。
- `<details>` 块带 3 空格缩进——Docusaurus 识别不了 `summary`，生成空 `<p>` 和游离 `</p>`，构建每轮都报 HTML 嵌套警告。

验证手段就一句：**看构建时有没有 SSG warning**，目标是把构建做到“零警告”。

## 三、清理与提速

- 删掉废弃组件、模板页、孤立图片（省下约 200KB 静态资源）。
- 删掉多余的 `package-lock.json`（742KB）。
- 把声明了却没启用的 `@docusaurus/faster` 真正用起来：`future.faster: true`。
- 清掉 `tags.yml` 里四个模板标签。

## 四、部署链路，一条龙自动跑

站点发布靠 GitHub Actions：`push main` → pnpm 9 + Node 22 构建 → `peaceiris/actions-gh-pages` 把 `build/` 推到 `gh-pages` 分支 → 自定义域名 CNAME 生效，全程不用碰服务器。

**怎么确认“真上线了”？** 每次 push 后轮询 `gh-pages` 分支，等出现 `deploy: <提交哈希>` 的提交，再核对产物里的新页面是否都在。

## 五、上线时撞上的“非技术”问题

代码没问题、构建也过了，最后卡在 `git push`——`github.com:443` 连接被重置。查了一圈发现本机开着 10808 端口的代理，git 却没配置。一行搞定：

```bash
git -c http.proxy=http://127.0.0.1:10808 push origin main
```

用 `-c` 临时参数，**不污染全局配置**。

## 结语：附一张“改造上线”检查清单

1. `url` 换成真实域名，`baseUrl` 正确。
2. 锁文件只留一份（走 pnpm 就删 `package-lock.json`）。
3. 全局搜死代码、模板页、孤立资源。
4. 标题层级（`##` / `###`）和代码围栏成对、不缩进。
5. 构建零警告、`typecheck` 通过。
6. 亮暗双模在真机各看一眼。
7. push 后轮询部署分支确认落地。

站点改造没有玄学，就是把这些小事一件件做完。
