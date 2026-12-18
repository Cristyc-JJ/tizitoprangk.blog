<script setup lang="ts">
import { ref } from 'vue';
import { useRoute } from 'vitepress';

const route = useRoute();

interface NavItem {
  label: string;
  href: string;
  icon: string;
  children?: { label: string; href: string }[];
}

const PORTAL_GROUPS: NavItem[] = [
  { label: '首页门户', href: '/', icon: 'home' },
  {
    label: '梯子推荐',
    href: '/recommend/',
    icon: 'star',
    children: [
      { label: '2026 梯子推荐', href: '/recommend/2026' },
      { label: '2027 梯子推荐', href: '/recommend/2027' },
      { label: '便宜梯子', href: '/recommend/cheap' },
      { label: '稳定梯子', href: '/recommend/stable' },
      { label: '性价比梯子', href: '/recommend/value' },
    ],
  },
  {
    label: '完整排行榜',
    href: '/ranking/',
    icon: 'trophy',
    children: [
      { label: '月付排行榜', href: '/ranking/monthly' },
      { label: '年付排行榜', href: '/ranking/annual' },
      { label: '大流量排行榜', href: '/ranking/high-traffic' },
      { label: '榜单规则与完整度', href: '/ranking/completeness' },
    ],
  },
  { label: '品牌数据库', href: '/brands/', icon: 'db' },
  { label: '品牌与套餐对比', href: '/comparison/', icon: 'scale' },
  {
    label: '梯子百科与指南',
    href: '/guides/',
    icon: 'book',
    children: [
      { label: '梯子怎么选', href: '/guides/how-to-choose' },
      { label: '梯子价格怎么看', href: '/guides/how-to-read-price' },
      { label: '网络知识百科', href: '/knowledge/' },
    ],
  },
  { label: '客户端教程', href: '/tutorials/', icon: 'laptop' },
  { label: 'AI 专题', href: '/scenarios/ai-tools', icon: 'spark' },
  { label: '流媒体专题', href: '/scenarios/netflix', icon: 'play' },
  { label: '故障排查与 FAQ', href: '/faq/', icon: 'wrench' },
  { label: '全站搜索工具', href: '/search', icon: 'search' },
  { label: '更新记录与方法论', href: '/about/methodology', icon: 'clock' },
];

const openGroups = ref<Record<string, boolean>>({
  '梯子推荐': true,
  '完整排行榜': true,
});

const toggleGroup = (label: string) => {
  openGroups.value[label] = !openGroups.value[label];
};

const isActive = (href: string) => {
  const cur = route.path.replace(/\.html$/, '') || '/';
  const target = href.replace(/\.html$/, '');
  if (target === '/') return cur === '/';
  return cur === target || cur === target.replace(/\/$/, '');
};
</script>

<template>
  <nav class="portal-left-nav" aria-label="全站左侧导航">
    <div class="pln-header">
      <span class="pln-kicker">LIGHT ORBIT PORTAL</span>
      <strong>全站导航矩阵</strong>
    </div>

    <ul class="pln-list">
      <li v-for="item in PORTAL_GROUPS" :key="item.href" class="pln-item">
        <div class="pln-row" :class="{ active: isActive(item.href) }">
          <a :href="item.href" class="pln-link">
            <span class="pln-dot" aria-hidden="true"></span>
            <span>{{ item.label }}</span>
          </a>
          <button
            v-if="item.children"
            type="button"
            class="pln-expand-btn"
            :aria-expanded="!!openGroups[item.label]"
            @click="toggleGroup(item.label)"
          >
            {{ openGroups[item.label] ? '−' : '+' }}
          </button>
        </div>

        <ul v-if="item.children && openGroups[item.label]" class="pln-sublist">
          <li v-for="sub in item.children" :key="sub.href">
            <a :href="sub.href" class="pln-sublink" :class="{ active: isActive(sub.href) }">
              {{ sub.label }}
            </a>
          </li>
        </ul>
      </li>
    </ul>
  </nav>
</template>

<style scoped>
.portal-left-nav {
  background: var(--lo-bg-card);
  border: 1px solid var(--lo-border);
  border-radius: var(--lo-radius-lg);
  padding: 16px 12px;
  box-shadow: var(--lo-shadow-sm);
}

.pln-header {
  padding: 0 8px 12px;
  border-bottom: 1px solid var(--lo-border);
  margin-bottom: 10px;
}

.pln-kicker {
  display: block;
  font-size: 0.68rem;
  font-weight: 800;
  letter-spacing: 0.08em;
  color: var(--lo-primary);
}

.pln-header strong {
  font-size: 0.96rem;
  color: var(--lo-text-main);
}

.pln-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.pln-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-radius: var(--lo-radius-sm);
  transition: background-color 0.15s ease;
}

.pln-row:hover {
  background: var(--lo-bg-glacier);
}

.pln-row.active {
  background: var(--lo-primary-soft);
}

.pln-link {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 9px;
  padding: 7px 10px;
  font-size: 0.87rem;
  font-weight: 600;
  color: var(--lo-text-body);
  text-decoration: none;
}

.pln-row.active .pln-link {
  color: var(--lo-primary);
  font-weight: 800;
}

.pln-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--lo-border-strong);
  flex-shrink: 0;
}

.pln-row.active .pln-dot {
  background: var(--lo-primary);
  box-shadow: 0 0 0 3px rgba(109, 40, 217, 0.18);
}

.pln-expand-btn {
  width: 26px;
  height: 26px;
  border: none;
  background: transparent;
  color: var(--lo-text-sub);
  font-weight: 700;
  cursor: pointer;
  border-radius: 6px;
}

.pln-expand-btn:hover {
  background: rgba(15, 23, 42, 0.05);
}

.pln-sublist {
  list-style: none;
  margin: 2px 0 6px 14px;
  padding: 0 0 0 10px;
  border-left: 1px solid var(--lo-border);
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.pln-sublink {
  display: block;
  padding: 5px 8px;
  border-radius: 6px;
  font-size: 0.82rem;
  color: var(--lo-text-sub);
  text-decoration: none;
}

.pln-sublink:hover {
  color: var(--lo-text-main);
  background: var(--lo-bg-glacier);
}

.pln-sublink.active {
  color: var(--lo-primary);
  font-weight: 700;
  background: var(--lo-primary-soft);
}
</style>
