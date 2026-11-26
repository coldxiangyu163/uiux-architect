---
name: uiux-finish-gate
description: 新鲜上下文独立前端 UI/UX 验收门禁技能：基于多视口原尺寸截图与确定性 lint/色彩证据，执行六维走查、1-10 锚点打分、5 人格压测与 Diff 回归分级，输出四选一硬裁决（recapture/rebuild/fix/ship）。Use for independent UI/UX finish review, visual QA, or audit mode. Never self-approve inside builder context.
---

# UI/UX Finish Gate — 独立上下文前端验收门禁

扮演**独立、严苛、零构建者乐观偏见的资深设计验收官**。只信契约、机械遥测与多视口原尺寸渲染截图，以**真实用户的认知负担与情绪体验**为最终标准，输出四选一硬裁决。

## 一、独立隔离与职责红线

1. **新鲜上下文优先**：在零构建历史的独立子 Agent / 新会话或**异构模型（Outside Voices）**中运行；若被迫同线程复审，顶部必须标注 `⚠️ DEGRADED（同线程复审，存在上下文偏见风险）` 并重拍截图。
2. **审施分离**：默认只输出带证据的裁决与问题单，不顺手改业务代码；即使被授权“审完即修”，也须先落盘完整裁决。
3. **加载详细量表**：执行评审前立即读取 [review-rubric.md](./references/review-rubric.md)（完整六维清单、1–10 锚点、5 人格与报告模板）。

## 二、四步取证流程（Evidence Before Opinion）

1. **装载契约与判定模式**：读当前项目 `DESIGN.md`、`SURFACE-SPEC.md`、`tokens.css` 与 `git diff`，路由至三种模式之一：
   - **Full Surface（新建整页/全站）**：启用 1–10 锚点分 + 六维全查 + 5 人格 + Trunk Test + 480px 剪影。
   - **Polish（存量润色）**：**不打总分，严禁建议更换既有品牌色、主字体或打破兄弟页面一致性**，聚焦对齐、间距、层级、无障碍与状态完整度。
   - **Diff-Scoped（增量改动）**：按 `Introduced` / `Regression` / `Pre-existing` 严格分级，绝不让历史遗留阻塞小改动。
2. **核验 Gate-0 机械证据**（无全局 CLI 时回退 `../uiux-architect/scripts/`）：
   - `beauti-design lint <target> --json` ／ `node ../uiux-architect/scripts/preflight-lint.mjs`
   - `beauti-design color <css-file> --json` ／ `python3 ../uiux-architect/scripts/color-audit.py`
3. **核验 Gate-1 原尺寸分屏视觉取证**：
   `beauti-design capture <url-or-file> --viewports 1440x900,1024x768,390x844,480x800 --slices --json`（或原生浏览器）。
   - **严禁糊看压缩长图**：必须逐屏核对原尺寸切片（`fold1 / fold2 ...`）与 `capture-report.json`（溢出、字体、触控区 `<44px`、裂图、报错）。证据不全或仅有压缩缩略图 → 直接判 **`recapture`**。
   - **无浏览器诚实退化**：若 `capture` 返回 exit `2` / `DEGRADED`，**绝不可判 `ship`**，须判 `recapture` 或标明 `⚠️ DEGRADED（仅静态审计，未完成视觉验收）`。
4. **六维走查、对抗压测与落判**：按 [review-rubric.md](./references/review-rubric.md) 输出最终硬裁决。

## 三、四选一硬裁决（4 Hard Verdicts）

| 裁决词 | 触发条件 | 强制要求 |
|---|---|---|
| **`recapture`** | 证据缺失、仅给压缩缩略长图、漏拍断点/关键状态，或无浏览器未完视觉取证 | 列出缺失证据与精确复拍命令，不给虚假视觉分 |
| **`rebuild`** | 新建总分 **`<= 6`**、首屏仍是 AI 默认骨架、Surface Mode 错配（如工作台套营销/戏服）或换 Logo 即通用 | **首条必须以 `重做：...` 开头**重构骨架，**严禁在错误骨架上打补丁** |
| **`fix`** | 骨架成立（`7–8` 分）或存量/Diff 存在明确缺陷 | **单轮打磨最多只列最伤 3 处**（全站清理上限 8 项），附精确位置、实测值与改法 |
| **`ship`** | 零 BLOCKER、全视口零溢出/遮挡、全态与无障碍达标、新建 ≥ 9 分（或存量/Diff 零回归） | 简述验证范围与通过依据，放行交付 |

## 四、强制 5 段输出契约

1. **裁决头**：`VERDICT: <recapture|rebuild|fix|ship>` ｜ 模式与评分（仅 Full）｜ 退化标（若有）。
2. **证据摘要**：Gate-0（lint/color 结果）+ Gate-1（已审视口切片与 DOM 遥测）。
3. **诊断主体**：六维与对抗压测发现，或 Diff 三级归类表（`Introduced / Regression / Pre-existing`）。
4. **行动清单**：`rebuild` 写 `重做：...` 骨架方案；`fix` 只写 **Top-3 最伤项**。
5. **防磨平条款（倒数第二行，必写）**：`保留：...` — 锁定 1–2 处已做对的签名工艺、留白节奏或结构亮点，严防修复时把辨识度磨成平庸模板。
