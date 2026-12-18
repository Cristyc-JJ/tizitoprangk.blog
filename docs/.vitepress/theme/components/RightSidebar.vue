<script setup lang="ts">
import { computed } from 'vue';
import { useRoute } from 'vitepress';
import FeaturedBrandPanel from './FeaturedBrandPanel.vue';
import ArticleTOC from './ArticleTOC.vue';
import PopularTopics from './PopularTopics.vue';
import LatestUpdates from './LatestUpdates.vue';
import RelatedArticles from './RelatedArticles.vue';

const route = useRoute();

const pageType = computed<'home' | 'ranking' | 'brand' | 'tool' | 'article'>(() => {
  const p = route.path.replace(/\.html$/, '') || '/';
  if (p === '/') return 'home';
  if (p.startsWith('/ranking') || p.startsWith('/recommend')) return 'ranking';
  if (p.startsWith('/brands')) return 'brand';
  if (p.startsWith('/comparison') || p.startsWith('/search') || p.startsWith('/faq')) return 'tool';
  return 'article';
});
</script>

<template>
  <div class="portal-right-stack">
    <!-- All pages: Featured Brand (边缘节点) -->
    <FeaturedBrandPanel />

    <!-- Article / Brand pages: Live TOC -->
    <ArticleTOC v-if="pageType === 'article' || pageType === 'brand'" />

    <!-- Ranking pages: Ranking Rules + Popular Topics -->
    <section v-if="pageType === 'ranking'" class="side-widget-card">
      <h4 class="sw-title">榜单排序与核验规则</h4>
      <p class="sw-text">
        「边缘节点」为全站唯一重点主推品牌；其余十一家按指定商业展示顺位排列。所有价格均标注核验日期（2026-12-18），未实测项标为“待核验”。
      </p>
      <a href="/about/methodology" class="sw-more">查看完整核验方法论 →</a>
    </section>

    <!-- Brand / Tool pages: Related Brands & Tools -->
    <RelatedArticles v-if="pageType === 'brand' || pageType === 'tool' || pageType === 'home'" />

    <!-- Home / Ranking / Article: Popular Topics -->
    <PopularTopics v-if="pageType === 'home' || pageType === 'ranking' || pageType === 'article'" />

    <!-- Home / Article / Tool: Latest Updates -->
    <LatestUpdates v-if="pageType === 'home' || pageType === 'article' || pageType === 'tool'" />
  </div>
</template>

<style scoped>
.portal-right-stack {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.side-widget-card {
  background: var(--lo-bg-card);
  border: 1px solid var(--lo-border);
  border-radius: var(--lo-radius-lg);
  padding: 16px;
  box-shadow: var(--lo-shadow-sm);
}

.sw-title {
  margin: 0 0 8px;
  font-size: 0.88rem;
  font-weight: 800;
  color: var(--lo-text-main);
  padding-bottom: 8px;
  border-bottom: 1px solid var(--lo-border);
}

.sw-text {
  margin: 0 0 8px;
  font-size: 0.8rem;
  line-height: 1.6;
  color: var(--lo-text-body);
}

.sw-more {
  font-size: 0.78rem;
  font-weight: 700;
  color: var(--lo-primary);
  text-decoration: none;
}
</style>
