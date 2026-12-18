<script setup lang="ts">
import { ref, onMounted, watch } from 'vue';
import { useRoute } from 'vitepress';

interface TocHeading {
  id: string;
  text: string;
  level: 2 | 3;
}

const route = useRoute();
const headings = ref<TocHeading[]>([]);

const collectHeadings = () => {
  if (typeof document === 'undefined') return;
  const container = document.querySelector('.vp-doc');
  if (!container) {
    headings.value = [];
    return;
  }
  const nodes = Array.from(container.querySelectorAll('h2, h3'));
  headings.value = nodes
    .filter((el) => el.id && el.textContent)
    .slice(0, 18)
    .map((el) => ({
      id: el.id,
      text: el.textContent?.replace(/\u200B/g, '').trim() || '',
      level: el.tagName === 'H2' ? 2 : 3,
    }));
};

onMounted(() => {
  setTimeout(collectHeadings, 80);
});

watch(
  () => route.path,
  () => {
    setTimeout(collectHeadings, 120);
  },
);
</script>

<template>
  <section v-if="headings.length > 0" class="side-widget-card">
    <h4 class="sw-title">本页内容目录</h4>
    <ul class="toc-list">
      <li v-for="h in headings" :key="h.id" :class="{ 'is-h3': h.level === 3 }">
        <a :href="`#${h.id}`">{{ h.text }}</a>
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

.toc-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.toc-list li a {
  display: block;
  font-size: 0.8rem;
  line-height: 1.45;
  color: var(--lo-text-sub);
  text-decoration: none;
}

.toc-list li a:hover {
  color: var(--lo-primary);
}

.toc-list li.is-h3 {
  padding-left: 12px;
}
</style>
