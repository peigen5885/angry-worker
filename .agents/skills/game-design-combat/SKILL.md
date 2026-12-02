---
name: game-design-combat
description: >-
  Game design, combat feel, and Boss differentiation specification for angry-worker.
  Use before designing, implementing, or reworking any player move, weapon, enemy AI,
  or Boss encounter to enforce game feel and forbid low-effort head-swap reskins.
---

# 策划与战斗手感规范（Combat Feel & Boss Spec）

本规范用于约束《暴走打工人》的战斗系统、打击感与 Boss 制作质量。**动手改代码前，必须先完成本规范的“设计确认”。**

---

## 一、Boss 制作铁律：严禁“换头敷衍”

每个 Boss 必须是一个值得玩家记住的阶段关卡事件，**绝对禁止只替换 `headNormal` / 放大 `scaleFactor` 就充当新 Boss**。

每个 Boss 交付前必须填写并满足以下 **Boss 设计卡（Boss Spec Card）**：

1. **独立视觉辨识度（Silhouette & Rig）**
   - 必须拥有专属的体型结构、服饰/躯干特征或常驻专属道具/武器（例如盾牌、服务器机柜手臂、悬浮核心、巨型 PPT/大饼道具等），一眼就能和普通杂兵及其他 Boss 区分开。
   - 必须配备独立受击/破防/处决/晕眩状态表现，不得把 A Boss 的晕眩头像直接借给 B Boss 凑合。
2. **至少 2 个差异化战斗阶段（Multi-Phase FSM）**
   - **P1（常规阶段，HP > 50%）**：2~3 个特色招式（近战压制 + 中距位移/投射物）。
   - **P2（狂暴/加班阶段，HP ≤ 50%）**：必须有肉眼可见的转阶段演出（吼叫/变色/护盾重整/召唤机制）+ 招式变体或新机制（例如连续追击、地面机制区、召唤协同）。
3. **清晰的前摇预警与博弈窗口（Telegraph & Counterplay）**
   - 危险招式必须有 **0.45s~0.85s** 的清晰前摇：身体后仰/蓄力姿势 + 视觉预警（红光闪烁 / 地面危险区提示 / 警示音效），让玩家能看清并靠闪避（`L`）或走位躲开。
   - 招式收招后必须有明确破绽窗口（Recovery），破甲（Armor = 0）后触发可处决/高额连招惩罚。

---

## 二、动作打击感红线（Game Feel / Juice）

严禁写出“碰一下直接扣血、数字飘一下就完事”的干瘪战斗：

1. **分级顿帧（Hit-Stop）**
   - 轻击：`35ms ~ 50ms`
   - 重击 / 武器终结段：`70ms ~ 110ms`
   - 抓投摔地 / 破盾 / 大招与本命奥义：`120ms ~ 180ms`
2. **受击视觉与位移反馈**
   - 受击瞬间必须触发纯白/高亮受击帧闪（Hit Flash，`60ms~90ms`）+ 命中火花/方向性溅射粒子 + 符合攻击方向的击退/浮空速度曲线。
   - 玩家重击与技能必须带轻量镜头冲击（Camera Shake / Trauma），且不能晃到看不清角色位置。
3. **操作响应（Input Buffer & Cancel）**
   - 轻击连段尾帧与闪避取消必须保留 **120ms~180ms 输入缓冲**，防止连按吞按键。
   - 闪避（`L`）必须可以打断常规攻击后摇（Attack Cancel），保证高频乱斗时的操作爽感与容错。
4. **7 把生活武器与职业技能差异化**
   - 每把武器与每位主角的普通连段、重击、半管震飞、满管大招、本命神器 `[R]`，必须在**攻击范围、起手速度、音效、命中特效形状与物理反馈**上拉开明显差距，不能只是换个伤害系数。

---

## 三、改动前检查清单（Pre-Code Gate）

- [ ] 如果涉及 Boss：是否写清了它的专属外观特征（非换头）、P1/P2 阶段招式表、前摇时间与破甲惩罚？
- [ ] 如果涉及新技能/武器：是否定义了顿帧、击退、特效颜色/形状、输入缓冲和可取消窗口？
- [ ] 是否明确不会破坏现有连招节奏或造成无限硬直/卡死？
