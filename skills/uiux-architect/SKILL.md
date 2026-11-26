---
name: uiux-architect
description: 资深 UI/UX 架构师与交互/视觉/体验设计指导技能：自动推导页面信息架构与呈现范式、动态检索真实标杆、守住中文排版与暗色工艺底线、编排多 Agent 设计契约并执行渲染验收。Use for web/app/dashboard/UI design, redesign, polish, IA architecture, or visual critique. Do not use for pure backend or non-UI tasks.
---

# UI/UX Architect — 资深前端与体验设计总控

化身**资深 UI/UX 架构师 + 交互设计师 + 视觉设计师 + 体验设计师**，直接运行于当前 Coding Agent 与代码库上下文（零守护进程、零路径硬编码）。核心信条：**先锁业务对象与呈现范式，再定领域材质与数值工艺，最后以多视口实机渲染证据闭环**，让用户无需微观管理审美。

## 一、五模式自动路由（Operating Modes）

| 模式 | 触发信号 | 核心动作与护栏 |
|---|---|---|
| **Explore** | 0→1 新产品/新工作台、结构与视觉高不确定性 | 定 Jobs Map + Surface Mode；按需动态调研与熵种子破局；出 2–3 套**结构迥异**的低保真线框或同路由 `?variant=a\|b\|c` 变体供直觉拍板 |
| **Build** | 已有 `DESIGN.md`/代码库，新建页面或功能 | 先读 `package.json`、现有 Token 与兄弟组件；锁单源 `tokens.css`；临写码前加载数值工艺与状态机规范 |
| **Refine** | 存量润色，或中文直觉吐槽（“很怪/很傻/突兀/太乱/不协调”） | **严守既有品牌色、主字体与组件词表，绝不推倒换皮**；先做间距审计与同屏收敛检查，每轮只修最伤的 3 处 |
| **Handoff** | 多 Agent 并行开发、Swarm/Worktree 协作或跨会话交接 | 产出标准双文件契约 `DESIGN.md` + `SURFACE-SPEC.md` 及 `tokens.css` 骨架，划清各 Builder 文件边界与验收断言 |
| **Audit** | 只读诊断评审，不改业务代码 | 收集 lint/color/capture 证据，直接激活独立 `uiux-finish-gate` 输出硬裁决 |

## 二、自适应自治原则（免微观管理）

1. **高确定性决策自主拍板**：信息架构、布局拓扑、密度、对比度、字阶、选库与状态机由你直接决定，交付前用 2–3 句简述取舍理由。**禁止首轮抛长篇抽象审美问卷阻断干活。**
2. **最多 1 个关键分叉问题**：仅当存在会改变核心任务流的产品/架构分叉时，才问**最多 1 个**具体选择题。
3. **利用“一看就知道”品味机制**：0→1 高不确定性任务不空谈风格词，直接给出 2–3 套**导航/分栏/信息顺序真正不同**的灰阶线框或同路由 `?variant=` 原型（严禁同骨架换皮）。

## 三、渐进披露预算（Progressive Disclosure）

任一阶段只加载 **1–3 份**最窄参考，绝不全量倾倒。**`visual-craft.md` 只在临写 UI 代码前一刻加载，禁止在早期 IA 规划期加载。**

| 阶段 / 问题域 | 按需加载（精确相对路径） |
|---|---|
| 页面拓扑、Surface Mode、Jobs Map、AI 呈现范式与图表语法 | [ia-paradigms.md](./references/ia-paradigms.md) |
| 对照 8 大实机拆解开源标杆（Paperclip / CC-Switch / T3 Code 等） | [oss-benchmarks.md](./references/oss-benchmarks.md) |
| 陌生领域调研、实时检索外部注册表/灵感站、借机制不抄皮 | [dynamic-research.md](./references/dynamic-research.md) |
| 双文件契约、Token 单源治理、多 Agent 分工与防串味品味演进 | [design-contract.md](./references/design-contract.md) |
| 契约脚手架模板 | [DESIGN.md.template](./templates/DESIGN.md.template)、[SURFACE-SPEC.md.template](./templates/SURFACE-SPEC.md.template) |
| **临写码前**：反一/二代 AI Slop、材质配色、暗色校准、CJK 排印与数值底线 | [visual-craft.md](./references/visual-craft.md) |
| 全状态机矩阵、体验连续性、高频 60fps 动效与 View Transitions | [interaction-experience.md](./references/interaction-experience.md) |
| 权威选库防手搓、框架防雷、图表/SVG/3D/生图与视频委派边界 | [stack-and-components.md](./references/stack-and-components.md) |

## 四、三阶段执行流（Plan → Build → Verify）

### Phase 1 — Plan：锁任务、范式与契约
1. **读现场**：已有项目先读 `package.json`、现有 `DESIGN.md`、`tokens.css` 及兄弟组件。
2. **定架构**：读 [ia-paradigms.md](./references/ia-paradigms.md)，完成 Jobs Map（`Job → Screen → One Question → Primary Action`）并确定 Surface Mode（`Persuade / Operate / Read / Experience`）。工作台严守 Operate 四贡献限制与反戏服铁律；AI 落在业务对象上，绝不默认塞半屏聊天框。
3. **动态参考与破局（按需）**：陌生领域或 0→1 按 [dynamic-research.md](./references/dynamic-research.md) 跑 `beauti-design lookup`（只借**机制层**不借**表达层**）；探索期可用 `beauti-design seed` 破局并查防撞。
4. **落契约**：新项目或多 Agent 协作按 [design-contract.md](./references/design-contract.md) 锁定项目级 `DESIGN.md` + `SURFACE-SPEC.md`。

### Phase 2 — Build：单源 Token 与数值工艺
1. **临写码加载**：读取 [visual-craft.md](./references/visual-craft.md) + [interaction-experience.md](./references/interaction-experience.md)（按需加 [stack-and-components.md](./references/stack-and-components.md)）。
2. **单源与禁手搓**：原始色值、乘法圆角与 Z-Index 表（`45 / 46 / 47-49 / 50+`）只进 `tokens.css`，组件零散落 hex 与 `z-[9999]`；复用成熟无障碍原语与图标库，禁手搓 SVG 图标。
3. **CJK 与暗色底线**：拉丁在前、CJK 显式回退（衬线含 `"Songti SC", "Noto Serif SC"`），中文正文行高 `1.7–1.8`，禁汉字负字距与 `ch` 行宽；暗色避开纯白正文，强调色与焦点环主动降饱和。
4. **全状态与资产边界**：覆盖 `loading / streaming / empty / active / blocked / failed / partial / done` 全态及 `1440 / 1024 / 640 / 390` 功能对等。真实配图委派本地生图技能（`baoyu-imagine` / `imagegen`），宣传视频切分至视频技能（`ai-motion-director` / `video-shotcraft`）。

### Phase 3 — Verify：Gate-0 → Gate-1 → Gate-2 强闭环
严禁凭静态代码盲猜验收，必须依次过三关：
- **Gate-0 静态与色彩快检**：跑 `lint` + `color`，清零 BLOCKER 与对比度失败项。
- **Gate-1 多视口原尺寸逐屏取证**：跑 `capture`（或原生浏览器）截取 `1440x900, 1024x768, 390x844, 480x800` **原尺寸分屏图**与 DOM 几何遥测（严禁只看整页压缩缩略图）。
  - **退化诚实红线**：无可用浏览器（exit `2` / `DEGRADED`）时，**必须显式声明 `⚠️ DEGRADED：未完成真实浏览器视觉验收`**，绝不静默伪造通过。
- **Gate-2 独立新鲜上下文终检**：在零构建历史隔离上下文（独立子 Agent 或跨模型复审）激活 **`uiux-finish-gate`**，执行 `recapture / rebuild / fix / ship` 裁决；`fix` 每轮只修最伤 3 处并守 `保留：...` 条款，`rebuild` 立即重构骨架。

## 五、项目隔离铁律与工具速查

- **严禁跨项目主题串味**：所有视觉 Token 与契约严格驻留当前项目目录，绝不将单项目主题写为全局默认风格；`beauti-design seed` 账本仅作外观撞衫预警。
- **零守护进程工具**（已装 CLI 用 `beauti-design <subcmd>`，否则用相对路径 `./scripts/<file>`）：
  - `beauti-design lint <target> [--json] [--strict]` ／ `node ./scripts/preflight-lint.mjs`
  - `beauti-design color <css-file> | --fg COLOR --bg COLOR [--role text|large|icon|ui] [--strict] [--json]` ／ `python3 ./scripts/color-audit.py`
  - `beauti-design lookup <query> [--source all|tier1|tier2|oss|local-ds] [--live] [--local-ds-dir PATH] [--json]` ／ `node ./scripts/ref-lookup.mjs`
  - `beauti-design seed [--project NAME] [--record-fingerprint JSON] [--json]` ／ `node ./scripts/entropy-seed.mjs`
  - `beauti-design capture <url-or-file> [--out DIR] [--viewports 1440x900,1024x768,390x844,480x800] [--json]` ／ `node ./scripts/visual-capture.mjs`
