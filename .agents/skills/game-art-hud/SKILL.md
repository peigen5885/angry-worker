---
name: game-art-hud
description: >-
  Visual art consistency, typography readability, and dual-viewport HUD layout rules
  for angry-worker. Use before editing index.html, src/style.css, HUD logic in src/main.ts,
  in-world labels in FighterEntity.ts, or any visual assets.
---

# 美术统一与双端 HUD 布局规范（Art & HUD Spec）

本规范用于保证《暴走打工人》在 **PC 桌面端（1280×720）** 与 **手机横屏触控端（如 844×390、667×375）** 下都操作顺手、版面干净、文字清晰、美术风格统一。

---

## 一、触控与 HUD 分区铁律（Zero Occlusion）

1. **左下角纯净移动区**：
   - 左下角（`#joystick-zone` 及其周围至少 `16px` 安全缓冲）**只能放虚拟移动摇杆**。
   - **绝对禁止**将武器快捷栏（`#weapon-bar`）、本命技能状态/按钮（`#hud-sig-status`）、激光过热条或任何 `pointer-events: auto` 的可点击元素放在左下角。
2. **武器栏与本命技能位置（紧凑折叠原则）**：
   - **武器库入口与本命职业技能必须在右侧攻击按钮群（`.action-cluster`）正上方**，紧凑右对齐，不得横向铺满屏幕遮挡中间战斗视野：
     - **禁止在战斗画面常驻平铺 7 个武器槽按钮**；应仅保留一个紧凑的「武器库 · 当前武器」按钮，点击后弹出武器选择面板切换武器（PC 端同时保留 `1-7` / `Tab` 快捷键）。
     - **本命技能 `[R]` 只保留唯一一个入口**（未就绪显示进度，就绪后高亮可点击），严禁同时出现两个重复的本命按钮。
     - 最下层：轻击 / 重击 / 闪避（`.action-cluster`）
     - 中上层：快切 / 半管震飞 / 终极大招（`.rage-row`）+ 武器库入口与本命技能 `[R]`，不得遮挡角色主视野，不得侵入左下角摇杆区。
3. **非触控态（PC 键盘模式）同步整洁**：
   - 隐藏虚拟摇杆与右侧触控圆钮时，武器栏与 `[R]本命` 提示条依然保持在右下/右侧或底部居中不挡主战斗视野的位置，且不能与 `pc-keys-bar` 重叠。

---

## 二、字体排版与战斗可读性铁律

1. **右上角评分与 HUD 标签防换行**：
   - 右上角所有短标签（`.style-rank`、`.score-val`、`.combo-val`、`.hud-run-coins`、`#hud-sig-status`）必须强制 `white-space: nowrap` 与 `flex-shrink: 0`。
   - **禁止在狭小角标里塞长句或带空格的修饰词**导致折行（例如评价徽章只展示简洁等级 `B / A / S / SS / SSS`，或去掉冗余评价标签以免干扰右上角视觉）。
   - Boss 血条与左右 HUD 之间必须保留弹性间距，在 `844×390` 小横屏下不得相互挤压换行。
2. **战斗中人物/敌人头顶名称清晰度**：
   - 禁止在复杂花哨的场景背景上直接裸放 `12px` 细白字。
   - 头顶名称（[FighterEntity.ts](file:///Users/peigen/ceshi/angry-worker/src/game/FighterEntity.ts)）必须同时满足：
     - **深色半透明底衬胶囊**（如 `backgroundColor: 'rgba(14, 12, 22, 0.84)'` + `padding`）或强对比双层描边；
     - **高区分度阵营色**：普通敌人使用高对比亮色（如 `#ffe6eb` / `#ffb4b4` 配深底）、精英/Boss 使用醒目亮金（`#ffd94a`）、友军使用亮青绿（`#5ef29c`）；
     - **字号 ≥ `13px`**（Boss ≥ `15px`），与下方血条保持清晰间距，避免与血条或飘字黏在一起。

---

## 三、美术风格与画面审美基线

1. **统一漫画街机风（Comic Arcade）**：
   - 所有 UI 面板保持一致的粗黑描边（`2px~3px solid #111`）、硬朗卡通阴影与克制的霓虹点缀，不混用廉价渐变或无边框半透明糊片。
   - 特效与飘字控制密度和透明度，不能用全屏杂乱粒子或巨大白字彻底糊住主角和敌人受击动作。
2. **角色骨骼与贴图对齐**：
   - 新角色/新 Boss 贴图必须核对锚点与地面阴影（`shadow`）位置，不能出现“脚悬空”“头身比例割裂”或“武器穿模飘在半空”。
