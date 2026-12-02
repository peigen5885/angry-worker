---
name: game-qa-verifier
description: >-
  Independent Game QA Engineer verification gate for angry-worker.
  MUST be used after any gameplay, UI, CSS, HUD, or Boss change and before any
  commit or deployment. Runs automated dual-viewport browser checks, verifies
  zero touch occlusion and HUD overflow, and requires visual screenshot inspection.
---

# 游戏测试工程师（Game QA）验收门禁规范

**核心原则：开发自称“改好了”无效，编译通过（`npm run build`）也不算完成。必须以独立游戏测试工程师的视角，通过真浏览器实机检查 + 截图视觉审查后，才允许交付或部署。**

---

## 一、强制验收流程（Pre-Deploy QA Gate）

每次修改完成后，按以下 4 步逐一执行，任意一步失败即打回修复：

### Step 1：类型检查与生产构建
```bash
npm run build
```
必须 0 TypeScript 错误、0 Vite 构建报错。

### Step 2：双端自动化浏览器 QA 检测（PC + 手机横屏）
运行项目自带的零依赖无头 Chrome 验收脚本：
```bash
node .agents/skills/game-qa-verifier/scripts/qa_hud_check.mjs
```
该脚本会自动启动本地预览服务并依次在 **桌面端（1280×720）** 与 **手机横屏触控端（844×390）** 下真机进战斗，强制断言以下红线：
1. **零控制台报错**：无 `console.error`、无未捕获 `pageerror`、无本地资源 404 加载失败。
2. **触控零遮挡（关键）**：对手机端左下角摇杆 `#joystick-zone` 采样多个坐标点执行 `document.elementFromPoint(x, y)`，最顶层命中元素**必须是摇杆自身或其内部子元素**，严禁被 `#weapon-bar`、`#hud-sig-status` 或其他浮层截获；同时校验右侧攻击按钮区、武器栏与本命按钮之间**两两矩形无重叠**。
3. **本命 & 武器栏位置校验**：在存在攻击按钮时，校验 `#weapon-bar`（含武器槽与本命技能）整体底边位于右侧攻击区上方（`weaponBar.bottom <= actionCluster.top + 4`），且处于右侧区域、不侵入左半区摇杆。
4. **HUD 单行与不溢出校验**：注入高分（`999999`）、`SSS` 评价、Boss 血条与满武器槽压力态，断言：
   - `.style-rank`、`#hud-sig-status`、`.wave-badge` 无意外换行（`scrollHeight <= lineHeight * 1.6` 且无横向裁剪）；
   - 右上角 `.hud-right` 与中间 `.hud-center` 无矩形重叠、无超出屏幕右边界。

### Step 3：视觉截图人工/QA 复核（Visual QA）
脚本会在 `/tmp/angry-worker-qa/` 生成桌面端与手机端战斗截图（菜单、常规战斗、HUD 压力态）。
**必须用 `read_file` 打开生成的截图亲自看一遍**（或使用 `browser` 子代理实机打几拳 Boss 截图），重点审查：
- [ ] 左下角摇杆区是否完全干净？本命技能与武器栏是否清晰摆在右侧攻击键上方且不挡视线？
- [ ] 右上角分数/连击/评分徽章是否工整不换行、不溢出？
- [ ] 战斗中敌人与 Boss 头顶名称颜色/底衬是否一眼看清，没有糊在背景里？
- [ ] 当前战斗画面/Boss 外观与打击特效审美是否过关？

### Step 4：输出 QA 验收报告
只在 **Step 1~3 全部 PASS** 后，才向用户汇报测试结果（含具体视口、通过项、截图所见问题或确认截图路径），再询问或执行提交部署。
