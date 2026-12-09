---
slug: github-blog-auto-deploy-agent-skill
title: 告别“写完文章懒得发博客”！GitHub 自动构建 + 手写一个 Agent Skill，定稿自动弹提示一键推送上线
description: 很多开发者搭完个人博客就吃灰，不是没得写，而是同步和发布的摩擦力太大。本文复盘一套可复刻的真实工作流：Docusaurus + GitHub Actions 零成本自动构建，再结合 AGENTS.md、Agent Skill 与零依赖静态校验脚本，实现写完定稿自动弹出确认并一键推送上线。
date: 2026-12-09T15:10
authors: [znakoa]
tags: [AI, 开源, 前端]
---

很多开发者搭完个人博客就吃灰，往往不是没东西可写，而是同步和发布的摩擦力太大。这篇文章完整复盘一套已经跑通的自动化工作流：用 Docusaurus + GitHub Actions 实现零成本自动构建，再用 `AGENTS.md` + Agent Skill + 零依赖静态校验脚本，把文章同步压缩到一次确认、10 秒上线。

{/* truncate */}

很多前端、后端和 AI 开发工程师都有过同一个“烂尾项目”——个人技术博客。

兴致勃勃花一个周末搭好框架、买域名、调主题，结果写了三篇就彻底吃灰。

复盘原因，往往不是没有东西可写，而是**“写完内容到上线博客的摩擦力太大了”**：平时写完技术文章或笔记后，还要手动切到博客仓库、按日期和英文 slug 建文件、手填 YAML Frontmatter、删掉其他平台专属排版与引导语、改掉容易让构建报错的语法、本地跑半天构建，最后再敲一串 `git add / commit / push`。

每次同步都要折腾十来分钟，几次下来就彻底放弃了。

于是我干脆把整套链路彻底重构了一遍，跑通了一套 **“GitHub 自动构建 + Agent Skill 自动触发二次确认 + 静态排雷一键上线”** 的工程闭环：

1. **零成本托管与自动构建**：博客跑在 GitHub Pages，只要 `main` 分支有新提交，GitHub Actions 自动打包上线；
2. **定稿自动弹出确认**：在写作目录写完一篇文章，AI 会自动激活专属 Skill，整理好博客标题、摘要、标签和清洗预览，向我发起二次确认；
3. **点一下“确认同步”，10 秒上线**：自动完成格式清洗、跑完毫秒级静态校验脚本防 CI 翻车，精准只提交目标文件并推到 `origin/main`。

下面把整套架构的**真实配置、踩过的 3 个关键设计坑以及核心代码**完整摊开，任何前后端和 AI 开发者都能直接复刻。

## 一、第一层基建：Docusaurus + GitHub Actions 零成本自动构建

博客本身采用 **Docusaurus 3 + React 19 + TypeScript**（开启了 `@docusaurus/faster` 基于 SWC 的极速构建，外加中英文离线本地搜索插件），源码托管在 `<username>.github.io` 仓库并绑定自定义域名（在 `static/CNAME` 里写一行域名即可）。

要做到“只管推 Markdown，剩下全交给云端”，核心就是 `.github/workflows/main.yml` 这份不到 40 行的自动构建部署脚本：

```yaml
name: CI Github Pages
on:
  push:
    branches:
      - main

jobs:
  build-and-deploy:
    runs-on: ubuntu-latest
    permissions:
      contents: write
    steps:
      - name: Checkout
        uses: actions/checkout@v5

      - name: Install pnpm
        run: npm install -g pnpm@9

      - name: Setup Node.js and pnpm cache
        uses: actions/setup-node@v6
        with:
          node-version: '22'
          cache: 'pnpm'

      - name: Install and Build
        run: |
          pnpm install
          pnpm run build

      - name: Deploy
        uses: peaceiris/actions-gh-pages@v4
        with:
          github_token: ${{ secrets.GITHUB_TOKEN }}
          publish_dir: ./build
```

这套流水线有两个很香的细节：

- **自带 `pnpm` 依赖缓存** + **SWC 加速编译**，推完代码大约 1 分钟线上就会刷新；
- 借助 `peaceiris/actions-gh-pages@v4`，不需要手动维护构建产物分支，每次提交源码就会自动覆盖部署到 `gh-pages`。

## 二、第二层核心：写一个会自动触发的同步 Skill，我踩过的 3 个真实设计坑

有了自动构建之后，最关键的一步就是给 AI 写一个专属 Skill（命名 **`wechat-to-blog-sync`**）。

在真正落地和调试的过程中，我踩过并修正了 **3 个非常典型、写 Agent Skill 必遇的设计问题**：

### 坑 1：装在全局目录太宽泛 → 必须精准隔离在写作工作区

最开始我把 Skill 装在用户全局目录（`~/.agents/skills/`），但马上发现一个问题：平时写业务代码、做其他项目文档时，完全不需要加载博客同步技能，既占上下文又可能误触发。

**最终解法**：把 Skill 移回**专属写作目录**下的 `.agents/skills/wechat-to-blog-sync/`，并清理全局副本——只在写作目录打开对话时才自动发现和生效，边界极其干净。

### 坑 2：只写 `SKILL.md` 容易“漏触发” → 必须用 `AGENTS.md` 上强制触发锁

现代 Agent 的 Skill 普遍采用 **Progressive Disclosure（渐进式披露）** 机制：默认只把 Skill 的 `name` 和 `description` 注入上下文，由模型按需决定是否激活。

如果希望“**只要定稿就 100% 弹窗提醒二次确认，绝不遗漏**”，单靠 `SKILL.md` 还不够，必须在写作目录根目录配合一份常驻规则文件 **`AGENTS.md`**。

最终沉淀下来的 **三件套目录结构** 非常清爽：

```text
writing-workspace/
├── AGENTS.md                                # 1. 常驻规则：强制激活 + 强制二次确认
└── .agents/
    └── skills/
        └── wechat-to-blog-sync/
            ├── SKILL.md                     # 2. 6 步标准化执行 SOP
            └── scripts/
                └── validate_post.mjs        # 3. 零依赖毫秒级静态校验脚本
```

`AGENTS.md` 核心规则非常直白（不到 10 行，却能 100% 锁死行为）：

```markdown
# 写作工作区规则

## 文章定稿后强制二次确认同步博客

每当在本目录完成一篇推文/文章的撰写、改写或定稿后，必须无条件执行：
1. 强制激活 Skill：读取并按 `.agents/skills/wechat-to-blog-sync/SKILL.md` 执行。
2. 强制发起二次确认：交付成稿时，先展示博客同步预览（目标文件名、标题、摘要、标签、待清理区块），明确询问是否同步并推送线上。
3. 禁止跳过确认：未经用户明确同意，严禁向博客仓库写入文件、执行 git commit 或 git push。
4. 同意后自动闭环：确认后自动轻度清洗格式、运行静态校验脚本，并推送至 origin/main 触发上线。
```

### 坑 3：为了省时间跳过本地 `build`，怎么防止推上去 CI 飘红？

每次同步文章如果在本地跑完整 `pnpm run build`，要等几十秒太影响心流；但如果直接 `git push` 交给 GitHub Actions，一旦出现一个 MDX 3 语法错误或 YAML 冒号没加引号，几分钟后才会收到 CI 构建失败通知。

**最终解法**：在 Skill 里自带一个不到 300 行的**零依赖 Node.js 静态校验脚本 `validate_post.mjs`**，推送前跑一遍只要 **几十毫秒**，直接把 95% 的 CI 翻车雷区挡在本地：

- **编码与 Frontmatter 排雷**：检查 UTF-8 BOM 头、必填字段、日期格式，特别拦截**标题/摘要里含英文冒号 `: ` 却没加双引号**的经典 YAML 报错；
- **全库一致性校验**：自动遍历整个 `blog/` 目录做 `slug` 去重，并读取 `authors.yml` 和 `tags.yml` 校验作者与标签是否已注册；
- **MDX 3 语法排雷**：自动跳过代码块与行内代码，精准拦截正文里的 HTML 注释（`<!-- -->` 在 MDX 3 会直接挂掉）、未转义的 `<` 后接数字或等号（比如裸写 `<100ms`、`<=`），以及未闭合代码块；
- **平台残留与防盗链拦截**：检测微信图床防盗链外链图片（外链到博客必然裂图），并扫描忘记清干净的平台引导语、发布包头部元信息与互动套话。

```javascript
// validate_post.mjs 核心排雷片段（零外部依赖，纯 Node.js）
if (raw.charCodeAt(0) === 0xfeff) {
  errors.push('File starts with UTF-8 BOM.');
}
if (outsideCode.includes('<!--')) {
  errors.push('HTML comment "<!--" is invalid in MDX 3.');
}
if (/(?<!\\)<\s*(\d|=)/.test(outsideCode)) {
  errors.push('Unescaped "<" before number/operator breaks MDX 3 parsing.');
}
if (line.includes('mmbiz.qpic.cn')) {
  errors.push('Detected WeChat CDN hotlink URL (mmbiz.qpic.cn).');
}
```

## 三、`SKILL.md` 里的 6 步安全发布编排

在 `SKILL.md` 里，把整个同步过程拆成 6 个确定性极高的步骤，**把“人机二次确认”和“Git 安全护栏”全部写死**：

1. **内存中规划元数据（先不写盘）**：自动复用日期与英文 `slug`，提取推荐标题与摘要，对照博客 `tags.yml` 匹配已有标签。
2. **强制二次确认（4 选 1 交互门禁）**：先展示同步预览，明确提供 4 个选项——确认同步并推送线上、仅生成本地文章、调整元数据后再同步、或暂不同步。
3. **轻度去平台化清洗**：保留正文逻辑、表格与代码，剥离顶部发布包元信息与文末引流话术，补齐标准 Frontmatter 与 `{/* truncate */}` 摘要截断标记。
4. **毫秒级静态校验**：执行 `node validate_post.mjs <文章路径>`，有任何 `ERROR` 必须修复至退出码 `0` 才放行。
5. **精准 Git 提交与推送**：
   - 校验当前必须在 `main` 分支（不在就直接停止，绝不强切）；
   - **严禁 `git add -A`**，只精准暂存本次新文章（及有变动的 `tags.yml` / 配图），避免误交仓库里其他未完成改动；
   - 遇到远程领先先 `git pull --rebase --autostash origin main`，有冲突立即停止交还人工，绝不强推。
6. **自动汇报结果**：输出本地文件路径、Commit 短 SHA、预计线上文章链接以及 GitHub Actions 构建进度页。

## 小结

搭完这套工作流之后，最直观的感受是**写作者的心智负担彻底清空了**。

以前写完一篇文章还要提醒自己“别忘了改格式传博客”，现在文章刚定稿，AI 就会自动弹出同步预览清单——看一眼标题和标签没问题，点一下确认，十几秒后 GitHub Actions 就把博客自动更新上线了。

这种 **「`AGENTS.md` 强制触发 + `SKILL.md` 编排 SOP + 零依赖脚本静态兜底 + 人机二次确认」** 的模式，同样可以直接套用到自动生成 Changelog、开源发版检查、跨平台内容同步等各种重复研发流程中。
