---
slug: gemini-banana-burst-dom-physics
title: 拆解 Gemini 爆香蕉彩蛋：纯 DOM 物理堆叠怎么不卡？
description: 点一下 Gemini 首页香蕉就爆出满屏堆叠还不卡？实测扒开源码发现页面 0 个 Canvas！拆解 Google 前端「纯 DOM + 2D 物理模拟」的完整架构、6 款素材彩蛋、4 个硬核性能优化及复刻思路。
date: 2026-12-09T16:57
authors: [znakoa]
tags: [前端, AI, 设计]
image: ./cover.jpg
---

最近打开 Google Gemini 主页（`gemini.google.com/app`），收起左侧边栏，会看到一个叫 **「Nano Banana 3 来了」** 的零态拼贴页。点一下左侧的香蕉贴纸，就会爆出一堆带重力和旋转的香蕉落到底部碰撞堆叠，连点几十个依然丝滑不卡顿——实测扒开 DOM 才发现，整个页面里 `<canvas>` 的数量竟然是 `0`。

![Gemini 爆香蕉纯 DOM 物理堆叠架构封面](./cover.jpg)

{/* truncate */}

看到这种物理喷射 + 刚体堆叠效果，大多数前端第一反应都会猜：“这肯定是 `<canvas>` + Matter.js，或者 WebGL 粒子系统做的吧？”

实际打开页面把 DOM 扒了一遍后，结果很反常识：**整个页面没有 `<canvas>`、没有 WebGL、没有 SVG，甚至没有 Lottie。**

Google 前端团队是用 **「纯 DOM 节点 + JS 2D 刚体物理循环 + 逐帧 CSS 3D Transform」** 硬生生做出来的，而且在细节里藏了 4 个非常值得前端开发者抄作业的性能优化技巧。

## 一、 扒开 DOM：零 Canvas 的真实层级结构

先看触发器和渲染层，整个架构非常克制、干净：

1. **触发源（Angular 贴纸组件）**：
   页面拼贴容器 `<zero-state-takeover-collage>` 里，左侧香蕉本身是一个按钮：
   ```html
   <button
     zero-state-takeover-sticker
     class="collage-sticker is-burst-pile-sticker"
     data-sticker-id="bananas"
     data-burst-pile="true">
     <span class="item-float">
       <img class="sticker-image" draggable="false" src="...bananas.webp" />
     </span>
   </button>
   ```

2. **物理堆叠覆盖层（Portal 挂载）**：
   点击后，组件会在 `.chat-container` 中挂出一个全屏绝对定位层：
   `<div class="burst-pile-layer" data-takeover-collage-portal="pile">`
   核心样式是 `position: absolute; inset: 0; overflow: hidden; pointer-events: none; z-index: 0;`。

3. **每根香蕉都是独立 DOM 节点**：
   每点一次，大约喷出 **8 个** `<div class="burst-pile-body">` 节点，内部嵌套了三层：
   ```html
   <div class="burst-pile-body" style="position: absolute; top: 0; left: 0;">
     <span class="burst-body-pop">
       <!-- 随机水平镜像，低成本制造视觉差异 -->
       <span style="transform: scaleX(-1);">
         <img decoding="async" draggable="false" src="...webp" />
       </span>
     </span>
   </div>
   ```

**为什么在几十个物理刚体的场景下，Google 宁愿用纯 DOM 也不用 Canvas？**

从工程权衡看，至少有 3 个实在好处：

* **免 DPR 适配与清晰度红利**：高分屏（Retina / 4K）下 DOM `<img>` 原生锐利，不需要自己折腾 Canvas 缩放、清屏重绘和图像抗锯齿；
* **直接白嫖浏览器图片管线**：原生享受 HTTP 缓存、WebP 硬解和异步解码；
* **极低侵入性**：只需要一个 `pointer-events: none` 的覆盖层贴在现有 Angular 页面上，落在地上的香蕉既不遮挡输入框交互，也不破坏原本的层叠与布局逻辑。

## 二、 6 张静态 WebP 玩出花，还藏了隐藏款彩蛋

这些看起来立体感很强的香蕉，既不是 3D 模型，也不是雪碧图（Sprite Sheet），而是 **6 张托管在 `gstatic.com` 上的透明底 WebP 静态图**：

| 序号 | 素材文件名（前缀） | 外观形态 | 实测出现频率（45 个样本） |
| :--- | :--- | :--- | :--- |
| 1 | `banana-single` | 整根香蕉 | 15 次（主力） |
| 2 | `bananas` | 一串香蕉 | 11 次（主力） |
| 3 | `banana-peeled` | 剥皮香蕉肉 | 7 次 |
| 4 | `banana-slice` | 圆形香蕉切片 | 7 次 |
| 5 | `banana-half-peeled` | 剥了一半的香蕉 | 4 次 |
| 6 | `banana-split` | **香蕉船圣代** | **1 次（稀有彩蛋）** |

仅靠这 6 张图，怎么做到满屏堆叠还不显得呆板重复？答案是两个极低成本的随机化手法：

* **随机尺寸缩放**：实测同一批香蕉节点的宽度在 `43px ~ 150px` 之间大幅波动；
* **随机水平镜像**：部分节点内层套一层 `transform: scaleX(-1)`，视觉素材量瞬间翻倍；
* **极低概率稀有款**：连点几十次突然滚出一份「香蕉船圣代」，直接把普通微交互做成了带情绪价值的小盲盒。

## 三、 物理引擎怎么驱动 DOM？抓几帧实时数据就懂了

很多人担心 DOM 做物理动画会抖动或不同步，直接看实测捕获的**同一个 `.burst-pile-body` 节点**从喷出到落地的三帧行内样式变化：

```css
/* 点击后约 50ms（高速下落旋转中） */
will-change: transform;
transform: translate3d(317.28px, 640.93px, 0px) rotate(-0.3469rad);

/* 点击后约 170ms（继续下落、角速度变化） */
will-change: transform;
transform: translate3d(374.06px, 759.37px, 0px) rotate(-0.4576rad);

/* 落地碰撞静止后（约 1670ms） */
will-change: auto;
transform: translate3d(445.38px, 882.84px, 0px) rotate(0.2305rad);
```

看到 `translate3d(...px, ...px, 0px)` 和弧度制 `rotate(...rad)`，整套机制就完全透明了：

* **物理层（纯 JS 内存计算）**：在 `requestAnimationFrame` 循环中运行 2D 刚体物理模拟——计算初始喷射速度、重力、容器底边与左右墙壁反弹、刚体间的碰撞堆叠及旋转角度（单位直接是物理引擎常用的弧度 `rad`）。
* **渲染层（极薄的 DOM 同步器）**：每一帧只做一件事——遍历当前处于活跃状态的刚体，把 `(x, y, angle)` 刷进对应 DOM 元素的 `style.transform`，完全不碰 `top / left / width / height` 等触发重排的属性。

*(说明：实测环境未直接读取混淆后的 JS 包源码，因此无法确认底层物理求解器是自研轻量 2D 刚体还是打包了 Matter.js 等成熟库；但从弧度位姿、刚体堆叠及休眠切换的行为特征来看，架构形态已经完全明确。)*

## 四、 最值得抄作业的 4 个性能优化细节

如果只是“物理引擎 + DOM 同步”，写粗糙了照样掉帧。Google 前端在这里塞了 **4 个教科书级的渲染优化**，每一条都是中高级前端性能实践里的典型范例：

### 1. 动态开关 `will-change`：动时上 GPU，静止立刻释放显存

这是最惊艳的一处细节。仔细看上一节抓到的三帧数据：

* 香蕉还在空中下落、碰撞时，节点带有 `will-change: transform`，提示浏览器提前提升为独立 GPU 合成层；
* **一旦物理刚体进入静止休眠（settled），节点立刻被切回 `will-change: auto`！**

为什么不能给页面一堆元素写死 `will-change: transform`？因为每个常驻合成层都会白占显存，元素一多反而引发层爆炸和卡顿。**按运动生命周期动态开启/回收 `will-change`**，这就是标准大厂解法。

### 2. CSS Containment：把重排重绘锁死在局部子树

* 外层容器 `.burst-pile-layer` 设置了 `contain: layout style paint`；
* 每个香蕉刚体 `.burst-pile-body` 设置了 `contain: size layout style`。

这相当于明确告诉浏览器排版引擎：“这几十个香蕉的样式和尺寸变化绝不会影响页面外部布局”，大幅削减每帧样式计算和绘制区域检测的开销。

### 3. `decoding="async"`：图片解码不卡主线程

每个新生成的 `<img>` 都带上了 `decoding="async"`。当用户疯狂连点香蕉、瞬间往 DOM 里塞进几十张 WebP 图片时，浏览器可以在后台线程异步解码图片像素，避免主线程 `rAF` 掉帧。

### 4. 双层 DOM 解耦“入场弹跳”与“物理位移”

外层 `.burst-pile-body` 只管物理引擎的 `translate3d + rotate`，内层 `.burst-body-pop` 单独承载刚喷出来时的缩放弹出动画。

两套动画分属不同 DOM 节点的 `transform`，互不覆盖、不用在 JS 里手动拼接矩阵，代码复杂度瞬间砍半。

## 五、 30 行核心骨架：在自己项目里复刻同款效果

如果想在活动页、官网彩蛋或个人博客里复刻一个完全一致的效果，用 **`Matter.js` + 绝对定位 DOM** 不到半小时就能跑通，核心思路就是把上面那 4 个优化全带上：

```javascript
import Matter from 'matter-js';

// 1. 开启刚体休眠机制（静止后不再消耗算力与显存）
const engine = Matter.Engine.create({ enableSleeping: true });
const pairs = []; // 保存 { body, el } 映射

function spawnBanana(x, y, size, imgUrl) {
  const el = document.createElement('div');
  el.style.cssText = `
    position: absolute; top: 0; left: 0;
    width: ${size}px; height: ${size}px;
    contain: size layout style;
    will-change: transform;
    pointer-events: none;
  `;
  el.innerHTML = `<img decoding="async" src="${imgUrl}" style="width:100%;height:100%;object-fit:contain;">`;
  pileLayer.appendChild(el);

  const body = Matter.Bodies.circle(x, y, size * 0.42, {
    restitution: 0.35, // 弹性
    friction: 0.4,
  });

  // 给一个向右上/随机方向喷射的初速度
  Matter.Body.setVelocity(body, {
    x: (Math.random() - 0.3) * 14,
    y: -8 - Math.random() * 8,
  });

  // 2. 监听休眠事件：静止立刻回收 GPU 合成层，醒来再开启
  Matter.Events.on(body, 'sleepStart', () => (el.style.willChange = 'auto'));
  Matter.Events.on(body, 'sleepEnd', () => (el.style.willChange = 'transform'));

  Matter.Composite.add(engine.world, body);
  pairs.push({ body, el, half: size / 2 });
}

// 3. 每帧只同步仍在运动（未休眠）的刚体
(function loop() {
  Matter.Engine.update(engine, 1000 / 60);
  for (const { body, el, half } of pairs) {
    if (body.isSleeping) continue;
    const x = (body.position.x - half).toFixed(2);
    const y = (body.position.y - half).toFixed(2);
    el.style.transform = `translate3d(${x}px, ${y}px, 0) rotate(${body.angle.toFixed(4)}rad)`;
  }
  requestAnimationFrame(loop);
})();
```

## 总结

拆完这个彩蛋，最大的感触其实是：**真正成熟的前端工程，从来不是一上来就炫技上重型 Canvas/WebGL，而是在“几十个刚体 + 贴图交互”这个精确量级里，选最顺手的 DOM 渲染，再用 `will-change` 动态回收、`contain` 隔离、休眠剪枝和异步解码把性能压榨到极致。**
