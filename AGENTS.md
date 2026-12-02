# Angry Worker 游戏工作室协作规范 (Project Rules)

本项目（`angry-worker`）采用**游戏工作室多角色协作与门禁机制**开发。任何代码改动都必须先对齐规范、后实现、再经独立 QA 验收通过，严禁“改完编译通过就直接部署”。

## 1. 强制角色分工与 Skill 激活规则

在修改对应模块前，必须先读取对应的项目 Skill（位于 `.agents/skills/`）：

| 触发场景 | 必读 Skill | 核心职责 |
| :--- | :--- | :--- |
| 设计/修改战斗、武器、技能、敌人或 Boss | [game-design-combat](./.agents/skills/game-design-combat/SKILL.md) | 战斗手感红线、Boss 差异化规范（严禁换头敷衍）、先出设计卡再写代码 |
| 修改 HUD、触控按键、菜单、字体配色、美术资源 | [game-art-hud](./.agents/skills/game-art-hud/SKILL.md) | PC/手机双端安全区、摇杆零遮挡、本命/武器栏位置、文字对比度与防换行红线 |
| 修改 Phaser 场景、实体、状态机或拆分重构 | [phaser-architecture](./.agents/skills/phaser-architecture/SKILL.md) | 模块化拆分（禁止继续往 `OfficeScene.ts` 硬塞）、生命周期与内存清理 |
| 完成开发准备提测 / 准备 `git push` 部署前 | [game-qa-verifier](./.agents/skills/game-qa-verifier/SKILL.md) | 独立 QA 门禁：桌面+手机双端实机测试、触控遮挡检测、HUD 溢出检查、实机截图视觉审查 |

## 2. 不可妥协的项目红线（Hard Redlines）

1. **触控与操作红线**：左下角完全留给移动摇杆（`#joystick-zone`）。**武器栏与本命技能按钮必须放在右侧攻击按钮上方**，任何 HUD 元素（`pointer-events: auto`）严禁遮挡摇杆或攻击键热区。
2. **UI 防溢出与可读性红线**：HUD 状态文本与评价徽章必须单行防溢出（`white-space: nowrap`），禁止长文案把右上角撑换行；战斗中角色/敌人头顶名称必须带深色半透明底衬与高对比配色，确保在复杂背景与飘字下清晰可读。
3. **Boss 与打击感红线**：禁止只换贴图头像/调缩放来做新 Boss。每个 Boss 必须具备独立视觉轮廓或专属配件/动画、至少 2 个差异化战斗阶段、清晰前摇预警以及独立的顿帧/击退反馈。
4. **发布门禁红线**：只跑 `npm run build` 不算测试完成。未经 `game-qa-verifier` 实机跑通、截图核验并解决所有阻断项，**禁止提交部署到生产分支**。
