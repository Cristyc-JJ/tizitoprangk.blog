<script setup lang="ts">
import { BRANDS } from '../../../../src/data/brands';
</script>

<template>
  <section class="side-widget-card">
    <h4 class="sw-title">相关品牌与快捷工具</h4>
    <div class="rel-links">
      <a href="/tools/selector" class="rel-tool-btn">梯子选购助手 →</a>
      <a href="/comparison/" class="rel-tool-btn">流量单价计算器 →</a>
      <a href="/tools/knowledge-graph" class="rel-tool-btn">网络知识图谱 →</a>
      <a href="/troubleshooting/" class="rel-tool-btn">故障排查中心 →</a>
      <a href="/search" class="rel-tool-btn">Pagefind 全站搜索 →</a>
    </div>
    <div class="rel-brands-list">
      <a v-for="b in BRANDS.slice(0, 6)" :key="b.slug" :href="`/brands/${b.slug}`" class="rel-brand-item">
        <span>0{{ b.order }} {{ b.cnName }}</span>
        <span class="rb-tag">{{ b.lineCategory }}</span>
      </a>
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

.rel-links {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin-bottom: 12px;
}

.rel-tool-btn {
  display: block;
  padding: 7px 10px;
  border-radius: var(--lo-radius-sm);
  background: var(--lo-primary-soft);
  color: var(--lo-primary);
  font-size: 0.8rem;
  font-weight: 700;
  text-decoration: none;
}

.rel-brands-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.rel-brand-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 0.8rem;
  color: var(--lo-text-body);
  text-decoration: none;
  padding: 4px 6px;
  border-radius: 6px;
}

.rel-brand-item:hover {
  background: var(--lo-bg-glacier);
  color: var(--lo-primary);
}

.rb-tag {
  font-size: 0.7rem;
  color: var(--lo-text-sub);
}
</style>
