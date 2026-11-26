# 前端技术栈、组件选型与资产委派规范（Stack, Components & Delegation）

> **铁律零：已有代码库先读 `package.json` 与样式入口；从零绿地项目才走下方自动选型矩阵；绝不闭眼手搓无障碍原语！**
> 动手写任何组件前，必须先检查项目根目录及目标包的 `package.json`、CSS 入口（Tailwind v3/v4、UnoCSS、CSS Modules）和已有 `components/ui/` 目录。已有成熟底座时 **100% 沿用现有框架（React / Vue / Svelte / Astro 等）并优先复用扩展 Variant**，严禁擅自换栈或引入冲突的第二套组件框架。

---

## 零、0→1 绿地项目底座自动选型矩阵（用户未指定技术栈时自动决策）

当在空目录新建项目且用户未指定前端技术栈、部署平台或后端绑定约束时，**禁止默认把重型应用糊成单文件 HTML，也禁止为一页静态报告硬装全套 SSR 框架**；按以下矩阵自动落定最合适、维护成本最低的工程底座，并在首轮架构说明中用一句话注明选型理由：

| 项目形态与核心特征 | 自动选定的最佳底座 | 选型理由与反模式边界 |
| --- | --- | --- |
| **单页分析报告 / 演示 Deck / 一次性交互教学微件** | **零构建现代 HTML + 原生 CSS（CSS 变量 + `@container`）+ 轻量 ESM** | 开箱即用、零构建负担；严禁为两张静态图或一页课件安装 500MB 重型框架 |
| **营销官网 / 作品集 / 知识图鉴 / 文档站（重 SEO、首屏速度与渐进增强）** | **Astro + Tailwind v4**（仅对局部强交互岛屿按需挂载 React） | 默认零冗余 JS、首屏极快、天然适配静态导出与离线阅读 |
| **交互型 Web 应用 / 后台管理 / 数据终端 / AI 工作台（SPA 或对接独立后端 API）** | **React + TypeScript + Vite + Tailwind v4** + `Base UI / Radix + shadcn/ui` | 冷启动与 HMR 秒开、无障碍与复杂工作台生态最完备、避开无谓的 SSR 水合复杂度 |
| **需 SEO + 服务端鉴权 / 后端路由一体的全栈 Web 应用** | **Next.js (App Router) + TypeScript + Tailwind v4** | 路由、服务端数据获取与全栈部署链路成熟 |
| **需读写本机文件或系统集成的跨平台桌面工具** | **Tauri**（优先轻内存）或 **Electron** + **React + TypeScript + Vite + Tailwind v4** | 自动配合下方 2.5 节桌面“去网页套壳感”护栏与系统原生字体栈 |

> **例外优先**：一旦用户提出明确部署或生态约束（如“用 Vue / Nuxt”、“部署到 Cloudflare Workers / 飞书妙搭”、“对接已有模板仓库”），无条件以用户约束为准，仅复用本手册的通用无障碍、响应式与工艺原则。

---

## 一、权威「UI 任务 → 组件库选型」映射表

AI 最常见的工程灾难是从零手搓 `<div>` 弹窗、自写点击外部关闭、手搓 Toast 或手绘 SVG 图标路径——必然丢失焦点陷阱（Focus Trap）、键盘导航（Esc/Arrow）、屏幕阅读器 ARIA 属性与边缘碰撞翻转。按以下映射选型：

| UI 工程任务 | 推荐首选栈（按项目生态匹配） | 绝对禁止的反模式 |
| --- | --- | --- |
| **无样式无障碍原语**<br>（Dialog / Popover / Select / Menu / Tabs / Tooltip） | **`Base UI`** (`@base-ui/react`) 或 **`Radix UI`** + **`shadcn/ui`**（定制项目语义 Variant） | 用裸 `<div>` 手搓下拉菜单、手写 `document.addEventListener('click')` 关弹窗、丢弃键盘焦点管理 |
| **全局命令面板（⌘K / Ctrl+K）** | **`cmdk`** | 自己手写输入框 + 全局 `keydown` 拼凑半残搜索弹窗 |
| **通知 Toast / 移动底部抽屉 / 验证码输入** | **`Sonner`**（Toast）/ **`Vaul`**（Bottom Sheet）/ **`input-otp`** | 用阻塞 Modal 充当轻量通知；用居中弹窗替代移动端底部手势抽屉 |
| **UI 图标体系** | **`Lucide`** / **`Tabler Outline`** / **`Hugeicons`**（单项目严格锁定 1 套与统一描边宽） | **严禁手搓 `<svg><path d="..."/></svg>` 画常规 UI 图标！** 禁混用线性与实心图标；装饰图标必加 `aria-hidden="true"`，纯图标按钮必加 `aria-label` |
| **动效与数字翻滚** | 简单 hover/色变用**原生 CSS**；物理弹簧/手势/布局过渡用 **`Motion`**（`motion/react`）；实时数字变化用 **`NumberFlow`**；按需高质量动效源码可参考 `cult-ui` / `React Bits` | 用 React 频繁 `setState` 模拟数字滚动；为简单 hover 引入重型动画库 |
| **可拖拽分栏工作台 / 拖拽排序** | **`react-resizable-panels`**（分栏） / **`dnd-kit`** 或 `@atlaskit/pragmatic-drag-and-drop`（排序） | 手写 `mousedown` + `mousemove` 脆性拖拽分割条（无键盘无障碍且丢边界保护） |
| **长列表与高吞吐日志虚拟化** | **`Virtuoso`**（或 `@tanstack/react-virtual` / `@legendapp/list`） | 直接 `.map()` 全量渲染 1,000+ 行 DOM 导致滚动掉帧与内存暴涨 |
| **数据可视化图表** | 常规看板/业务分析用 **`Recharts`** 或 **`ECharts`**；高频实时流式曲线用 **`Liveline`**；编辑型报告支持语义 HTML/SVG 图表 | 无刻度、无真实比例尺的纯装饰假图表 |
| **轻量状态 / 样式变体 / 暗色切换** | **`Zustand`** / **`clsx` + `cva`** / **`next-themes`** | 3 层嵌套三元表达式拼接巨长 `className`；手写闪烁（FOUC）的暗色主题切换 |
| **代码 Diff 与文件树（AI / DevTools 工作台）** | **`@pierre/diffs`**（及 `@pierre/trees`） | 为纯 Diff 审阅强行嵌入沉重完整的 Monaco 编辑器拖垮首屏 |
| **精准计算型文本排版（可选高阶）** | **`@chenglou/pretext`**（气泡紧贴、图文绕排、精确多行测算） | 用硬编码字符数猜折行高度 |

> **已有成熟项目护栏**：在存量产品中新增弹窗、抽屉、表格或设置页前，**先 Grep 同类兄弟组件**复用既有的布局原语、间距与交互词汇，严禁在同一应用里制造割裂的“新旧两套风格”。

---

## 二、框架与平台踩坑硬护栏

以下均为一线生产项目真实踩坑沉淀，编写代码与评审时逐条核对：

### 2.1 Tailwind CSS v4 动态类名与 Token 铁律
- **严禁动态拼接类名**：Tailwind v4 通过静态文本扫描生成样式，`` className={`bg-${status}-500`} `` 或 `` `grid-cols-${n}` `` 会被直接 Purge 导致生产样式丢失！必须使用完整静态类名映射表（Record 字典）或语义 CSS 自定义属性。
- **单一 Token 真相源**：所有色值、圆角、字阶、Z-Index 收拢至 `@theme` 与 `:root` 语义变量（`tokens.css`），组件代码内严禁散落硬编码 hex（`#3b82f6`）与任意魔法值（`p-[13px]`、`text-[15.5px]`）。

### 2.2 原生 `<dialog>` Preflight 归零与 Top-Layer 冲突
- **Tailwind Preflight 清零陷阱**：Tailwind 的 CSS Reset 会对元素重置 `margin: 0`，直接破坏原生 `<dialog>` 的浏览器默认居中行为。使用原生 `<dialog>` 时必须显式补回：
  ```css
  dialog {
    margin: auto;
    max-width: min(92vw, 40rem);
  }
  ```
- **Top-Layer Portal 遮挡陷阱**：通过 `dialog.showModal()` 打开的模态框位于浏览器原生 **Top-Layer**，层级天然高于一切普通 `z-index`（哪怕 `z-[99999]`）。若页面同时使用挂载在 `document.body` 的第三方 Portal（如认证组件、Select/Datepicker/Combobox 下拉弹层），下拉框会被 `<dialog>` 彻底遮在背后甚至出现边框色二次淡化——必须将内部 Portal 显式挂载到当前 `<dialog>` 容器内，或全站统一采用同源弹层宿主（如 Radix/Base UI Dialog）。

### 2.3 Motion 库与 CSS `transition` 双重插值禁令
严禁对同一个元素的 `transform` 或 `opacity` 同时叠加 Tailwind `transition-all` / `transition-transform` 与 `Motion` 动画——浏览器 CSS 过渡会拦截并拖慢每一帧弹簧计算，导致明显卡顿与粘滞感。给 Motion 驱动的元素只保留非冲突属性过渡（如 `transition-colors`）。

### 2.4 工具栏与局部容器响应式：优先 `@container` 而非 `@media`
在带可折叠侧边栏、可拖拽分栏或右侧检查器的现代 Web 应用中，**组件可用宽度与浏览器视口宽度完全解耦**（1440px 屏幕下被挤在三栏里的主编辑区可能只有 680px 宽）。
- 对编辑器顶栏、筛选条、指标卡片使用 CSS 容器查询（Recordly 实战范式），告别脆弱的全局断点猜宽度：

```css
.editor-header-shell {
  container-name: editor-header;
  container-type: inline-size;
}

@container editor-header (max-width: 860px) {
  .header-action-label {
    display: none; /* 自动收敛为 36×36 图标按钮 + Tooltip */
  }
}
```

### 2.5 Electron / Tauri 桌面端“去网页套壳感”三件套 + 输入介质感知
构建桌面外壳应用或全屏专业工作台时，必须配置以下基础交互保护：
1. **防误选文字**：壳层导航、按钮、标签、工具栏与标题栏全局设置 `user-select: none`；仅正文阅读区、表格复制字段、代码块及 `input / textarea` 恢复 `user-select: text`。
2. **原生标题栏热区隔离**：自定义拖拽标题栏（`-webkit-app-region: drag`）内的所有可点按钮、输入框、Tab 必须显式声明 `-webkit-app-region: no-drag`，并适配 Window Controls Overlay（WCO）预留窗口按钮安全区。
3. **安静滚动条与悬停介质感知**：隐藏或极简化原生粗糙滚动条；用 `@media (any-hover: hover)` 隔离“悬停才显现的次级操作按钮”，避免在触屏平板/手机上操作彻底不可见：

```css
/* Tailwind v4 / 现代 CSS 介质感知 */
@custom-variant any-hover (@media (any-hover: hover));

/* 桌面端 hover 显现行操作；触屏设备直接保持可见 */
@media (any-hover: hover) {
  .row-actions { opacity: 0; transition: opacity 120ms ease-out; }
  .row-item:hover .row-actions,
  .row-item:focus-within .row-actions { opacity: 1; }
}
```

### 2.6 原生 Web Platform API 优先检索
面对弹窗、锚点定位浮层、平滑视图切换、子网格对齐、无障碍 OS 字号缩放等能力时，不要凭过时训练记忆手写重型 JS 补丁——联网可用时主动查询 Chrome/MDN 官方现代 Web 指南：
```bash
npx modern-web-guidance@latest search "<topic>"
```
优先评估原生 `<dialog>`、`popover`、CSS Anchor Positioning、`subgrid`、`@container`、View Transitions 与 `:has()` 的目标浏览器兼容性。

---

## 三、垂直可视化与本地资产委派路由（Delegation Routing）

面对图表、技术架构图、3D 模型、定制配图与产品视频，按以下明确边界路由，**绝不用低质量手搓凑数**：

### 3.1 数据可视化：三态任务路由 + 单色系纪律（Lieflat Charts）
选图表前先问阅读任务是什么，严禁清一色套用默认花哨柱状图：
- **`Lupi`（编辑叙事型）**：用于深度调研报告、复盘长文——细线、点阵、真实单位标注、直接落在线旁的编辑旁注，讲述数据背后的因果故事；
- **`Glance`（快速判断型）**：用于 Dashboard、周报与高管看板——粗柱、大字号核心数字、按数值强排序、直接标值省去来回对照坐标轴；
- **`Basics`（标准对照型）**：用于常规趋势与对比——熟悉轮廓、可数刻度与极淡发丝参考线。
- **单色系保底铁律**：以黑白灰（Mono）为底，同屏或同组图表最多选用 **1 套克制强调色族**（如编辑红、青瓷蓝或复古金）高亮关键序列，**严禁混用多套彩虹色系**。

### 3.2 技术架构图 / 流程图 SVG（bybit/svg-diagram 硬规则）
需要绘制高信息密度、可放大不失真的技术架构图或系统数据流图时（区别于 UI 小图标）：
- **落笔前 CJK 字符宽度预计算**：中文按每字 `1.0 × font-size`、拉丁字符按 `0.58–0.62 × font-size` 提前算清文本宽度并动态推导节点框宽高，杜绝中文溢出或裁切；显式声明中文字体栈（`"PingFang SC", "Noto Sans CJK SC", "Noto Sans SC", sans-serif`）；
- **强制几何留白**：节点连线优先平滑贝塞尔曲线；箭头尖端到目标框边缘保持固定留白 **`11px`**；同级节点块间距 **≥ `25px`**；最外层自带显式实色底板（如纯白或匹配文档主题的实色背景，防止在暗色/亮色阅读器中透明发脏）；
- **上下文隔离纪律**：生成大段手写 SVG XML 时，优先委派独立子 Agent 产出并校验坐标无碰撞，避免几百行 SVG 源码撑爆主开发上下文。

### 3.3 3D / WebGL 资产（`detailInventory` 前置门禁）
- **适用边界**：仅用于 `Experience` 沉浸展示或强硬件/空间可视化产品，严禁滥用于普通 B 端工具、运营后台与实体服务站；
- **`detailInventory` 前置门禁（img2threejs 范式）**：编写 Three.js / WebGL 几何代码前，必须先列出结构化 `detailInventory` 特征清单（轮廓比例、倒角半径、关键结构件、表面粗糙度/金属度、发光区与关节/锚点），逐项映射到真实几何与材质参数；清单不完整时阻断直接编码，避免产出廉价塑料基本体拼装。

### 3.4 真实摄影、主视觉与插画配图（本地生图委派）
- **严禁假占位与廉价矢量画**：禁止在交付页面中留下灰色 `.ph-img` 占位块、失效外链，或强行用简陋手绘 SVG 假装人物/场景/产品摄影；
- **清晰本地委派路径**：
  - 需要原创主视觉 Hero 图、品牌插画、硬件渲染图或概念配图时，委派本机已安装的图像生成能力（如 **`baoyu-imagine`** 技能，或在 Codex 环境使用内置 **`imagegen`**），按当前 `DESIGN.md` 的材质、光照与色板要求生成真实高清资产；
  - 需要展示真实产品界面时，直接对运行中的真实页面截取高清原图并做干净装裱（配合 1px 内描边，拒绝低清缩略图）。

### 3.5 产品宣传片与影视级动效边界交接
Web 前端设计技能负责**可交互的真实网页、应用界面与 60fps UI 微动效**。一旦需求超出页面交互本身，转向“制作产品发布宣传片、分镜脚本、旁白解说、音乐卡点或 MP4 导出成片”，**立即交接给专职视频导演技能**：
- 原创动态短片 / 主题概念动画 → 移交 **`ai-motion-director`**；
- 基于真实网页捕获、镜头卡与声效合成的产品宣传片 → 移交 **`video-shotcraft`**。
