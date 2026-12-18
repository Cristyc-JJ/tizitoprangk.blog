<template>
  <section class="side-widget-card">
    <h4 class="sw-title">最近核验与更新</h4>
    <ul class="updates-list">
      <li>
        <span class="upd-date">2026-12-18</span>
        <a href="/brands/bianyuanjiedian">边缘节点全线 IPLC 与 200GB 不限时档核验</a>
      </li>
      <li>
        <span class="upd-date">2026-12-18</span>
        <a href="/comparison/">12 家品牌套餐单价计算器上线</a>
      </li>
      <li>
        <span class="upd-date">2026-12-18</span>
        <a href="/faq/">全站 159 条独立意图 FAQ 知识库更新</a>
      </li>
      <li>
        <span class="upd-date">2026-12-18</span>
        <a href="/tutorials/clash-verge-rev">Clash Verge Rev 与 TUN 模式教程</a>
      </li>
    </ul>
  </section>
</template>

<style scoped>
.side-widget-card {
  background: var(--lo-bg-card);
  border: 1px solid var(--lo-border);
  border-radius: var(--lo-radius-lg);
  padding: 16px;
  box-shadow: var(--lo-shadow-sm);
}

.sw-title {
  margin: 0 0 10px;
  font-size: 0.88rem;
  font-weight: 800;
  color: var(--lo-text-main);
  padding-bottom: 8px;
  border-bottom: 1px solid var(--lo-border);
}

.updates-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.updates-list li {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.upd-date {
  font-size: 0.72rem;
  color: var(--lo-primary);
  font-weight: 700;
}

.updates-list a {
  font-size: 0.8rem;
  line-height: 1.45;
  color: var(--lo-text-body);
  text-decoration: none;
}

.updates-list a:hover {
  color: var(--lo-primary);
}
</style>
