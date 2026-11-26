# 视觉工艺与美学底线（Visual Craft & Aesthetic Floor）

> **加载时机契约（Strict Timing）**：本模块**仅在信息架构（IA）、呈现范式与视觉方向锁定后、动手编写 UI 样式与组件代码前一刻加载**。严禁在早期需求探索或 IA 规划阶段加载，以免局部视觉细节过早收窄结构探索空间。
> **核心准则**：全部规则采用精确数值与可测量断言，零模糊形容词、零自相矛盾条款；所有色彩与对比度判断必须通过 `beauti-design color` 实测，严禁肉眼估色。

---

## 一、一代与二代 AI Slop 命名清单及防矫枉过正护栏

反 AI 味不能靠模糊的“看起来更高级”，而必须给模型的默认反射逐一命名并精准拦截。

### 1.1 一代 AI Slop（经典视觉陈词滥调）
以下模式缺乏真实品牌依据时，属于高置信 AI 模板特征，默认禁止：

| 命名反模式 | 典型表现 | 正确替代方案 |
| --- | --- | --- |
| **无源紫/靛蓝/青紫渐变** | 任意工具或 B 端产品默认套 `#6366F1` / `#7C3AED` / 紫→青渐变（OKLCH 色相落入 `270°–330°` 且无品牌资产依据） | 从业务领域提炼材质与中性色板；高饱和强调色仅配给 1 个主锚点 |
| **标题青紫渐变字 (`gradient-text`)** | 主标题中间几个关键词套用 `background-clip: text` 青→紫渐变 | 用纯色高对比、字重反差或 1 个实底强调色词/卡建立视觉重心 |
| **深蓝毛玻璃发光卡堆砌** | 深藏青底（如 `#06091c`）+ 满屏 `backdrop-blur` 玻璃卡 + 霓虹描边/径向光晕 | 使用清晰的中性暗灰阶梯 + 1px 低透细线（或零边框色面分层） |
| **卡片套卡片 (`card-in-card`)** | 卡片内部再嵌套带边框和阴影的子卡片，制造多层套娃噪音 | 外层定容器后，内部改用间距、发丝分隔线或背景微色差分组 |
| **均匀 4-KPI 指标墙** | 任意后台顶部条件反射式塞入 4 张等宽等高、配假 `+12.5%` 徽章的指标卡 | 按 Jobs Map 只呈现当前决策真正需要的指标条或紧致数据带 |
| **左彩条圆角卡片** | 大圆角卡片左侧硬贴 `border-left: 4px solid` 亮色条 | 用微弱语义底色、顶部 2px 低饱和色条或状态图标表达分类 |
| **占位假文案与 Emoji 图标** | 造假品牌名（Kestrel/Halcyon/Acme）、空洞套话（Seamless/Elevate/Tapestry）、用 🚀✨🔥 替代界面图标 | 全部使用真实业务实体与动作化文案；图标严格走成熟线性图标库 |

### 1.2 二代 AI Slop（2026 新默认反射）
当模型被禁止使用一代紫蓝渐变后，会自动滑向以下四类新默认模板与迁移反模式：

1. **四大 2026 新默认簇（警惕盲套，绝非永久封杀）**：
   - **盲套暖纸衬线簇**：不管什么产品都默认暖奶油底 `#F4F1EA` + 高反差西文衬线标题 + 陶土红 `#D97757` + 细线边框；
   - **纯黑单霓虹边簇**：纯黑底 `#000` 配单一高饱和荧光发光描边；
   - **细线报纸伪编辑簇**：1px 全框线报纸栏 + 斜体衬线 + 全大写宽字距等宽 Eyebrow + `01 / 02 / 03` 编号；
   - **伪新粗野主义簇**：无语境粗黑边框 + 硬偏移实体阴影。
2. **16 个“训练数据条件反射字体”警戒清单**：
   `Fraunces`、`Playfair Display`、`Cormorant`、`Lora`、`Crimson`、`Newsreader`、`Syne`、`Space Grotesk`、`Space Mono`、`IBM Plex`、`Inter`（被直接拿来做高展示度品牌 Display 标题时）、`DM Sans / DM Serif`、`Outfit`、`Plus Jakarta Sans`、`Instrument Sans`。
   > **准确用法**：上述字体**并非全面禁用**，而是“反射警戒词”——若项目未论证为何匹配该字体、只是手滑默选，必须重新审视并替换为契合领域语境或原生系统/专业排印栈的字体。
3. **反模式迁移警示（实证陷阱）**：
   - **五彩纸屑滥用（Confetti Abuse）**：压制旧模板后，模型极易在完成态/弹窗中滥用五彩纸屑动画（实证发生率 >26%），非真正高价值里程碑严禁使用；
   - **无刻度装饰假图**：用无真实坐标轴、脱离比例尺的进度条或波浪线充当可视化。
4. **Vercel 17 条命名 AI 反射（`Reject generated-design reflexes`）**：
   - ① 全大写宽字距眉题（ALL-CAPS tracked eyebrow）；② 文案泛滥破折号（em dash `—`）；③ 装饰性渐变/光晕/毛玻璃；④ 居中 Hero + 下方均匀三栏卡片网格；⑤ 重复堆砌的指标卡；⑥ 把普通元数据（日期、作者、版本号）全塞进圆角胶囊 pill；⑦ 卡片套卡片；⑧ 把每张图表强行包进暗色大圆角黑盒；⑨ 脱离真实比例尺的伪进度条；⑩ 不同信息问题套用完全相同的区块剪影；⑪ 末尾写一段废话复读机式总结段；⑫ 在页面正文里写“本页分为三个部分……”等元叙述；⑬ 全屏每个卡片平均用力导致缺乏唯一焦点；⑭ 把不该折叠的静态关键信息藏进 hover；⑮ 用花哨装饰图标掩盖信息层级缺失；⑯ 同一语义混用多种视觉符号；⑰ 盲目模仿单页营销风格侵蚀操作型工作台。

### 1.3 防矫枉过正护栏（Anti-Overcorrection Guardrail）
> **核心铁律：加选项与外观防撞账本，绝不封杀合法外观家族。**

- **严禁退化为“冷灰黑白线框反设计”**：实证表明（`huashu-design` 盲选与 Vercel `design.md` 警示），将暖纸衬线、深底单点缀或编辑网格一刀切封杀后，界面会坍缩成冰冷、平庸、毫无辨识度的灰白表格线框。
- **区分“盲套反射”与“领域正当选择”**：
  - 暖纸 + 朱砂红用于建筑/知识蓝图或深度阅读（如 `html-ppt Blueprint`）是高水准表达；盲套给实时高频量化控制台则是 Slop。
  - 衬线体用于研究型暗色知识图谱（如 `Understand-Anything` 的 `DM Serif Display`）或长文阅读是高级出版物气质；盲套给系统配置面板则是戏服。
- **跨项目防撞而非禁令**：新建独立视觉系统时，调用 `beauti-design seed` 检查近期项目外观指纹账本（仅防连续 3 个项目撞色板/字体/骨架，绝不写入全局默认审美），通过扩展选项而非扩充黑名单保持多样性。
- **单一温度签名（One Human Signature Touch）**：遵循香奈儿法则（出门前摘掉多余装饰），但在冷静克制的系统里保留 **1 处贴合业务的人性化笔触**（如 Paperclip 的微笑双色 Agent 胶囊、Voicebox 的 `Caveat` 手写 `try me!` 批注、Understand-Anything 的 3% 胶片噪点）——绝不处处加戏，也绝不抹成死板线框。

---

## 二、领域材质隐喻与色彩纪律

### 2.1 领域材质隐喻定色法（Domain Material Metaphor）
跳过“蓝色代表科技、紫色代表 AI”的贫瘠联想，直接从产品所属的物理/行业世界提炼表层材质与色板（详细标杆拆解见 [oss-benchmarks.md](./oss-benchmarks.md)）：

| 材质世界 | 适用业务原型 | 实测表层与强调色配方 | 视觉约束 |
| --- | --- | --- | --- |
| **纯中性 OKLCH 仪器灰** | 运营控制面、Agent 治理、高密度后台 | 画布 `oklch(0.205 0 0)` · 卡片 `oklab(0.205 0 0 / 0.86)` · 1px 描边 `oklch(1 0 0 / 0.1)` · 仅状态色与主行动着色 | `backdrop-filter: 0`，chrome 归零，密度只来自信息 |
| **书房黑曜石 + 羊皮纸金** | 知识图谱、代码架构探索、深度研究工具 | 四阶暖黑 `#0a0a0a → #111111 → #141414 → #1a1a1a` · 羊皮纸文字 `#f5f0eb` · 复古金 `#d4a574` · 3% 细噪点 | 13 类语义节点色全部压低饱和度，仅用于 2px 顶条与圆点 |
| **黑胶暗调 + 缎面黄铜** | 音频工作站、硬件级创作软件、媒体工坊 | `#0a0a0a`（窄轨）→ `#0f0f0f`（画布）→ `#141414`（悬浮面板）· 黄铜金 `#ac8c39`（`hsl(43 50% 45%)`） | 强调色仅用于主 CTA、选中卡 1px 金边与生成坞 50% 透金描边 |
| **暖建筑蓝图纸 + 朱砂红** | 架构汇报、知识图鉴、深度叙事文档、编辑出版 | 暖纸底 `#f0eae0` · 纯白内容卡 `#ffffff` · 墨黑 `#1a1a1a`（`2px` 版画边）· 朱砂陶土 `#b5392a` | 严禁毛玻璃与荧光梯度，靠实色反白单焦点卡制造视觉重力 |
| **macOS 石墨暗灰** | 开发者工具、多配置面板、系统级控制台 | `#161618`（侧栏）→ `#1c1c1e`（画布）→ `#26262a`（控件）→ `#2e2e33`（卡片）· 1px `#3e3e45` | 配合系统原生字体与桌面紧凑字阶（正文 `14px` / H1 `16px`） |

> **商业形态红线**：面向线下实体、医疗诊所、律所、消费服务或传统制造业的非 Tech 产品，**禁止**使用深黑荧光首屏、Shader 粒子特效与赛博发光背景，优先真实摄影、自然纸面/浅色表层与清晰实色块。

### 2.2 色彩配给与职责隔离硬规则
1. **强调色是声望货币（Accent as Prestige Currency）**：高饱和品牌强调色在单屏中必须稀缺配给（面积占比建议 ≤ 10%），仅授予主行动按钮、当前选中态与唯一视觉焦点，绝不用作装饰性底板或全屏图标上色。
2. **1-of-N 唯一实底焦点卡（One Focal Hero）**：在 3–4 步流程卡、套餐定价表或核心能力对照中，只将**最关键的那 1 项**填充饱和强调色底（配克制同色扩散阴影或反白文字），其余卡片保持中性底色与细线，瞬间建立 3 秒阅读动线。
3. **动作色与状态色绝对分离**：
   - 主操作按钮（Action Accent）与系统语义状态（`success / warning / danger / info`）**严禁共用同一色相**（例：健康监控或告警系统中，绿色代表“健康”，则主行动按钮绝不能用绿色）。
   - OKLCH 调整同色系明暗时，保持色相偏移 ≤ `8°`（例如冷蓝在暗化时若色相飘移超过 8°，视觉上会脏变成紫色）。
4. **多源高密度卡片的无边框染色分层法（NewsNow 模式）**：
   - 当同屏展示 4–9 个不同来源的独立滚动列表卡时，外层 `16px` 圆角托盘使用该来源主色 `30%–40%` 透明底色建立来源辨识，内层嵌套 `70%` 透底中性暗色（或浅色实白）内胆承载正文，实现**零 1px 实线边框**的高辨识护眼分层。

### 2.3 芯片底色 vs 裸图标色分离与 `color-mix` 衍生（Paperclip 工艺）
带浅色/半透明背景衬托的状态芯片（Chip/Badge），其文字色或底色**严禁直接复用到无背景衬托的裸图标（Bare Icon）上**。裸图标直接落在主画布上，必须单独校准至 **WCAG ≥ 3:1（非文本图形）**，小号文字/标签严格满足 **≥ 4.5:1**：

```css
:root {
  /* 芯片填充语义基色（用于柔和背景） */
  --status-neutral-chip: #a8aeb2;
  --status-warning-chip: #f59e0b;
  --status-success-chip: #22c55e;

  /* 独立校准的浅色裸图标色（无背景衬托下实测 WCAG >= 3:1） */
  --status-neutral-icon: #52585d; /* 对比度 7.21:1 on #ffffff */
  --status-warning-icon: #cc7a00;
  --status-success-icon: #16a34a;
  --status-danger-icon:  #dc2626;

  /* 单基色自动派生浅/深态柔和底与描边 */
  --status-warning-bg-light: color-mix(in oklab, var(--status-warning-chip) 8%, transparent);
  --status-warning-bg-dark:  color-mix(in oklab, var(--status-warning-chip) 12%, transparent);
  --status-warning-border:   color-mix(in oklab, var(--status-warning-chip) 25%, transparent);
}

.dark {
  /* 暗色裸图标必须同步提亮并适度退饱和（对 #2e2e33 卡片底均实测 >= 3:1） */
  --status-neutral-icon: #9ca3af; /* 5.32:1 on #2e2e33, 6.70:1 on #1c1c1e */
  --status-warning-icon: #e5a024;
  --status-success-icon: #34b36a;
  --status-danger-icon:  #e86868;
}
```

### 2.4 暗色模式色度校准四铁律（CC-Switch 工艺）
暗色模式绝不是“把亮色反相或黑底配纯白字”，必须逐项执行四步校准并用 `beauti-design color` 验证：

1. **禁止纯白 `#ffffff` 正文铺屏**：暗色主文字锁定 `#e4e4e7`（冷中性）或 `#f5f0eb`（暖编辑），次级文字 `#ababb3` / `#a39787`，三级可读元信息锁定 `#9a9aa2`（冷中性，对 `#2e2e33` ≥ `4.5:1`）或 `#968a7c`（暖编辑，对 `#1a1a1a` 实测 `5.16:1`），确保全部可读次/三级文字对卡片底对比度 ≥ `4.5:1`（更低明度的 `#6b5f53` 对 `#1a1a1a` 仅 `2.76:1`，**仅限禁用态或纯装饰占位，严禁承载可读正文与关键元数据**）。
2. **实心主按钮暗态压暗降刺眼**：亮色模式高饱和主色（如 `#f97316` 亮橙）铺满按钮在暗底会发荧光，暗色下实心按钮主动降一档明度（如 `#ea580c`），文字链接则略提亮（`#fb923c`）。
3. **焦点环去霓虹化**：暗色输入框/按钮 `:focus-visible` 描边主动降饱和度（如 `#d77a3c` 替代刺眼亮橙），清晰可见但不发光抢镜。
4. **柔和底色只用 `10%–15%` 半透明叠加 + 语义徽章退饱和**：暗色下使用不透明的暗橙/暗黄底会发闷变成“脏棕色”，必须改用 `rgba(..., 0.10–0.15)` 或 `color-mix(in oklab, ..., 12%, transparent)`；多分类语义色在暗底同步退饱和（如蓝 `#0a84ff → #4a8fd9`、青绿 `#0d9488 → #2a9d8f`、紫 `#7c3aed → #8b74d6`）。

---

## 三、精确数值工艺底线（Numerical Precision Craft Floor）

编码前逐条落地，消除一切“肉眼觉得差不多”的粗糙感：

### 3.1 同心圆角定律与单旋钮乘法阶梯
- **同心圆角公式**：嵌套圆角必须满足 `outerRadius = innerRadius + padding + borderWidth`（仅当 `padding > 24px` 时内元素才视为独立视觉表面，不再强制同心）。
- **单旋钮乘法圆角阶梯**：以单一 `--radius` 锚定全局圆角语汇，严禁组件间随意拼凑 `rounded-[7px]` / `rounded-[13px]`：

```css
:root {
  --radius: 0.5rem; /* 8px 基准锚点 */
  --radius-xs: calc(var(--radius) * 0.6); /* 4.8px  微标/序号块 */
  --radius-sm: calc(var(--radius) * 0.8); /* 6.4px  紧凑控件/输入框 */
  --radius-md: var(--radius);             /* 8px    标准按钮/行高亮 */
  --radius-lg: calc(var(--radius) * 1.4); /* 11.2px 卡片/弹层 */
  --radius-xl: calc(var(--radius) * 1.8); /* 14.4px 大容器/抽屉 */
  --radius-pill: 9999px;                  /* 仅用于开关、真实标签胶囊或生成坞 */
}
```

### 3.2 图片内描边（Image Inner Outline）
防止浅色截图/照片边缘融进背景且绝不撑宽布局尺寸：

```css
.media-frame {
  outline: 1px solid oklch(0 0 0 / 0.1);
  outline-offset: -1px;
}
.dark .media-frame {
  outline-color: oklch(1 0 0 / 0.1);
}
```

### 3.3 光学对齐微调（Optical Alignment Nudges）
几何居中不等于视觉居中，关键控件做像素级光学补偿：
- **带前置/后置图标的按钮**：图标一侧内边距比纯文字侧少 `2px`（如 `padding-inline: 10px 12px`），抵消图标内部留白造成的视觉偏松；
- **播放三角形（Play Icon）**：实心三角形重心偏左，向尖端方向水平偏移 `+1px` 至 `+2px`（`translateX(1.5px)`）；
- **大字号标题与副标题左缘**：大号 Display 字体左侧常含字腔，必要时微调 `-0.04em` 左缘对齐下方正文。

### 3.4 Windows 强制高对比度保护（Forced-Colors Safety）
任何依赖 `box-shadow` 或微弱背景色差而非实线边框来定义边界的卡片、弹层、按钮，**必须**显式添加透明实线边框：

```css
.elevated-surface {
  border: 1px solid transparent;
  box-shadow: 0 8px 24px oklch(0 0 0 / 0.12);
}
```
在 `@media (forced-colors: active)` 下，浏览器会丢弃 `box-shadow` 但将透明边框渲染为系统高对比度描边，避免界面边界彻底消失。

### 3.5 Browser Surfaces 精细定制
定制浏览器默认原生表面，是区分“手工打磨产品”与“AI 拼装模板”性价比最高的细节信号：

```css
::selection {
  background: color-mix(in oklab, var(--accent) 22%, transparent);
  color: var(--text-primary);
}

input, textarea, [contenteditable] {
  caret-color: var(--accent);
}

:focus-visible {
  outline: 2px solid var(--focus-ring);
  outline-offset: 2px;
}

a {
  text-underline-offset: 0.2em;
  text-decoration-thickness: from-font;
}

/* 克制滚动条（避免在暗色界面出现粗糙亮灰原生条） */
* {
  scrollbar-width: thin;
  scrollbar-color: var(--border-strong) transparent;
}
```

### 3.6 机器数值像机器产出的（Machine Values Look Machine-Made）
任务编号（`PAP-1641`）、金额/股价/配额、百分比、时间戳、耗时、文件路径、Git Commit、端口号、配置策略参数，**全部强制等宽与等宽数字对齐**：

```css
.machine-value,
[data-numeric],
td[data-align="right"] {
  font-family: var(--font-mono);
  font-variant-numeric: tabular-nums;
}
```

### 3.7 应用/工作台默认收敛纪律（Application Default Convergence）
整合高频软件工程实践与 Flat/Compact 规范，面向所有 `Operate` 类工作台、后台、工具与嵌入式微件默认生效：
- **默认收敛、克制、常规**：辅助入口、设置、开关、工具按钮绝不抢夺主内容视觉中心；常规功能优先使用行业一眼可认的标准隐喻与控件，不为求异自造难懂图标。
- **字重作用域划分（零矛盾）**：
  - **密集操作界面（`Operate` 控件/表头/标签/嵌入微件）**：字重严格限制在 **`400` 与 `500`**（禁用 `600`/`700` 避免致密区笨重糊成一团）；
  - **展示与叙事主标题（`Persuade` / `Experience` / Deck H1）**：允许按品牌张力使用 `600`–`900` 粗黑大字压住页面重心，但不下放到微件正文。
- **句首大写与禁句中加粗**：英文 UI 标签、按钮、图表与 SVG 标题一律使用 **Sentence case**（句首大写），禁用 Title Case 与无意义全大写；正文中**严禁句中加粗**，实体名/路径/命令用行内代码样式区分，加粗只留给标题与字段标签。
- **剥离一层仍成立**：优先用**位置、间距、分组、表面微色差、hover、tooltip 与状态反馈**建立层级，不默认给每个容器同时叠 `border + shadow-lg + backdrop-blur`。
- **间距审计优先律**：“如果一个界面看起来别扭却说不清原因，大概率是间距比例错了。”发现不协调时，先检查组内/组间边距（保证组间 ≥ 2× 组内）与容器对齐基准线，严禁靠堆加线条、阴影或底色补救。

### 3.8 渐进增强超椭圆圆角（`corner-shape: squircle`）
在支持现代 CSS `corner-shape` 的 Chromium 渲染引擎中渐进启用苹果级连续曲率圆角，并采用经几何验证的 **`1.84×`** 半径补偿系数（匹配 45° 切角视觉圆润度），同时显式排除全圆胶囊与小控件：

```css
@supports (corner-shape: squircle) {
  .squircle-surface {
    corner-shape: squircle;
    border-radius: calc(var(--surface-radius, var(--radius-lg)) * 1.84);
  }
  /* 显式豁免全圆、滑块、开关、单选框与小胶囊，回归标准 round */
  .rounded-full,
  [role="switch"],
  [role="slider"],
  [role="radio"],
  .badge-pill {
    corner-shape: round;
  }
}
```

### 3.9 显式语义化 Z-Index 空间契约
全应用层叠顺序必须在样式入口集中声明，**绝对禁止在组件中散落 `z-[999]` / `z-[9999]` 等魔法数字**：

```css
:root {
  --z-base: 0;            /* 常规文档流 */
  --z-sticky: 20;         /* 粘性表头、内嵌工具栏、吸顶筛选条 */
  --z-nav: 30;            /* 固定顶栏与侧边主导航 */
  --z-drawer-bottom: 45;  /* 底部终端抽屉 / 嵌入式控制条 */
  --z-sheet-docked: 46;   /* 停靠式详情抽屉 / 侧边检查器 */
  --z-floating-media: 48; /* 悬浮预览窗 / 画中画播放器 (47–49 区间) */
  --z-overlay: 50;        /* Dialog / Modal / Popover / Command Palette (50+) */
  --z-toast: 60;          /* 全局轻量 Toast 通知（非阻塞，最高层） */
}
```

---

## 四、CJK 与中文优先排印及本土化硬规则

西方中心设计规范直接照搬到中文界面必然造成行宽错乱、字形挤压与字体断裂。所有含中文（或中英混排）界面必须严格遵守以下五条硬规则：

### 4.1 西文在前，CJK 回退显式声明（尤其衬线模式）
拉丁字体必须写在字体栈前面（让数字与英文单词命中优质西文字形），紧跟明确的 CJK 字体族；**凡启用西文衬线字体，必须显式声明中文宋体/明体，严禁留空导致汉字静默回退为黑体**：

```css
:root {
  /* 高清晰 UI 无衬线（支持桌面零延迟原生栈或自托管 InterVariable） */
  --font-sans: "InterVariable", "Inter", -apple-system, BlinkMacSystemFont,
    "SF Pro Text", "PingFang SC", "Hiragino Sans GB", "Noto Sans SC",
    "Source Han Sans SC", "Microsoft YaHei", sans-serif;

  /* 出版/阅读衬线（中英衬线气质严格配对，杜绝中文回退黑体） */
  --font-serif: "Newsreader", "Georgia", "Songti SC", "STSong",
    "Noto Serif SC", "Source Han Serif SC", "SimSun", serif;

  /* 机器数值与代码等宽 */
  --font-mono: "JetBrains Mono", "Paper Mono", ui-monospace, SFMono-Regular,
    Menlo, Consolas, "PingFang SC", "Noto Sans SC", monospace;
}
```
> 若面向多语言环境（如越南语、日文），针对特定语言缺字风险使用 `:root:lang(vi)` / `:root:lang(ja)` 显式切到系统完备字族。

### 4.2 中文行高基准锁定 `1.7–1.8`
汉字为满方框高密度结构，直接套用英文 `1.4–1.5` 正文行高会严重糊成一团：
- **中文正文与长阅读（`Read` / 详情说明 / 报告段落）**：行高严格锁定 **`1.7–1.8`**（字号推荐 `15px–16px`）；
- **高密度工具台控件与表格行（`Operate`）**：列表/导航/短字段标签可收紧至 `1.45–1.55`（如 `14px / 20px–22px`），但多行中文描述段落依然保持 ≥ `1.65`。

### 4.3 严禁对中文施加负 `letter-spacing`
- 负字距（`-0.02em` 至 `-0.05em`）仅适用于拉丁大字号展示标题（`>= 28px` 且限 `:lang(en)` 或显式标注的纯英文/数字 Display 元素）；
- **汉字严禁使用任何负值 `letter-spacing`**（否则偏旁部首粘连发挤）。中文正文与标题保持 `letter-spacing: 0`；11px–12px 极小中文元标签可适度增加 `+0.01em` 至 `+0.02em` 提高清晰度。

### 4.4 严禁使用 `ch` 单位控制中文行宽
CSS `1ch` 等于当前字体中拉丁数字 `0` 的宽度，约为全角汉字宽度的一半且随西文字体剧烈波动——给中文容器写 `max-width: 65ch` 会导致每行字数失控。
- **正确做法**：中文正文阅读容器一律使用 **`em`**（推荐 `32em–42em`，即每行约 32–42 个汉字）或精确 **`rem` / `px`**（推荐 `540px–680px`）。
- **中文多行列表左缘锚定**：高密度中文榜单/条目列表（如资讯流、排期列表）推荐使用 `6px` 圆角极淡底色序号块锚定左侧纵轴，比纯数字或圆点扫读效率更高。

### 4.5 本土领域语义色槽位显式声明
严禁把欧美习惯硬编码为全人类默认。凡涉及涨跌、绩效、风险或文化敏感色，必须在项目 `DESIGN.md` 与 `tokens.css` 中建立**语义槽位**并显式标注区域约定：
- **金融/行情语义槽位**：使用 `--metric-up` / `--metric-down` 而非写死 green/red——**中国 A 股/港台/东亚本土市场默认红涨绿跌**，美股/国际/加密市场默认绿涨红跌（支持用户或项目级配置一键切换），并始终搭配 `▲ / ▼` 或 `+ / -` 符号满足色觉障碍无障碍要求。
- **数值格式本地化**：中文业务语境按习惯支持 `万 / 亿` 分级或千分位对齐，始终绑定 `tabular-nums` 与明确单位。
