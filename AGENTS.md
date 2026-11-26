# `AGENTS.md` — `beauti` 仓库维护与扩展规范

本仓库是跨 10 端 Coding Agent 的前端 UI/UX 指导技能与确定性校验工具的**单一真相源（Single Source of Truth）**。任何修改、扩展或重构本仓库的 Agent 必须严格遵守以下工程红线。

---

## 一、核心架构速览

- **双 Skill 分离**：
  - `skills/uiux-architect/`：设计规划、动态检索、契约产出与工艺编码指导。
  - `skills/uiux-finish-gate/`：新鲜隔离上下文的独立视觉、交互与体验验收门禁。
- **确定性工具链**：`skills/uiux-architect/scripts/`（由 `bin/beauti-design` 统一调度）与 `bin/install-skills.sh`（跨 Agent 幂等软链分发）。
- **本地调研底稿隔离**：本地 `research/` 含个人环境实证底稿，已通过 `.gitignore` 排除出公开仓库，严禁强制 `git add -f research/` 提交至公开远端。

---

## 二、不可违背的 8 条工程铁律

1. **渐进披露与字节上限（Progressive Disclosure）**
   - `skills/uiux-architect/SKILL.md` 必须严格 **< 10KB**（推荐控制在 **< 9,500 bytes**）。
   - `skills/uiux-finish-gate/SKILL.md` 必须严格 **< 6,000 bytes**。
   - 严禁把长篇案例、规则矩阵或样式模板直接塞回 `SKILL.md`；全部下沉至 `references/*.md` 或 `templates/*.template`，并在入口明确触发条件与加载阶段（单次任务仅引导读取 1–3 份最窄参考）。
2. **Frontmatter 最小跨 Agent 兼容子集**
   - `SKILL.md` YAML Frontmatter **只能包含 `name` 与 `description`**（`name` 小写连字符且与目录名完全一致；`description` 中英双语高信号、含反触发边界，≤ 350 字符）。
   - 严禁引入专有字段（如 `od:`）或宿主特定的 `allowed-tools` 路径前缀。
3. **零路径硬编码（Zero Hardcoded Paths）**
   - 严禁在任何 `SKILL.md`、`references/*.md`、`scripts/*` 或 `bin/*` 中硬编码 `~/.omp/`、`~/.pi/`、`/home/<username>/...` 作为必填路径。
   - 文档内链接一律使用相对路径（如 `./references/visual-craft.md`、`./scripts/preflight-lint.mjs`）；脚本一律基于 `import.meta.url`、`os.path.realpath(__file__)`、`$HOME`、`XDG_CONFIG_HOME` 或显式环境变量（如 `BEAUTI_LOCAL_DS_DIR`）定位资源。
   - 对本机可选静态语料（如 `~/AI/git/open-design/design-systems`）的探测必须是**纯只读且缺省静默跳过**，绝不得将其作为强依赖。
4. **核心脚本零第三方运行时依赖**
   - `color-audit.py`、`preflight-lint.mjs`、`ref-lookup.mjs`、`entropy-seed.mjs`、`bin/beauti-design`、`bin/install-skills.sh` **只能依赖 Python 3 标准库、Node 22+ 内置模块与 POSIX/Bash 工具**，严禁引入需要 `npm install` / `pip install` 才能运行的第三方包。
   - 仅 `visual-capture.mjs` 允许运行时自动探测已存在的 Playwright 或系统 Chromium；探测失败必须以退出码 `2` 输出结构化 `DEGRADED` JSON，禁止静默假装通过。
5. **零静默遥测与零默认外联**
   - 严禁在任何文档指令或脚本中加入匿名统计 ping、隐蔽外链或默认联网行为。
   - `ref-lookup.mjs` 默认纯离线执行，**仅在显式传入 `--live` 时**请求实测白名单端点，且必须配置超时与离线优雅降级。
   - 严禁将实测失效/反爬/登录墙站点（`appmotion.design`、`uiverse.io`、`landing.love`、`saaspo.com`、`mobbin.com`）作为自动化抓取源加入白名单。
6. **零内部规则自相矛盾**
   - 新增或修改审美/工艺/反 Slop 规则时，必须同步交叉检查 `references/visual-craft.md`、`scripts/preflight-lint.mjs`、`scripts/color-audit.py` 与 `uiux-finish-gate/references/review-rubric.md`，确保绝不重演“某规则强推 Serif、另一规则封杀 Serif”的内部互搏。
7. **项目级隔离，严禁跨项目风格污染**
   - 严禁新增向全局目录写入“默认视觉风格 / 全局主题记忆”的机制。
   - `~/.config/beauti/appearance-ledger.jsonl` 的唯一合法职责是**跨项目外观防撞衫告警**。
8. **安全分发与沙箱测试隔离**
   - `bin/install-skills.sh` 在 `--global` 模式下将 `~/.agents/skills/` 作为单一真相源，**不得**向 `~/.pi/agent/skills/` 或 `~/.omp/agent/skills/` 重复建链（二者原生扫描 `~/.agents/skills/`）。
   - 测试安装脚本或账本脚本时，**必须**使用独立沙箱目录（例如 `HOME=/tmp/beauti-sandbox`、`--ledger /tmp/beauti-sandbox/ledger.jsonl`），严禁在自动化测试中修改真实 `$HOME` 配置，测试后清理临时目录。

---

## 三、改动后的必跑验证清单

每次修改本仓库文件后，执行以下验证并确保全部通过：

```bash
# 1. 验证两个 SKILL.md 体积严守渐进披露预算（< 9,500B 与 < 6,000B）
wc -c skills/uiux-architect/SKILL.md skills/uiux-finish-gate/SKILL.md

# 2. 检查 skills/ 与 bin/ 中无硬编码用户主目录或宿主专用技能路径
grep -rnE '/home/[a-zA-Z0-9_-]+|\.(omp|pi)/skills' skills/ bin/ || true

# 3. 验证 CLI 调度器与全部 5 个子命令可执行且支持 --help
./bin/beauti-design --help
for cmd in lint color lookup seed capture; do
  ./bin/beauti-design "$cmd" --help >/dev/null
done

# 4. 在沙箱 HOME 中验证跨 Agent 安装、检查与幂等卸载（不触碰真实 $HOME）
TMP_HOME=$(mktemp -d /tmp/beauti-agent-test.XXXXXX)
HOME="$TMP_HOME" ./bin/install-skills.sh --global
HOME="$TMP_HOME" ./bin/install-skills.sh --check
HOME="$TMP_HOME" ./bin/install-skills.sh --uninstall
rm -rf "$TMP_HOME"

# 5. 验证脚本自测（离线 lookup、color 对比度、lint 拦截、沙箱 seed）
./bin/beauti-design color --fg "#e4e4e7" --bg "#1c1c1e" --role text --json
./bin/beauti-design lookup "control plane" --source oss --json >/dev/null
```

如新增脚本、CLI 参数、reference 文件或 template 文件，必须同步更新：
- `skills/uiux-architect/SKILL.md`（或 `skills/uiux-finish-gate/SKILL.md`）中的相对链接索引；
- `README.md` 中的目录树与 CLI 速查表；
- `docs/GUIDANCE-ARCHITECTURE.md` 中的架构映射表（若涉及能力边界变化）。
