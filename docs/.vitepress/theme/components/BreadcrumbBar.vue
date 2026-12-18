<script setup lang="ts">
import { computed } from 'vue';
import { useRoute } from 'vitepress';

const route = useRoute();

const SEGMENT_LABELS: Record<string, string> = {
  recommend: '梯子推荐',
  ranking: '梯子排行榜',
  brands: '品牌评测',
  comparison: '套餐对比',
  scenarios: '使用场景',
  guides: '梯子指南',
  tutorials: '客户端教程',
  knowledge: '网络知识',
  faq: '常见问题',
  about: '关于与规范',
  bianyuanjiedian: '边缘节点',
  jilianyun: '极连云',
  guangnianti: '光年梯',
  sujie: '速界',
  kuaili: '快狸',
  kexinyun: '可信云',
  yunjiexian: '云界线',
  dalaoyun: '大佬云',
  huanqiuti: '环球梯',
  shandianshu: '闪电鼠',
  liulianyun: '榴莲云',
  shenxingjiasu: '神行加速',
};

const crumbs = computed(() => {
  const path = route.path.replace(/\.html$/, '').replace(/\/$/, '');
  if (!path || path === '') return [];
  const parts = path.split('/').filter(Boolean);
  const items = [{ label: '首页', href: '/' }];
  let acc = '';
  for (let i = 0; i < parts.length; i++) {
    acc += `/${parts[i]}`;
    items.push({
      label: SEGMENT_LABELS[parts[i]] || parts[i],
      href: i === parts.length - 1 ? '' : `${acc}/`,
    });
  }
  return items;
});
</script>

<template>
  <nav v-if="crumbs.length > 0" class="tizi-breadcrumb" aria-label="面包屑导航">
    <template v-for="(c, idx) in crumbs" :key="idx">
      <a v-if="c.href" :href="c.href">{{ c.label }}</a>
      <span v-else class="crumb-current">{{ c.label }}</span>
      <span v-if="idx < crumbs.length - 1" class="crumb-sep">/</span>
    </template>
  </nav>
</template>

<style scoped>
.tizi-breadcrumb {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  font-size: 0.84rem;
  color: #6B7C91;
  margin-bottom: 14px;
}

.tizi-breadcrumb a {
  color: #397DEB;
  text-decoration: none;
}

.crumb-current {
  color: #15243A;
  font-weight: 600;
}

.crumb-sep {
  color: #CBD5E1;
}
</style>
