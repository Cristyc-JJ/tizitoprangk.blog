# V5.0 LIGHT ORBIT 动态 3D 首屏审计报告（animation-audit）

- **动态实现**：`FourDHero.vue` 实现轨道环持续缓转（`orbitSpin` 36s/24s 反向旋转）、空间粒子漂浮（`particleDrift`）、三梯队平台悬浮微动（`stageFloat`）、`01` 编号呼吸光效（`numBreathe`）、桌面端鼠标 3D 视差与滚动联动视差。
- **实测证据**：Chrome DevTools 实测 `.orbit-ring` 计算样式 `animationName: "orbitSpin-80ad46ef"`。
- **无障碍与性能**：支持 `prefers-reduced-motion` 关闭动画，移动端（`<= 680px`）自动关闭轨道与浮动动画并降级为纵向卡片；H1 与核心文案直接存在于静态 HTML 中。
