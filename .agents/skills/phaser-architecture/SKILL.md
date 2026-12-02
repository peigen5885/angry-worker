---
name: phaser-architecture
description: >-
  Phaser 3 engineering architecture and modular refactoring rules for angry-worker.
  Use when modifying src/game/OfficeScene.ts, FighterEntity.ts, InputManager.ts,
  or adding new bosses, combat states, weapons, or HUD bridges.
---

# Phaser 3 模块化工程规范（Engineering Architecture）

当前 [OfficeScene.ts](file:///Users/peigen/ceshi/angry-worker/src/game/OfficeScene.ts) 已膨胀到 5,400+ 行，直接继续往单文件塞逻辑会导致状态耦合、改一处崩三处。后续开发遵守以下工程红线：

## 一、目录与职责拆分原则

新增或重大重构功能时，逐步将逻辑从 `OfficeScene.ts` 剥离到独立模块：

- `src/game/combat/`：伤害结算、顿帧/震屏控制器、抓投/连段/受击状态机、投射物与地形机制
- `src/game/bosses/`：每个 Boss 独立一个模块（各自持有专属阶段转换、招式状态机与预警演出），由统一调度接口接入主场景
- `src/game/vfx/`：命中闪光、粒子池、刀光、地裂/大饼/激光等可复用视觉效果
- `src/ui/`：HUD 渲染与状态同步桥接，避免 [src/main.ts](file:///Users/peigen/ceshi/angry-worker/src/main.ts) 变成大杂烩

## 二、游戏循环与状态安全

1. **帧率无关（Delta-time Safe）**：所有移动速度、冷却计时、顿帧恢复、动画插值必须基于真实 `dt`（秒）或受控 `timeScale`，禁止写死“按 60fps 帧数累加”。
2. **状态机互斥与防卡死**：任何 `boss_*` / `signature_ult` / `grabbing` / `hurt` 状态必须设置兜底超时（failsafe timeout），确保不会因为目标死亡、切波次或窗口失焦导致角色永久卡在无敌或僵直状态。
3. **内存与事件清理**：场景关闭或重开（`shutdown` / `destroy`）时，必须清理所有自定义定时器、全局 `window` 事件监听与未销毁的 Phaser `Text` / `Graphics` / `Tween`。
4. **零魔法数字集中化**：数值平衡参数（HP、护甲、顿帧时长、前摇时长、伤害倍率）集中放在 `src/data/` 或独立配置对象中，方便策划调优与测试验证。
