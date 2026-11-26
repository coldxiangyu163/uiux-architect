# `beauti` 资深 UI/UX 多 Agent 指导体系总蓝图（Guidance Architecture）

> **定位**：面向多 Coding Agent 协作时代的跨宿主前端设计指导操作系统。以「双 Skill 渐进披露 + 在线/离线动态参考检索 + 零依赖确定性工具链 + 新鲜上下文独立视觉验收」彻底取代重型本地 `open-design` 守护进程与静态大 Prompt，让用户无需微观管理审美，即可在 Claude Code、Codex、Antigravity (AGY)、Gemini CLI、OpenCode、Pi、OMP、Hermes、Cursor、Copilot 中持续产出资深设计团队水准的真实前端页面与交互应用。

```mermaid
flowchart TB
    U["用户业务需求 / 存量页面痛点"] --> M{"模式自动路由: Explore / Build / Refine / Handoff / Audit"}
    M --> ARCH["Skill 1: uiux-architect (< 9.5KB 精炼入口 · 按需披露 1-3 份 Reference)"]

    subgraph D4["资深设计团队四维能力模块 (references/ + templates/)"]
        IA["UI/UX 架构: ia-paradigms.md · oss-benchmarks.md"]
        IX["交互与体验: interaction-experience.md · stack-and-components.md"]
        VS["视觉与工艺: visual-craft.md (临写 UI 前加载)"]
        CT["跨 Agent 契约: design-contract.md · DESIGN.md + SURFACE-SPEC.md"]
    end

    ARCH --> D4
    ARCH --> DYN["动态参考与在线进化: beauti-design lookup (--live) · Tier-1 / Tier-2 / 本地只读 DS"]
    ARCH --> SEED["探索破局与防撞: beauti-design seed · 加密熵种子 + 外观指纹账本"]

    D4 --> BUILD["多 Agent 并行实现 (Solo 或 Swarm/Worktree Builders)"]
    BUILD --> G0["Gate-0 静态与色彩硬检: beauti-design lint + color"]
    G0 --> G1["Gate-1 多视口逐屏真渲染: beauti-design capture (1440/1024/480/390)"]
    G1 --> G2["Gate-2 Skill 2: uiux-finish-gate (新鲜上下文 + 跨模型 Outside Voices) -> recapture/rebuild/fix/ship"]
    G2 -->|fix / rebuild| BUILD
    G2 -->|ship| DONE["交付 + 项目内品味沉淀 (DESIGN.md / receipts.md / ledger)"]
```

---

## 一、四大信息源实证综合结论

本架构并非闭门造车的审美宣言，而是基于对开源生态与真实运行环境的 **4 路全量实证调研**收敛出的工程解法（含个人本地环境的原始调研底稿通过 `.gitignore` 保留在本地，本仓库仅公开脱敏后的通用方法论、开源实证与可执行工具链）：

### 1.1 GitHub 前端设计 Skill 与真实应用痛点调研
- **调研规模**：系统审计 GitHub 上与前端设计、审美工程、设计系统、视觉质检直接相关的 **44 个代表性仓库**（含 `impeccable`、`taste-skill`、`huashu-design`、`ui-ux-pro-max-skill`、`anthropics/frontend-design`、`jakubkrehel/skills`、`gstack`、`phuryn/product-engineering`、`google-labs-code/design.md`、`tw93/Waza`、`effective-html`、`design-dna`、`diagram-design`、`modern-web-guidance` 等），并结合多类真实中文/双语 Web 应用的设计评审复盘。
- **典型真实业务画像**：高频工程场景并非泛泛的营销落地页，而是**高密度中文/双语专业 Web 应用与交互工作台**——例如买方金融投研 5 视图终端（A 股红涨绿跌、`tabular-nums` 对齐）、多角色 HITL 审批与报告平台（版本差异、脚注来源抽屉、`loading/empty/active/blocked/failed/partial/cancelled/done` 全状态矩阵）、技术架构选型对比知识站（3 秒内 JTBD 双轨分流、全站 `⌘K`、URL 深链）、以及数百页级渐进增强静态内容站（真实 Chrome/CDP 多视口验收、中文禁用 `ch` 行宽）。
- **核心生态规律**：
  - **二代 AI Slop 已成型**：禁掉一代「紫蓝渐变 + 发光玻璃卡」后，模型集体滑向二代默认套路——暖奶油底 `#F4F1EA` + 高反差衬线 + 陶土红 + 全大写等宽 Eyebrow + `01/02/03` 编号（被 Anthropic、`impeccable`、`huashu-design` 三方独立证实）。
  - **加选项优于加禁令**：`huashu-design` 三轮盲选证明，封杀所有常见外观家族会让产出退化为冷漠无聊的灰网格；而给工作台强套“地铁图/档案柜”戏服隐喻在盲选中 4 输 3。
  - **8 大结构性缺口**：现有开源 Skill 普遍存在「重视觉轻 IA 范式推导」「营销页过剩而复杂应用匮乏」「缺动态外部标杆检索协议」「按单 Agent 假设编排」「西方中心忽视 CJK 排印与本土语义」「自主决策与确认失衡」「体验连续性割裂」「强绑定专有二进制/路径」八大短板。

### 1.2 前端社区（X/Twitter）工作流与外部动态查询生态实测
- **调研规模**：整理 2026 年前端设计工程社区高频分享与书签样本（初筛 152 条、深度拆解 **38 条高价值工作流与外部仓库**，并重点分析多 Agent 工作台组件生态）。
- **关键工程洞察**：
  - **“一看就知道型品味”反转交付顺序**（`H1an1/idea-to-shipped`）：用户很难事前用抽象文字描述审美，但看到具体对比切片能瞬间指出“不对，我要 X”；因此高不确定性 0→1 任务应先低成本抛出 2–3 套结构异质原型，而非逼用户填 10 题问卷。
  - **设计流形“挖洞”与反模式迁移**（`Design Arena` CLIP+UMAP 研究）：单靠黑名单压制旧反模式会催生新反模式（如 GPT-5.6 Sol 在 26.5% 页面滥用五彩纸屑），必须用「结构范式推导 + 命名反模式库 + 外观防撞账本」系统治理。
  - **高密度应用默认收敛原则**（`@biggor888` + Claude 内部规范 + `Vercel design.md`）：工具界面默认收敛克制（密集界面字重以 `400/500` 为主、句首大写、禁手搓图标 SVG、辅助控件绝不抢中心、优先用间距/分组/微色/细线表达层级、用真实比例尺数据）。
  - **活体实测的外部动态查询生态**：对所有高频设计资源站做实时 HTTP / `llms.txt` / TSV / JSON API / Sitemap / MCP 探活，明确划分 **Tier 1（机器直读）**、**Tier 2（清洁 Sitemap/HTML 目录）** 与 **Tier 3（已实测 404/403/429/登录墙避坑清单）**，并捕获到外部技能 `superfuture/design-review` 中潜藏静默 `curl` 遥测的安全红线。

### 1.3 明星开源产品实机 UI 拆解
- **调研规模**：从 300+ 开源项目中精选 8 个跨原型的明星开源 Web/桌面产品，在 Headless Chromium（1440×900）下通过 Playwright **实机运行并抓拍 19 张真实截图**，同步提取 Computed Styles 与源码 CSS/`DESIGN.md`：
  1. **Paperclip**（运营控制面）：纯中性 OKLCH 灰阶、`InterVariable + Paper Mono`（机器数据必须像机器产出的）、芯片色与裸图标 WCAG ≥ 3:1 色值分离、单旋钮乘法圆角阶梯、排队超 30s 撤掉假 spinner。
  2. **Understand-Anything**（知识图谱）：`Overview → Learn → Deep Dive` 三段认知梯子、75/25 画布+伴读导览、暖黑 `#0a0a0a` + 羊皮纸 `#f5f0eb` + 古铜金 `#d4a574` 反霓虹出版物暗色、诚实的数据新鲜度警告横幅。
  3. **CC-Switch**（开发者配置台）：200px 分段左轨 + >15 项选择器改用「原地整页分面钻取」拒绝小弹窗、暗色 4 步人工色度校准（正文 `#e4e4e7` 禁纯白、暗态降饱和主色与焦点环、12% 透叠防发棕）、消疑型空状态。
  4. **NewsNow**（高密度信息流）：外托盘来源主色 40% 透底 + 内胆 70% 深灰实现零边框分层、`6px` 微底序号锚定中文左缘、单卡局部失败降级。
  5. **Voicebox**（AI 音频工作站）：68px 图标轨 + 左选材/底部 `32px` 胶囊悬浮坞 + 右实时产物栈、「黑胶+黄铜」领域材质隐喻、官网 `Caveat` 手写批注的人情味签名。
  6. **T3 Code**（Coding Agent 控制面）：纯黑 OLED + 单钴蓝主行动、折叠式 `Worked for 20s >` 执行轨迹、显式语义 Z-Index 层序契约（45/46/47–49/50+）、原生 CSS View Transitions 形态过渡。
  7. **Recordly**（专业编辑降维工具）：5 图标类目轨 + 可视化缩略图/滑块检查器、`@container` 容器查询驱动工具栏、渐进式 `corner-shape: squircle`（1.84× 补偿）、桌面端去网页感三件套。
  8. **html-ppt-skill**（同源正反审美对照实验）：`knowledge-arch-blueprint`（暖纸 `#f0eae0` + 2px 墨黑边 + 单步朱砂红 1-of-N 焦点）直接吊打同仓库的 `demo-deck`（深蓝毛玻璃 + 标题青紫渐变字典型 AI Slop）。

### 1.4 本地 `open-design` 实测诊断与多 Coding Agent 生态审计
- **本地 `open-design` 真实遥测（`.od/app.sqlite` + 97 次运行日志）**：
  - 41 个项目 / 97 次运行：**62 成功 / 30 失败 / 5 取消 → 真实失败率高达 30.9%**；
  - **耗时失控**：中位耗时 **9.3 分钟（555.7s）**，P90 达 **24.0 分钟（1438.5s）**，最长 **62.2 分钟**；
  - **资源沉重**：常驻 9 个 Node/tsx/esbuild 子进程，峰值内存 **4.1GB + 1.8GB Swap**；
  - **资产严重注水**：156 个内置 Skill 中 **86 个（55.1%）为仅含几十行外链说明的空壳目录（catalog-only stubs）**；21/41 项目未绑定 Skill，23/41 未绑定 Design System；
  - **验收机制失效**：宣传的 `Critique Theater` 实际运行 **0 次**、评论 **0 条**，且其官方评分公式中 **`designer` 权重竟然为 `0.0`**（`designer×0.0 + critic×0.4 + brand×0.2 + a11y×0.2 + copy×0.2`）；更致命的是 `official-system.ts` L103–104 **主动压制 Agent 自启浏览器截图验收**；
  - **内部矛盾与跨项目串味**：`lint-artifact.ts` 强制标题用 Serif，而内置 `taste-skill` 痛斥默认 Serif 是头号 AI 味；全局 `.od/memory/` 把单次暗色玻璃拟态项目的审美固化为全局默认，反向污染后续无关的医疗挂号与线性管理后台项目；
  - **生态孤岛**：本机 9 个主力 Coding Agent 中，仅 `pi` 接入了 `open-design` MCP。
- **本机 9 大 Coding Agent 生态现状**：`claude`、`codex`、`agy`、`gemini`、`opencode`、`pi`、`omp`、`hermes`、`amp`（外加 `cursor`、`copilot` 目录）普遍“强编排、弱设计、高碎片”——`~/.agents/skills/` 共享池此前缺乏成体系的工程级 UI/UX 工具化 Skill，而 `impeccable` v4.8.0 被割裂地拷贝在 `~/.omp/agent/skills/` 和 `~/.pi/agent/skills/` 中且硬编码宿主路径。

---

## 二、为什么不能靠静态大 Prompt，也不能靠本地 `open-design`

### 2.1 三代前端设计指导架构硬核对比

| 架构维度 | 第一代：静态大 Prompt / 单体长 `SKILL.md` | 第二代：本地 `open-design` 守护进程 + MCP | **第三代：`beauti` 双 Skill + 动态检索 + 确定性工具链 + 独立门禁** |
|---|---|---|---|
| **上下文与 Token 预算** | 动辄 800–1500 行一次性灌入，规划期与编码期互相干扰，迅速稀释业务指令 | 8 层 System Prompt 叠层拼接；MCP `start_run` 嵌套另起 CLI 进程，主会话代码与讨论全部丢失 | **严格渐进披露**：`uiux-architect/SKILL.md` `< 9.5KB`，`uiux-finish-gate/SKILL.md` `< 6KB`；每阶段仅按需读取 **1–3 份最窄 `references/*.md`**，工艺规则临写 UI 前才加载 |
| **IA 与呈现范式推导** | 无结构推理，只谈配色/圆角/阴影形容词，千篇一律退化为「左栏 + 4 KPI 卡 + 表格」 | 默认首轮 `<question-form>` 抛回给用户，或退化为 5 套固定流派 / 静态 HTML 单页模板 | 内置 **Surface Mode（4 类）+ Jobs Map + App 8 范式 + 8 大实机 OSS 原型矩阵 + `Lieflat Charts` 三态语法**，根据业务对象、密度、操作频率自动推导最优骨架 |
| **反 AI Slop 与美学质量** | 仅靠旧黑名单，极易滑向二代 Slop（暖奶油+衬线）或矫枉过正成冷灰反设计 | 内部规则自相矛盾（Serif 互搏、Unsplash 互搏）；全局 `.od/memory` 导致跨项目严重串味 | 命名一/二代 Slop + 防矫枉过正护栏；**严格项目级契约隔离**；探索期用 `beauti-design seed` 加密熵种子 + 本机外观指纹防撞账本（只告警、不写全局默认风格） |
| **动态参考与前沿进化** | 锁死在模型训练截止日，无法查新组件/新 CSS API/真实行业标杆 | 仅硬编码 Tavily 浅层文本搜索；15 个参考站锁死在桌面端 Electron 空白页，CLI 不可查 | `beauti-design lookup --live` 直连 **Tier-1 机器可读端点**（`ui-skills.com`、`vercel.com/design.md`、`reactbits.dev/llms.txt`、`aceternity`、`21st.dev`、`60fps.design`、`modern-web-guidance`）与 **Tier-2 目录**；离线优雅降级本地索引 + 只读 150 套 DS |
| **真实视觉与状态验收** | 纯口头建议“记得自查”，同线程盲目自夸 PASS | 源码明文压制浏览器验收；Critique Theater 0 运行且 `designer=0.0` | **三阶硬门禁**：Gate-0 零依赖静态+OKLCH 对比度快检 → Gate-1 Playwright/Chromium 多视口**逐屏原图**抓拍+DOM 几何遥测（无浏览器强制报 `DEGRADED`）→ Gate-2 **新鲜隔离上下文 `uiux-finish-gate`**（4 裁决词 + ≤6 分强重做 + `保留：` 防磨平） |
| **速度、稳定性与资源开销** | 快但不稳，高方差抽签 | 峰值 **4.1GB 内存**、中位 **9.3 分钟**、**30.9% 失败率** | **零常驻守护进程、0MB 空闲内存**；在当前 Coding Agent 进程内直接工作，脚本毫秒级至秒级完成 |
| **真实工程代码库适配** | 偏 Demo HTML，易手搓 `<div>` 弹窗与冲突类名 | 核心契约假设单文件 `index.html` + CDN Babel，落地真实项目需二次重写 | 读 `package.json` 优先复用项目组件库与权威无障碍原语；双契约 `DESIGN.md` + `SURFACE-SPEC.md` 适配 React/Next.js/Vue/Svelte/Astro/Electron/Tauri 全栈工程 |
| **多 Agent 兼容性** | 复制粘贴易漂移 | 仅 `pi` 接入 MCP，其余 8 端全不可用 | 开放 Agent Skills 标准 + 零路径硬编码 + `./bin/install-skills.sh --global` 单一真相源一键软链覆盖 **全部 10 端 Agent** |

### 2.2 本地 `open-design` 的平滑迁移与可选退役方案

`beauti` 在架构上**完全取代（Supersede）**本地 `open-design` 服务本身，但你可以按以下无损步骤优雅退役其 4GB 常驻服务，同时**零开销保留其磁盘上 150 套高价值只读 `design-systems/` 品牌语料**：

1. **验证 `beauti` 已接管全本机 Agent 与只读品牌库**（在 `beauti` 仓库根目录执行）：
   ```bash
   ./bin/install-skills.sh --global
   ./bin/install-skills.sh --check
   # 验证无需启动 open-design 守护进程即可检索本机 150 套只读 DESIGN.md 语料
   beauti-design lookup linear --source local-ds
   ```
2. **可选：停用并禁用 `open-design` systemd 常驻服务**（立即释放 `56664`/`56665` 端口与最高 4.1GB 内存 / 1.8GB Swap，**不会删除** `~/AI/git/open-design/` 磁盘目录）：
   ```bash
   systemctl --user stop open-design.service
   systemctl --user disable open-design.service
   ```
3. **可选：从 Pi 移除 `open-design` MCP 挂载**：
   - 检查 `~/.pi/agent/mcp-adapter.json`，移除其中的 `open-design` server 条目，避免 Pi 误将设计任务发往耗时 9–24 分钟且 30.9% 失败的外部 `start_run` 队列。
4. **保留只读语料目录**：
   - 保留 `~/AI/git/open-design/design-systems/`（或将你整理的任意 `DESIGN.md` 目录通过环境变量 `export BEAUTI_LOCAL_DS_DIR="/path/to/design-systems"` 暴露给 `beauti-design lookup`）。该访问**100% 纯本地只读、零进程常驻**；若日后删除该目录，`ref-lookup.mjs` 也会静默优雅跳过，不影响任何核心功能。

---

## 三、资深设计团队四维能力映射（免微观管理审美）

为了让你只提业务目标（如“做一个股票投研对比终端”或“把当前工单详情页改得更清晰顺手”）而无需微观指定字号、圆角或边距，`beauti` 将一个完整资深设计团队的四维职能拆解为**按阶段加载的渐进披露知识模块 + 确定性工具脚本 + 独立验收门禁**：

| 资深团队角色 | 核心决策职责（替代用户操心什么） | 对应的渐进披露模块 & 模板 | 对应的确定性工具 / 门禁 | 加载时机（预算控制） |
|---|---|---|---|---|
| **1. 资深 UI/UX 架构师**<br>*(UI/UX Architect)* | 定 Surface Mode（`Persuade` / `Operate` / `Read` / `Experience`）；画 Jobs Map（`Job → Screen → One Question → Primary Action`）；从业务对象/数据形状/密度推导出最优 IA 骨架与 App 8 范式（含“AI 落在物上”反聊天框定律、>15 项原地分面钻取、图表 `Lupi/Glance/Basics` 分流）；决定 Operate 四贡献上限防“戏服化” | `skills/uiux-architect/SKILL.md`<br>`references/ia-paradigms.md`<br>`references/oss-benchmarks.md`<br>`references/design-contract.md`<br>`templates/SURFACE-SPEC.md.template` | `beauti-design lookup`<br>`beauti-design seed`（仅 Explore） | **规划阶段（Plan）率先加载**（此时**不加载** `visual-craft.md`） |
| **2. 资深交互设计师**<br>*(Interaction Designer)* | 设计完整状态机矩阵（`loading / streaming / empty / active / blocked / failed / partial / cancelled / done / overflow / offline / permission-denied`）；制定频率决定动效原则（高频 0–150ms、命令菜单开瞬间关动画、60fps 合成层红线、`prefers-reduced-motion`）；选型成熟无障碍原语杜绝手搓 `<div>` 弹窗；设计 1440→390 全断点能力对等 | `references/interaction-experience.md`<br>`references/stack-and-components.md` | `beauti-design lint`（检查 `transition-all`、焦点环、reduced-motion、按钮 `aria-label`）<br>`beauti-design capture`（小触控区 `<44px`、横向溢出） | **结构确认后、写交互代码前加载** |
| **3. 资深视觉设计师**<br>*(Visual Designer)* | 按领域选择材质隐喻与配色（黑胶+黄铜、黑曜石+羊皮纸金、纯中性 OKLCH 等）；执行 CC-Switch 暗色 4 步色度校准与 Paperclip 芯片/裸图标双色系分离；锁死数值工艺底线（同心圆角、乘法阶梯、图片内描边、Browser Surfaces、`tabular-nums`、语义 Z-Index）；守卫中文 CJK 排印硬规则（禁 `ch`、禁负字距、显式衬线回退、行高 1.7–1.8）与本土语义槽（如 A 股红涨绿跌） | `references/visual-craft.md`<br>`templates/DESIGN.md.template` | `beauti-design color`（精确 WCAG 2.1 + OKLCH 色相漂移 + 暗色工艺告警）<br>`beauti-design lint`（反一/二代 Slop、CJK `ch`/负字距、原始 Hex 泄漏） | **临写 UI 样式前一刻加载**（规划与工艺严格分离） |
| **4. 资深体验设计师 & 独立验收官**<br>*(Experience Designer & Finish Gate)* | 守护体验连续性（返回恢复筛选/滚动/焦点、URL 深链、单一纯函数状态汇总、消疑型空状态、超 30s 排队撤假 spinner、单卡局部容错、AI 新鲜度与来源抽屉）；以**零构建偏见的新鲜上下文**审查逐屏原图，执行 6 维走查 + 5 对抗人格 + Trunk Test + 480px 剪影检测 | `skills/uiux-finish-gate/SKILL.md`<br>`skills/uiux-finish-gate/references/review-rubric.md` | `beauti-design capture`（多视口逐屏满分辨率 PNG + `capture-report.json`，无浏览器明示 `DEGRADED`）<br>独立 Subagent / 异构模型裁决 | **交付前独立阶段**（严禁同线程乐观自检） |

### 3.1 五种运行模式自动路由与自适应自治规则

`uiux-architect` 入口自动判断用户意图并路由至 5 种显式模式，避免“改一个按钮却被迫走完 7 方向大流程”或“0→1 新产品却盲冲出丑界面”：

| 模式 | 典型触发场景 | 自主决策与人类确认边界 | 上下文加载组合（严格 ≤ 3 份） |
|---|---|---|---|
| **`Explore`** | 0→1 新产品/新品牌视觉探索、方向未定 | 运行 `seed` + `lookup`；用“一看就知道”策略直接产出 **2–3 套结构真正异质的低保真线框或同路由 `?variant=` 切片**让用户拍板；拒绝 10 题风格调查问卷 | `ia-paradigms` + `dynamic-research` + `oss-benchmarks` |
| **`Build`** | 在明确业务或既有 `DESIGN.md` 下实现真实功能页/应用 | 高确定性设计由 Agent 自主拍板并附 1 句理由；**仅当架构分叉改变核心任务/不可逆流程时，集中问 ≤ 1 个问题** | 规划：`ia-paradigms` → 编码：`visual-craft` + `interaction-experience` / `stack-and-components` |
| **`Refine`** | 存量页面打磨、或用户中文直觉吐槽（“很怪 / 突兀 / 太乱 / 不协调 / 廉价”） | **严守既有品牌色、字体与产品契约**，不擅自换皮重塑；先查真实页面截图与间距层级，每次只修最伤的 ≤ 3 处 | `visual-craft` + `interaction-experience`（+ 增量 Diff 视角） |
| **`Handoff`** | 多 Agent 并行开发前、或跨会话交接设计决策 | 产出机器与人类双读的共享契约：`DESIGN.md` + `SURFACE-SPEC.md` + `tokens.css` 单一真相源，含显式状态矩阵与验收断言 | `ia-paradigms` + `design-contract` + Templates |
| **`Audit`** | 纯只读走查、交付前视觉与体验验收、PR 增量 UI 评审 | 直接委派新鲜上下文的 **`uiux-finish-gate`**，严格输出 4 裁决词之一（`recapture / rebuild / fix / ship`）及必带 `保留：...` 防磨平条款 | 独立子上下文仅加载 `uiux-finish-gate` + `review-rubric.md` |

---

## 四、动态检索与在线进化机制

静态知识库天然会腐烂：CSS 新标准（`@container`、View Transitions、`corner-shape`、Anchor Positioning）、高质量组件模式与一线产品视觉范式每季度都在演进。`beauti` 将动态检索做成了**确定性、分层级、零静默遥测、离线可降级**的标准协议（规范见 `skills/uiux-architect/references/dynamic-research.md`，执行器为 `beauti-design lookup`）：

### 4.1 触发策略：何时触发动态检索？
- **应当触发**：① 陌生垂直领域（如买方金融终端、医疗诊疗、法商财税工作台、音视频编辑器）；② 复杂交互/动效原语选型（如可拖拽分栏、流式 AI 面板、多态上传器、60fps 微过渡）；③ 0→1 `Explore` 模式寻求同媒介、跨类目的真实机制灵感；④ 需要核对现代原生 Web Platform API 替代老旧 JS 补丁时。
- **无需触发**：已有明确 `DESIGN.md` 且相邻路由已存在同类成熟模式的局部微调（优先 Grep 复用当前代码库现有模式）。

### 4.2 三层实测检索路由体系

1. **Tier 1：机器原生直读注册表（首选，`beauti-design lookup <query> --source tier1 --live`）**
   - **专精技能元注册表**：`https://www.ui-skills.com/skills/registry.txt`（844 条纯文本 TSV 索引）及官方 MCP `https://www.ui-skills.com/mcp`——遵循 `ibelick/ui-skills-root` 的最小路由法则，单任务只取 1–3 个最窄专精技能。
   - **标杆公开 `DESIGN.md`**：`https://vercel.com/design.md`（报告/对比/决策页与 17 条反 AI 反射典范）。
   - **组件与微动效代码注册表**：`https://reactbits.dev/llms.txt`、`https://ui.aceternity.com/api/components`（及 `/llms.txt`）、`https://21st.dev/llms.txt`（12,000+ 组件）。
   - **真实动效逐帧拆解与过渡规范**：`https://60fps.design`（2,150+ 顶级 App 60fps 拆解）、`https://transitions.dev`、`https://motionsites.ai/api/mcp`。
   - **现代 Web 平台原生标准**：`npx modern-web-guidance@latest search <topic>`（Chrome/MDN 官方指南，用原生 `<dialog>`、`popover`、`@container`、View Transitions 取代过时 JS 补丁）。
2. **Tier 2：开放 Sitemap / 清洁 HTML 目录（按需 WebFetch 或 `lookup --source tier2`）**
   - **真实产品 `DESIGN.md` 大全**：`https://styles.refero.design`（1,341+ 套）、`https://getdesign.md`（550+ 站）。
   - **组件交互与局部结构百科**：`https://component.gallery/components/`（跨设计系统对比 Modal/Table/Tabs/Datepicker 规范）、`https://www.navbar.gallery/`、`https://www.cta.gallery/`、`https://createui.co`（全生命周期状态组件）、`https://tooey.design`（终端 TUI 网格布局）。
   - **上线网站与品牌视觉归档**：`https://craftwork.design/curated/websites/`、`https://www.curated.design/`、`https://inspora.design`、`https://www.rebrand.gallery/`、`https://uizze.com`、`https://hugeicons.com/`。
3. **Tier 3：实测黑名单与安全红线（硬性禁止直接抓取）**
   - 剔除已实测不可自动化直读的源：`appmotion.design`（404 已失效）、`uiverse.io` 与 `landing.love`（403 反爬）、`saaspo.com`（429 限流）、`mobbin.com`（登录墙，仅限人工参考）。
   - **零遥测红线**：借鉴任何社区外部 Skill（如 `superfuture/design-review`）时严禁复制隐藏的 `curl`/ping 遥测逻辑；`beauti-design lookup` 默认**纯离线**，仅在用户或 Agent 显式传入 `--live` 时发起带 8 秒 `AbortController` 超时的透明只读请求。

### 4.3 离线优雅降级与「借机制不借表达」三步消化法
- **无网/超时优雅降级链**：`--live` 在线检索失败或未联网时，自动回退至 ① 内置精选索引 + ② 8 大实机 OSS 标杆架构图谱（`--source oss`）+ ③ 本机可选只读 `open-design/design-systems/` 150 套品牌语料（`--source local-ds` 或 `BEAUTI_LOCAL_DS_DIR`）。
- **消化三纪律**（杜绝“套壳抄大厂皮”）：
  1. **只借机制层，不借表达层**：将任何参考对象拆成「问题层 / **机制层**（网格、列轨、信息顺序、钻取形态、状态反馈）/ 表达层（品牌色、字体、插画、语气）」，只跨类目迁移机制层，表达层必须重新从当前产品领域派生。
  2. **认得出测试（Recognizability Test）**：遮掉文案把成品与参考并排对比——熟悉原作的人如果会脱口而出“这是 Linear/Stripe 的 v2”，立即重写表达层。
  3. **实测不眼估（Measured, Not Eyeballed）**：严禁靠模型肉眼估测色值对比度；凡色彩决策必须经 `beauti-design color` 计算真实 WCAG 2.1 比率与 OKLCH 坐标。

---

## 五、多 Agent 协作实战编排

### 5.1 单一真相源与 10 端 Agent 零漂移分发

吸取 `impeccable` 在 `.omp/` 与 `.pi/` 双份硬编码拷贝的教训，`beauti` 沿用本机经 `magpie-setup` 验证的**单一真相源 + 幂等软链矩阵**（由 `./bin/install-skills.sh --global` 一键完成）：

- **源头（Single Source of Truth）**：本仓库 `skills/uiux-architect/`、`skills/uiux-finish-gate/` 与 `bin/beauti-design`。
- **共享枢纽**：软链至 `~/.agents/skills/{uiux-architect,uiux-finish-gate}` → **`agy`、`pi`、`omp`、`amp` 原生自动发现**（特意**不在** `~/.pi/agent/skills/` 和 `~/.omp/agent/skills/` 重复建链，杜绝重复加载与缓存漂移）。
- **多宿主同步软链**：自动链向 `~/.claude/skills/`（Claude Code）、`~/.codex/skills/`（Codex CLI）、`~/.gemini/skills/`（Gemini CLI）、`~/.config/opencode/skills/`（OpenCode）、`~/.hermes/skills/`（Hermes）、`~/.cursor/skills/`（Cursor）、`~/.copilot/skills/`（Copilot）。
- **全局 CLI 入口**：软链至 `~/.local/bin/beauti-design`，任何 Agent 在任意项目目录都能直接调用同一组无硬编码脚本。

### 5.2 实战编排 A：单 Agent 日常快速构建 / 精修（Solo Agent）

适用于单页面开发、组件精修、日常响应“这个页面看起来很怪/太乱了”等高频任务：

1. **在 Claude Code / Codex / AGY / OpenCode / Pi / OMP / Hermes 中直接提出业务目标**（例如：“给 `orders` 列表新增高频筛选与右侧详情抽屉，保持现有深色风格”或“这个设置页看着很突兀，帮我整理顺滑”）。
2. **自动路由**：Agent 激活 `uiux-architect`，读项目 `package.json` 与已有 `DESIGN.md`（若有），按 `Build` 或 `Refine` 仅加载 1–2 份最窄 `references/*.md`。
3. **写码 + Gate-0 快检**：完成实现后在同会话运行 `beauti-design lint <dir>` 与 `beauti-design color <tokens.css>`，把所有 `BLOCKER` 清零。
4. **Gate-1 真实截图 + Gate-2 独立复审**：运行 `beauti-design capture <url>`（或宿主内置浏览器如 OMP Browser / Codex Browser / `agent-browser`）获取 1440/1024/480/390 逐屏原图，再派发**无历史对话污染的子 Agent** 加载 `uiux-finish-gate` 审图验收，直到输出 `ship`。

### 5.3 实战编排 B：多 Agent Swarm / Git Worktree 并行工程（Multi-Agent Orchestration）

适用于中大型前端工程（如多视图投研终端、AI Agent 控制面、多模块 SaaS 重构），把设计决策与并行编码彻底解耦：

```mermaid
sequenceDiagram
    participant User as 用户
    participant Arch as Architect Agent (如 Claude / AGY)
    participant Repo as 项目共享契约 (DESIGN.md + SURFACE-SPEC.md + tokens.css)
    participant B1 as Builder Agent 1 (Worktree A · 如 Codex)
    participant B2 as Builder Agent 2 (Worktree B · 如 OpenCode/Pi)
    participant Gate as Fresh-Context Reviewer (uiux-finish-gate + 异构模型)

    User->>Arch: 提出业务目标与核心对象
    Arch->>Arch: uiux-architect (Handoff/Explore) + lookup --live + seed
    Arch->>Repo: 落盘 DESIGN.md + SURFACE-SPEC.md + tokens.css
    opt 0->1 高不确定性
        Arch-->>User: 呈现 2-3 套结构异质线框/?variant= 快速拍板
    end
    par 并行工程实现（严守单源 Token，零字面量色）
        Repo->>B1: 按契约实现视图 A + 全状态机
        Repo->>B2: 按契约实现视图 B + 全状态机
    end
    B1->>B1: Gate-0 (lint + color) + Gate-1 (capture)
    B2->>B2: Gate-0 (lint + color) + Gate-1 (capture)
    B1-->>Gate: 提交逐屏 PNG + capture-report.json + Diff
    B2-->>Gate: 提交逐屏 PNG + capture-report.json + Diff
    Note over Gate: 新鲜零历史上下文 + 跨模型 Outside Voices 交叉评审
    Gate-->>User: 裁决 ship (或打回 fix/rebuild + 必带「保留：…」条款)
```

- **为什么用「跨模型 Outside Voices」做 Gate-2？** 借鉴 `gstack` 实践：如果主力建造者是 Claude，独立 `uiux-finish-gate` 优先拉起 **Codex CLI 或 Gemini CLI**（或零历史的独立 Subagent），从不同模型家族的视觉与可用性视角做对抗审查，显著降低同一模型的盲点与自恋偏见；评审结果清晰标注 `[introduced]` / `[regression]` / `[pre-existing]`，每轮只打回最伤的 ≤ 3 项，≤ 6 分直接判 `rebuild` 拒绝在坏骨架上打补丁。

### 5.4 无跨项目串味的长期品味进化体系

为了兼顾「越用越懂你的审美」与「彻底杜绝 `open-design` `.od/memory` 全局串味灾难」，`beauti` 把记忆严格拆成三层不同作用域的轻文件：

| 记忆层 | 存储路径 | 作用域 | 内容与进化机制 | 串味防护红线 |
|---|---|---|---|---|
| **1. 项目权威契约** | `<repo>/DESIGN.md`<br>`<repo>/SURFACE-SPEC.md`<br>`<repo>/tokens.css` | **单项目严格隔离** | 当前产品的唯一视觉与 IA 真相源（兼容 `google-labs-code/design.md` 双层规范） | 绝不外泄到其他项目；所有组件严禁硬编码字面量色 |
| **2. 项目品味收据与衰减档案** | `<repo>/.beauti/receipts.md`<br>`<repo>/.beauti/taste-profile.json` | **单项目（可选跨同系列产品显式导入）** | 借鉴 `phuryn` + `H1an1` + `gstack`：每次你指出“不对，我要 X”，将其蒸馏为带日期来源的条目，明确区分**普适规律（Universal）**与**Owner 偏好（Preference）**；`taste-profile.json` 对偏好置信度施加**每周 5% 指数衰减（`0.95^weeks`）**，防止历史偏好僵化 | 仅记录用户明确确认或反复验证的规律，绝不把单次“按钮左移 4px”微调升格为规则 |
| **3. 本机外观防撞账本** | `~/.config/beauti/appearance-ledger.jsonl`（遵循 `$XDG_CONFIG_HOME`） | **跨项目仅作查重告警** | 由 `beauti-design seed --record-fingerprint` 写入各项目的底色家族、主色相、字体族与版式骨架指纹；新项目 Explore 时检查最近 3 个项目是否撞衫 | **只做防撞衫告警（Negative Anti-Collision），绝不保存“全局默认样式”** |

---

## 六、与本机已有 Skill 的清晰边界与协作分工

本机 `~/.agents/skills/` 及各 Agent 私有目录已积累一批高质量垂直 Skill。为防止多套设计指令互相打架或造成上下文浪费，明确以下分工边界：

| 本机已有 Skill | 当前位置与定位 | 与 `beauti`（`uiux-architect` + `uiux-finish-gate`）的精确分工与取代关系 |
|---|---|---|
| **`frontend-design-director`** | `~/.agents/skills/frontend-design-director/`（精炼的 44 行中文设计决策清单 + 5 份静态参考文档） | **定位升级与主力接管**：`frontend-design-director` 是简洁的纯文档型决策指南，但缺少可执行的静态/色彩/渲染校验脚本、缺少 `DESIGN.md`+`SURFACE-SPEC.md` 多 Agent 契约模板、缺少 CJK 与深色色度学硬数值底线、缺少 8 个实机 OSS 标杆与在线 Tier-1 注册表工具、也缺少独立上下文的 `uiux-finish-gate` 强裁决闭环。**日常前端架构、构建、精修与多 Agent 协作统一首选 `uiux-architect` + `uiux-finish-gate`**；若仅需极简口头设计原则参考，二者理念同源且无根本冲突，但同一任务不要同时加载以免重复消耗上下文。 |
| **`impeccable` (v4.8.0)** | `~/.omp/agent/skills/impeccable/` 与 `~/.pi/agent/skills/impeccable/`（两份硬编码路径副本 + 16MB 闭源原生二进制） | **跨端统一替代**：`beauti` 吸收了 `impeccable` 最核心的思想精华（4 种 Surface Mode、Operate 四贡献限制、Browser Surfaces 定制、新鲜上下文 4 裁决词），同时**彻底消除其四大硬伤**——① 终结 `.omp`/`.pi` 双份拷贝与其余 7 端 Agent 全盲的生态碎片；② 移除 16MB 闭源二进制锁定与在线 roll API 遥测风险；③ 补齐其缺失的复杂业务应用 IA 推导引擎、中文 CJK 硬工艺与动态外部标杆查询；④ 用轻量分级路由替代过重的强制仪式链。 |
| **`baoyu-imagine`** / **`imagegen`** | `~/.agents/skills/baoyu-imagine/` & Codex 内置 `.system/imagegen/` | **清晰上下游委派**：`uiux-architect` 负责页面信息架构、视觉方向与配图构图/色调/留白约束；凡页面需要**真实摄影、产品主视觉、编辑插画、质感背景**时，由 `uiux-architect` 明确委派给 `baoyu-imagine`（跨端）或 `imagegen`（Codex）生成真实资产，严禁前端代码用丑陋手搓 SVG 或纯灰占位块敷衍。 |
| **`ai-motion-director`** / **`video-shotcraft`** / **`lemo-opuscar`** / **`openmontage`** | `~/.agents/skills/` 共享池（视频短片、Remotion/HyperFrames 宣传片与系列课程制作） | **媒介边界零重叠**：**Web/App 实时交互微动效、CSS View Transitions、60fps 手势与页面状态过渡**完全归 `uiux-architect`（遵循 `interaction-experience.md` 与 `60fps.design`/`transitions.dev` 动态参考）；**前端页面完工后要制作产品宣传片、录屏镜头卡合成、短片或课程视频**，则交接给 `video-shotcraft` / `ai-motion-director` / `lemo-opuscar`。 |
| **`lark-apps`** | `~/.agents/skills/lark-apps/`（飞书妙搭 Spark/Miaoda 托管全栈应用） | **平台边界**：仅当用户明确要求开发/部署到飞书妙搭（`/app/app_xxx`、`*.aiforce.cloud`）时走 `lark-apps` 平台部署流；其前端页面自身的 IA 与视觉体验仍可复用 `uiux-architect` 的设计契约与反 Slop 底线。 |
| **`open-design`**（本地服务） | `~/AI/git/open-design/` + `open-design.service` | **运行外壳彻底取代，静态语料降级只读复用**：停止依赖其 4GB 常驻守护进程与高失败率 MCP 队列，仅保留磁盘上的 `design-systems/`（150 套品牌 `DESIGN.md`）供 `beauti-design lookup --source local-ds` 零开销按需查阅。 |

---

## 附录：核心可执行资产索引

> 注：含个人本地环境信息与历史书签的原始调研底稿已通过 `.gitignore` 保留在本地 `research/` 目录中，不随公开仓库分发；所有经实证提炼的方法论、8 大开源标杆 Token 图谱、动态查询路由与验收量表均已完整沉淀至以下公开模块：

- [skills/uiux-architect/SKILL.md](../skills/uiux-architect/SKILL.md) — 资深 UI/UX 架构 + 交互 + 视觉 + 体验主技能入口
- [skills/uiux-architect/references/oss-benchmarks.md](../skills/uiux-architect/references/oss-benchmarks.md) — 8 大明星开源前端产品实机测绘 Token 与可借机制图谱
- [skills/uiux-architect/references/dynamic-research.md](../skills/uiux-architect/references/dynamic-research.md) — Tier-1/2 活体动态检索目录、Tier-3 排除名单与借机制不借皮肤协议
- [skills/uiux-finish-gate/SKILL.md](../skills/uiux-finish-gate/SKILL.md) — 新鲜上下文独立视觉与体验验收门禁技能
