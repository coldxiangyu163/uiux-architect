# `uiux-architect` — 资深 UI/UX 多 Agent 前端设计指导体系

> 让你的每一个 Coding Agent（Claude Code、Codex、Antigravity / AGY、Gemini CLI、OpenCode、Pi、OMP、Hermes、Cursor、Copilot）都具备**资深 UI/UX 架构师 + 交互设计师 + 视觉设计师 + 体验设计师**的四维工程判断力——支持在线/离线动态检索、零常驻守护进程、零路径硬编码，以开放 Agent Skills 标准全面取代本地 `open-design` 重型服务。

---

## 核心价值主张

- **告别微观管理审美**：你只需描述业务目标与真实使用场景，Agent 自主按 `Surface Mode`（Persuade / Operate / Read / Experience）+ `Jobs Map` + 8 大上线级开源标杆矩阵选出最优信息架构与呈现范式，拒绝千篇一律的“左栏 + 4 KPI 卡 + 表格”。
- **双 Skill 渐进披露 + 建造验收隔离**：主力设计大脑 `uiux-architect`（`< 9.5KB` 入口，按需加载 1–3 份最窄专业规范）与独立质检门禁 `uiux-finish-gate`（`< 6KB`，新鲜零历史上下文 + 跨模型 Outside Voices）彻底解耦，杜绝“自己写完自己夸”。
- **动态参考查询，不止静态记忆**：`beauti-design lookup` 默认纯离线检索内置精选索引、8 大实机 OSS 标杆与本机只读 `DESIGN.md` 品牌语料；传入 `--live` 实时查询 `ui-skills.com`（844 技能）、`vercel.com/design.md`、`reactbits.dev/llms.txt`、`aceternity`、`21st.dev`、`60fps.design`、`styles.refero.design` 等实测可用端点，严格执行**「只借机制层，不借表达层」**。
- **零依赖确定性工具链（Gate-0 → Gate-1 → Gate-2）**：纯 Python 3 标准库 + Node 22+ 内置模块实现静态反 Slop/CJK 预检、OKLCH & WCAG 2.1 色彩实测、加密熵种子防撞账本，以及多视口逐屏满分辨率浏览器截图（无浏览器时强制报 `DEGRADED`，绝不虚假放行）。
- **彻底取代本地 `open-design` 守护进程**：摆脱 30.9% 运行失败率、9.3 分钟中位延迟、4.1GB 峰值内存与 `.od/memory` 跨项目串味；在当前项目代码库与上下文中零延迟工作，同时可选只读复用磁盘上的 150 套品牌 `DESIGN.md`。

完整实证数据与系统设计蓝图请阅读：[docs/GUIDANCE-ARCHITECTURE.md](./docs/GUIDANCE-ARCHITECTURE.md)。

---

## 30 秒快速上手

在仓库根目录执行：

```bash
# 1. 一键全局软链安装（单一真相源 ~/.agents/skills/ -> 覆盖全部 10 端 Agent + ~/.local/bin/beauti-design）
./bin/install-skills.sh --global

# 2. 检查全部 Agent 软链与 CLI 就绪状态
./bin/install-skills.sh --check
```

更多安装选项：

```bash
# 仅预览变更，不触碰文件系统
./bin/install-skills.sh --global --dry-run

# 仅安装到指定项目（写入 <project>/.agents/skills/ 与 .claude/skills/）
./bin/install-skills.sh --project /path/to/your-app

# 安全卸载（仅移除指向本仓库的软链，绝不误删其他 Skill）
./bin/install-skills.sh --uninstall
```

> 确认 `~/.local/bin` 在你的 `PATH` 中，即可在任意项目目录直接执行 `beauti-design <subcmd>`。

---

## 日常跨 Agent 调用示例

所有已接入的 Agent（Claude Code / Codex / AGY / Gemini / OpenCode / Pi / OMP / Hermes / Cursor / Copilot）均原生识别 `uiux-architect` 与 `uiux-finish-gate`，直接用自然中文触发 5 种运行模式：

### 1. `Explore` 模式（0→1 新产品 / 方向未定）
> “用 `uiux-architect` 帮我设计一个 A 股买方投研终端的 5 视图工作台。先别直接定死皮肤，查一下最新行业标杆，给我 2–3 套信息架构真正不同的低保真对比方向让我拍板。”

### 2. `Build` 模式（在真实业务代码库中实现功能页）
> “用 `uiux-architect` 给 `/orders` 实现多维度筛选和详情抽屉。读一下项目现有的 `package.json` 和 `DESIGN.md`，补齐 loading/empty/error/partial 全状态，并跑完 `beauti-design lint`、`color` 和多视口截图。”

### 3. `Refine` 模式（存量界面打磨 / 中文直觉吐槽）
> “这个模型配置页看着很怪、按钮很突兀、暗色下文字发刺。用 `uiux-architect` 走 Refine 模式，严守现有品牌色和组件体系，截实图做间距与暗色色度校准，只改最伤的 3 处。”

### 4. `Handoff` 模式（多 Agent Swarm / Worktree 并行前置契约）
> “用 `uiux-architect` 的 Handoff 模式，先为这次重构产出项目根目录的 `DESIGN.md`、`SURFACE-SPEC.md` 和单一真相源 `tokens.css`，方便我后面开多个 Codex/Claude Worktree 并行开发。”

### 5. `Audit` / 独立终检门禁（Fresh-Context `uiux-finish-gate`）
> *(新开一个独立会话、子 Agent，或切换到异构模型如 Codex / Gemini)*  
> “用 `uiux-finish-gate` 独立验收当前 `http://127.0.0.1:5173`（或本次 Git Diff）的视觉与体验完成度：跑 `beauti-design capture` 逐屏看原图，按 6 维量表与对抗人格打分，给出 `recapture / rebuild / fix / ship` 明确裁决和必须保留的签名特征。”

---

## `beauti-design` CLI 工具速查

统一调度器位于 `bin/beauti-design`（安装后位于 `~/.local/bin/beauti-design`），核心子命令零第三方依赖、零静默遥测：

| 子命令 | 底层脚本 | 核心用途 | 常用示例 |
|---|---|---|---|
| **`lint`** | `preflight-lint.mjs` | Gate-0 静态反 AI Slop / CJK 排印 / 无障碍 / 60fps / 原始 Hex 泄漏预检（15 条低误报规则） | `beauti-design lint ./src --strict`<br>`beauti-design lint ./index.html --json` |
| **`color`** | `color-audit.py` | 精确计算 WCAG 2.1 对比度、OKLCH 坐标与色相漂移、暗色模式色度工艺告警 | `beauti-design color ./src/tokens.css`<br>`beauti-design color --fg "#e4e4e7" --bg "#1c1c1e" --role text` |
| **`lookup`** | `ref-lookup.mjs` | 检索内置 Tier-1/2 注册表、8 大实机 OSS 标杆、本地只读 `DESIGN.md`；`--live` 透明在线拉取 | `beauti-design lookup "control plane" --source oss`<br>`beauti-design lookup motion --source tier1 --live`<br>`beauti-design lookup linear --source local-ds` |
| **`seed`** | `entropy-seed.mjs` | 为 `Explore` 生成 12 字节加密熵种子 + 结构破局轴，并通过本机防撞账本检查近 3 项目是否撞衫 | `beauti-design seed --project stock-terminal`<br>`beauti-design seed --project stock-terminal --record-fingerprint '{"palette":"dark-warm-vermilion","typography":"sans+mono","layout":"control-plane"}'` |
| **`capture`** | `visual-capture.mjs` | 自动探测 Playwright 或无头 Chromium，生成多视口**逐屏满分辨率 PNG** + DOM 几何遥测 `capture-report.json`；无浏览器退出码 `2` 并明示 `DEGRADED` | `beauti-design capture http://127.0.0.1:5173 --out ./tmp/cap --slices`<br>`beauti-design capture ./dist/index.html --viewports 1440x900,1024x768,480x800,390x844 --json` |

> 退出码约定：`0` = 通过 / 成功；`1` = 存在 `BLOCKER` 违规（或 `--strict` 下的 `WARN`）/ 执行错误；`2` = 参数错误或 `capture` 无可用浏览器进入 `DEGRADED` 态。

---

## 仓库目录结构

```text
uiux-architect/
├── README.md                              # 本文件：30 秒上手与 CLI 速查
├── AGENTS.md                              # 面向所有维护本仓库的 Coding Agent 的工程红线
├── LICENSE                                # MIT License
├── .gitignore                             # 隔离本地私有调研底稿（research/）与临时产物
├── docs/
│   └── GUIDANCE-ARCHITECTURE.md           # 四维设计体系、动态查询、多 Agent 编排与架构总蓝图
├── evals/
│   └── briefs.md                          # 8 套真实业务回归评测题 + 反例对照变体（跨模型防退化）
├── bin/
│   ├── beauti-design                      # 统一 CLI 调度器（lint | color | lookup | seed | capture）
│   └── install-skills.sh                  # 幂等跨 10 端 Agent 软链安装器
└── skills/
    ├── uiux-architect/                    # 主力 Skill：资深 UI/UX 架构 + 交互 + 视觉 + 体验总监
    │   ├── SKILL.md                       # 精炼入口（< 9.5KB，5 模式路由 + 渐进披露索引）
    │   ├── references/
    │   │   ├── ia-paradigms.md            # Surface Mode、Jobs Map、App 8 范式、图表语法与钻取
    │   │   ├── dynamic-research.md        # Tier-1/2 在线检索协议、Tier-3 排除清单与借机制不借表达
    │   │   ├── visual-craft.md            # 反一/二代 Slop、暗色色度学、数值工艺底线与 CJK 硬规则
    │   │   ├── interaction-experience.md  # 全状态机矩阵、体验连续性、UX 阈值与 60fps 动效工程
    │   │   ├── stack-and-components.md    # 权威组件选库表、框架防坑与资产/视频下游边界
    │   │   ├── design-contract.md         # 双文件多 Agent 契约、单源 Token 与项目隔离品味演进
    │   │   └── oss-benchmarks.md          # 8 大上线开源项目实测 Token 与可借机制速查图谱
    │   ├── templates/
    │   │   ├── DESIGN.md.template         # 兼容 google-labs-code/design.md 的双层设计系统模板
    │   │   └── SURFACE-SPEC.md.template   # 多 Agent 页面 IA、状态机与验收断言交接模板
    │   └── scripts/
    │       ├── color-audit.py             # Python 3 stdlib OKLCH & WCAG 2.1 色彩审计
    │       ├── preflight-lint.mjs         # Node 22+ 静态反 Slop / CJK / A11y / 60fps 预检
    │       ├── ref-lookup.mjs             # 离线/在线 Tier-1/2 + OSS + 本地只读 DS 检索
    │       ├── entropy-seed.mjs           # 加密熵种子生成 + 本机外观指纹防撞账本
    │       └── visual-capture.mjs         # Playwright / Chromium 多视口逐屏抓拍与几何遥测
    └── uiux-finish-gate/                  # 独立验收 Skill：新鲜上下文视觉/UX/工艺终检官
        ├── SKILL.md                       # 精炼入口（< 6KB，隔离评审流程与 4 硬裁决词）
        └── references/
            └── review-rubric.md           # 6 维评分、1-10 锚点、5 对抗人格与 Diff 回归分级
```

---

## 本地 `open-design` 可选停用与静态语料保留

当你验证 `./bin/install-skills.sh --check` 与 `beauti-design lookup` 正常后，可随时关闭本地重型 `open-design` 守护进程以释放端口（`56664`/`56665`）与最高 4.1GB 内存，同时**无损保留**其磁盘上的 150 套 `DESIGN.md` 品牌语料供零进程只读查阅：

```bash
# 1. 停止并取消开机自启（不会删除磁盘文件）
systemctl --user stop open-design.service
systemctl --user disable open-design.service

# 2. 验证零守护进程下仍可只读检索 150 套品牌语料（也可通过 BEAUTI_LOCAL_DS_DIR 指定自定义目录）
beauti-design lookup stripe --source local-ds
```

如曾在 `~/.pi/agent/mcp-adapter.json` 中挂载过 `open-design` MCP，可同步移除该条目以避免 Pi 意外走入旧的外部 `start_run` 队列。
