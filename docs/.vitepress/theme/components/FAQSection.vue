<script setup lang="ts">
import { computed, ref } from 'vue';
import { FAQ_CATEGORIES, FAQ_ITEMS, type FaqItem } from '../../../../src/data/faq';

interface Props {
  category?: FaqItem['category'];
  limit?: number;
  showControls?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  category: undefined,
  limit: undefined,
  showControls: true,
});

const selectedCategory = ref<string>(props.category ?? '全部');
const keyword = ref('');

const filtered = computed(() => {
  const q = keyword.value.trim().toLowerCase();
  let list = FAQ_ITEMS;
  if (props.category) {
    list = list.filter((i) => i.category === props.category);
  } else if (selectedCategory.value !== '全部') {
    list = list.filter((i) => i.category === selectedCategory.value);
  }
  if (q) {
    list = list.filter(
      (i) =>
        i.question.toLowerCase().includes(q) ||
        i.answer.toLowerCase().includes(q) ||
        i.category.toLowerCase().includes(q),
    );
  }
  return props.limit ? list.slice(0, props.limit) : list;
});
</script>

<template>
  <section class="faq-portal">
    <div v-if="showControls && !category" class="faq-controls">
      <input
        v-model="keyword"
        type="search"
        class="faq-search-input"
        placeholder="输入关键词检索 159 个常见问题（如：ChatGPT、IPLC、TUN、月付、边缘节点）..."
        aria-label="检索常见问题"
      />
      <div class="faq-cat-pills">
        <button
          type="button"
          class="cat-pill"
          :class="{ active: selectedCategory === '全部' }"
          @click="selectedCategory = '全部'"
        >
          全部（{{ FAQ_ITEMS.length }}）
        </button>
        <button
          v-for="cat in FAQ_CATEGORIES"
          :key="cat"
          type="button"
          class="cat-pill"
          :class="{ active: selectedCategory === cat }"
          @click="selectedCategory = cat"
        >
          {{ cat }}
        </button>
      </div>
    </div>

    <div class="faq-count-bar">当前显示 {{ filtered.length }} 条独立问答</div>

    <div class="faq-list">
      <details v-for="item in filtered" :key="item.id" class="faq-card" open>
        <summary class="faq-q">
          <span class="faq-cat-tag">{{ item.category }}</span>
          <span class="faq-q-text">{{ item.question }}</span>
        </summary>
        <div class="faq-a">
          <p>{{ item.answer }}</p>
          <a v-if="item.relatedUrl" :href="item.relatedUrl" class="faq-more-link">查看关联专题 →</a>
        </div>
      </details>
    </div>
  </section>
</template>

<style scoped>
.faq-portal {
  margin: 20px 0;
}

.faq-controls {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-bottom: 16px;
}

.faq-search-input {
  width: 100%;
  padding: 12px 16px;
  border-radius: 12px;
  border: 1px solid #CBD5E1;
  background: #FFFFFF;
  color: #15243A;
  font-size: 0.95rem;
}

.faq-search-input:focus {
  outline: none;
  border-color: #397DEB;
  box-shadow: 0 0 0 3px rgba(57, 125, 235, 0.14);
}

.faq-cat-pills {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.cat-pill {
  padding: 6px 12px;
  border-radius: 999px;
  border: 1px solid #CBD5E1;
  background: #FFFFFF;
  color: #47586E;
  font-size: 0.8rem;
  font-weight: 600;
  cursor: pointer;
}

.cat-pill.active {
  background: #397DEB;
  border-color: #397DEB;
  color: #FFFFFF;
}

.faq-count-bar {
  font-size: 0.84rem;
  color: #6B7C91;
  margin-bottom: 12px;
}

.faq-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.faq-card {
  background: #FFFFFF;
  border: 1px solid #DCE5F0;
  border-radius: 14px;
  padding: 16px 20px;
}

.faq-q {
  cursor: pointer;
  list-style: none;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
  font-weight: 700;
  color: #15243A;
  font-size: 1rem;
}

.faq-cat-tag {
  font-size: 0.74rem;
  font-weight: 700;
  color: #397DEB;
  background: rgba(57, 125, 235, 0.1);
  padding: 3px 9px;
  border-radius: 999px;
}

.faq-a {
  margin-top: 10px;
  padding-top: 10px;
  border-top: 1px solid #EEF4FB;
  color: #47586E;
  font-size: 0.93rem;
  line-height: 1.7;
}

.faq-a p {
  margin: 0 0 8px;
}

.faq-more-link {
  font-size: 0.84rem;
  font-weight: 600;
  color: #397DEB;
  text-decoration: none;
}
</style>
