# 多 Agent 共享设计契约与项目隔离品味演进协议（Design Contract）

> **核心痛点**：多个 Coding Agent（Claude Code / Codex / AGY / Gemini / OpenCode / Pi / OMP / Hermes）并行开发同一产品，或跨会话长期迭代时，最容易出现两类灾难：① 各自发明局部颜色与组件变体造成“设计精神分裂”；② 把上一项目的视觉偏好写进全局记忆导致跨项目串味。本文档定义**单一真相源双文件契约、Token 硬约束、多角色交接协议与防串味品味演进机制**。

---

## 一、双文件共享契约体系（Dual-File Contract）

禁止不同工具或不同 Agent 各自新建 `MASTER.md`、`.impeccable/design.json` 等平行规范。全项目只认两份标准契约文件：

### 1. `DESIGN.md`（项目级视觉与设计系统法典）
- **位置**：项目根目录 `DESIGN.md`（或 `docs/design/DESIGN.md`）。
- **格式标准**：完全兼容 `google-labs-code/design.md` 开放规范——**顶部 YAML Frontmatter 存机器可读 Token 元数据 + 正文有序 Markdown 存设计原理与护栏**（既能被 `@google/design.md` CLI 校验/导出，也能被任意 Agent 零依赖直读）。
- **核心 10 节**（脚手架见 [DESIGN.md.template](../templates/DESIGN.md.template)）：
  1. Visual Theme & Surface Mode Map（项目世界观 + 各页面对应 `Persuade/Operate/Read/Experience`）
  2. Color Roles（Light/Dark 双态、**动作色与状态色分离**、**芯片色与裸图标色分离**）
  3. Typography（拉丁在前+CJK 显式回退、中文行高/字距/行宽铁律、**机器数值强制等宽**）
  4. Spacing & Multiplicative Radius Ladder（单锚点 `--radius` 乘法阶梯 + 同心圆角公式）
  5. Depth, Borders & Z-Index Contract（表层区分优先于厚边框阴影 + 显式 Z-Index 分层表）
  6. Component & Interaction Laws（基础原语库绑定、按钮权重上限、高频动效时序预算）
  7. Localized Domain Semantics（本地化业务语义槽位：如 A 股**红涨绿跌** vs 国际绿涨红跌、时间/货币格式）
  8. Named Anti-Patterns & Do's/Don'ts（命名反模式 + 防退化成冰冷黑白框的护栏）
  9. Responsive Breakpoints & Parity（`1440 / 1024 / 640 / 390` 功能对等约定）
  10. Agent Prompt Guide（面向所有下游 Builder 的 5 行可执行约束摘要）

### 2. `SURFACE-SPEC.md`（页面 / 特性级多 Agent 交接契约）
- **位置**：`docs/design/<feature>-surface-spec.md`（或路由目录同级 `SURFACE-SPEC.md`）。
- **为什么需要第二份文件**：`DESIGN.md` 管“整个产品长什么风格”，`SURFACE-SPEC.md` 管“**这一页的 IA、数据、状态机与验收标准**”，防止 Builder 在同一视觉系统下把页面做回千篇一律的 4 KPI 卡模板。
- **核心 8 节**（脚手架见 [SURFACE-SPEC.md.template](../templates/SURFACE-SPEC.md.template)）：
  1. Jobs Map（`Job → Screen → One Question → Primary Action`）
  2. Target Audience & Surface Mode（含核心操作频率与环境假设）
  3. IA Topology & Presentation Choice（选定骨架 + **被否决的默认方案及否决理由**，防止后续 Agent 倒退）
  4. Real Data Fields & Density Budget（真实字段样本、极端长度边界、首屏信息吞吐预算）
  5. Complete State Machine Matrix（覆盖 `loading / streaming / empty / active / blocked / failed / partial / cancelled / done / overflow / offline / permission-denied` 中所有适用态）
  6. Responsive Parity Plan（`1440 → 1024 → 640 → 390` 布局重组方案，严禁靠隐藏核心功能凑数）
  7. Dynamic References & Mechanism Takeaways（只借机制层摘要）
  8. Executable Acceptance Assertions（可被 `beauti-design lint/color/capture` 与 `uiux-finish-gate` 直接核验的硬断言）

---

## 二、单一真相源 `tokens.css` 工程纪律

1. **原始值集中收口**：所有原始颜色（`oklch()` / `#hex`）、表层变量（`--surface-0/1/2`）、文字层级（`--text-primary/secondary/muted`）、边框、语义色、乘法圆角（`--radius-sm/md/lg/xl`）与 Z-Index 层级（`45 / 46 / 47-49 / 50+`），**只允许定义在单一 `tokens.css`（或 Tailwind v4 `@theme` 入口）中**。
2. **业务组件零字面量色**：组件代码（`.tsx/.vue/.svelte/.html/.css`）严禁出现裸写的 `#hex`、`rgb()`、`text-white`、`bg-[#111]` 或魔法数字 `z-[9999]`、`p-[13px]`。一切外部参考技能仅作“顾问（advise）”，项目内 `DESIGN.md` + `tokens.css` 才是“法律（bind）”。
3. **没有自动校验守护的规则只是注释**：
   - 提交前执行 `beauti-design lint <target>`（捕捉 `token-raw-hex-sprawl`、`slop-zindex-magic` 等越界）与 `beauti-design color <tokens.css>`（校验对比度与 OKLCH 色相漂移）；
   - 推荐在项目单元测试中加入正则断言，扫描 `components/` 禁止新增原始色值。
4. **单一状态汇总纯函数铁律**：若同一屏同时存在顶部全局状态摘要（如“全部系统正常”）与下方明细卡片/列表，两者**必须从同一个纯函数推导状态**，杜绝界面自我矛盾。

---

## 三、多 Agent 协作角色分工与交接协议

无论是单人轮换使用多个 Agent，还是通过 Git Worktree / 原生 Swarm 并行执行，均遵循 **Architect → Parallel Builders → Independent Reviewer** 三段式交接：

```text
[Stage 1: Architect Agent]
  输入：业务需求 + 现有代码库 + (可选) 动态调研 / 熵种子
  产出：锁定 DESIGN.md + tokens.css 骨架 + 各页面 SURFACE-SPEC.md
  门禁：高不确定性 0→1 先经 2–3 套结构异质线框 / ?variant= 拍板
        │
        ▼ （契约冻结，切分独占文件边界）
[Stage 2: Parallel Builder Agents (1..N)]
  输入：DESIGN.md + 各自页面的 SURFACE-SPEC.md + visual-craft + interaction-experience
  铁律：各占独立路由/组件文件；禁止擅改已有 Token 语义（需新增时显式提议登记）
  自检：完工前必过 Gate-0 (lint + color) 与完整状态覆盖检查
        │
        ▼ （提交可运行 URL/HTML + Gate-0 报告，禁止自批自过）
[Stage 3: Independent Reviewer Agent (Fresh Context / 异构模型 Outside Voices)]
  加载：仅加载 uiux-finish-gate + DESIGN.md + SURFACE-SPEC.md + 多视口原尺寸截图
  裁决：recapture | rebuild (回流 Stage 1) | fix (≤3 最伤项回流 Stage 2) | ship
```

### 多 Agent 跨宿主协作铁律
- **跨模型外部声音（Outside Voices）**：当构建由某一模型家族完成（如 Claude）时，优先用另一模型家族（如 Codex / Gemini）或在零构建历史的独立子 Agent 中运行 `uiux-finish-gate`，打破单模型审美盲区；跨模型共识问题标记 `[cross-model]` 置顶修复。
- **不把 Builder 上下文传给 Reviewer**：交接给 `uiux-finish-gate` 的材料**只包含**：契约文件（`DESIGN.md` + `SURFACE-SPEC.md`）、变更 Diff（增量场景）、Gate-0 报告与 Gate-1 原尺寸分屏截图，**禁止附带 Builder 的自我辩解或“已经优化得很好”等诱导描述**。

---

## 四、项目级隔离的品味演进机制（Anti-Bleed Taste Evolution）

> **历史教训**：将单个项目的特定风格（如“暗色玻璃拟态”或“暖米纸张风”）写进全局自动记忆，会在后续所有无关项目中持续串味污染，迫使用户不断手动纠偏。

因此我们用**三层解耦机制**取代全局风格记忆：

### 1. 项目契约强隔离（零全局默认主题）
- 任何具体的配色方案、字体组合、材质隐喻、圆角大小**只能写入当前项目的 `DESIGN.md` 与 `tokens.css`**，严禁写入全局配置当作下一个项目的默认外观。

### 2. 规则与偏好分离的 `receipts.md`（可选，存于项目 `docs/design/receipts.md` 或用户级独立审美台账）
将用户在评审中脱口而出的“不对，我要……”反应做两步蒸馏（过滤掉“按钮左移 4px”这类一次性微调）：
- **`[UNIVERSAL]` 普适工程规律**：跨项目恒成立的客观法则（如“状态不能仅靠颜色表达”“暗色正文禁用 `#fff`”），附带日期与事故来源，直接并入项目或审查红线。
- **`[PREFERENCE]` 个人品味偏好**：主观但长期稳定的个人取向（如“工作台内按钮偏好 8px 圆角、非交互标签用 pill 明确区分”“密集列表不用字重重复表达颜色已表达的状态”），**仅在当前项目 Surface Mode 与领域不冲突时作为软参考**。
- **自动化毕业路径**：每条新沉淀的规则标注 `[HUMAN-GATE]`（人工盯梢）→ 一旦可改写为客观判定句或脚本规则，升级为 `[AUTO-GATE]` 交由 `uiux-finish-gate` 或 lint 自动把关，让用户越说越少。

### 3. 时间衰减品味档案 & 外观指纹防撞账本
- **时间衰减原则（`taste-profile.json`）**：若跨项目记录了 `approved / rejected` 偏好，读取时按周执行 **5% 指数衰减（`confidence × 0.95^weeks`）**；若历史偏好与当前新业务的领域气质明显冲突，必须**显式向用户确认**而非静默沿用。
- **外观指纹防撞账本（`beauti-design seed`）**：
  - 项目定稿后可调用 `beauti-design seed --project <name> --record-fingerprint '{"palette":"...","typography":"...","layout":"..."}'` 记录极简指纹；
  - 新项目启动 `Explore` 模式调用 `beauti-design seed` 时，若连续近 3 个项目撞了同一套配色/字体/版式指纹，脚本会自动发出**防撞警示**提醒换轴破局——**它只管“别重复”，绝不替新项目“定默认皮肤”**。
