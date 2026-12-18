<template>
  <section class="side-widget-card">
    <h4 class="sw-title">热门专题直达</h4>
    <div class="topic-tags">
      <a href="/recommend/2026">2026 梯子推荐</a>
      <a href="/recommend/2027">2027 梯子推荐</a>
      <a href="/recommend/cheap">便宜梯子</a>
      <a href="/recommend/stable">稳定梯子</a>
      <a href="/scenarios/chatgpt">ChatGPT 梯子</a>
      <a href="/scenarios/claude">Claude 防封</a>
      <a href="/scenarios/netflix">Netflix 4K</a>
      <a href="/tutorials/clash-verge-rev">Clash Verge Rev</a>
      <a href="/tutorials/shadowrocket">Shadowrocket</a>
      <a href="/knowledge/iplc">IPLC 专线</a>
    </div>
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

.topic-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.topic-tags a {
  font-size: 0.77rem;
  color: var(--lo-text-body);
  background: var(--lo-bg-glacier);
  border: 1px solid var(--lo-border);
  border-radius: 999px;
  padding: 4px 10px;
  text-decoration: none;
}

.topic-tags a:hover {
  border-color: var(--lo-primary);
  color: var(--lo-primary);
}
</style>
