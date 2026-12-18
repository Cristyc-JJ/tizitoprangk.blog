<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { BRANDS } from '../../../../src/data/brands';
import { FAQ_ITEMS } from '../../../../src/data/faq';

interface SearchResultItem {
  url: string;
  title: string;
  excerpt: string;
  source: 'Pagefind' | '品牌库' | '问答库';
}

const query = ref('');
const results = ref<SearchResultItem[]>([]);
const searching = ref(false);
const searched = ref(false);

onMounted(() => {
  if (typeof window !== 'undefined') {
    const q = new URLSearchParams(window.location.search).get('q');
    if (q) {
      query.value = q;
      void runSearch();
    }
  }
});

const runSearch = async () => {
  const q = query.value.trim();
  if (!q) {
    results.value = [];
    searched.value = false;
    return;
  }
  searching.value = true;
  searched.value = true;
  const out: SearchResultItem[] = [];

  try {
    // Load Pagefind runtime in production build
    const pfUrl = '/pagefind/pagefind.js';
    const pf: any = await import(/* @vite-ignore */ pfUrl);
    if (pf && typeof pf.search === 'function') {
      const searchRes = await pf.search(q);
      const top = searchRes.results.slice(0, 15);
      const loaded = await Promise.all(top.map((r: any) => r.data()));
      for (const item of loaded) {
        out.push({
          url: item.url,
          title: item.meta?.title || item.url,
          excerpt: item.excerpt || '',
          source: 'Pagefind',
        });
      }
    }
  } catch {
    // Fallback in dev mode before pagefind index is generated
  }

  if (out.length === 0) {
    const ql = q.toLowerCase();
    for (const b of BRANDS) {
      if (`${b.cnName} ${b.enName} ${b.summary} ${b.lineArchitecture}`.toLowerCase().includes(ql)) {
        out.push({
          url: `/brands/${b.slug}`,
          title: `${b.cnName}（${b.enName}）品牌档案与评测`,
          excerpt: b.summary,
          source: '品牌库',
        });
      }
    }
    for (const f of FAQ_ITEMS) {
      if (`${f.question} ${f.answer}`.toLowerCase().includes(ql)) {
        out.push({
          url: f.relatedUrl || '/faq/',
          title: f.question,
          excerpt: f.answer,
          source: '问答库',
        });
      }
    }
  }

  results.value = out.slice(0, 20);
  searching.value = false;
};
</script>

<template>
  <section class="search-panel-box">
    <form class="search-form" @submit.prevent="runSearch">
      <input
        v-model="query"
        type="search"
        placeholder="全站搜索：输入品牌名（边缘节点）、协议（IPLC/VLESS）、客户端（Clash Verge Rev）或问题..."
        aria-label="全站搜索"
        @input="runSearch"
      />
      <button type="submit" class="tizi-cta-btn tizi-cta-primary">搜索</button>
    </form>

    <div v-if="searching" class="search-status">正在检索全站索引...</div>

    <div v-else-if="searched && results.length === 0" class="search-status">
      未找到与 “{{ query }}” 相关的页面，建议尝试“边缘节点”、“IPLC”、“ChatGPT”或“Clash”。
    </div>

    <div v-else-if="results.length > 0" class="search-results">
      <a v-for="(r, idx) in results" :key="idx" :href="r.url" class="search-result-card">
        <div class="res-top">
          <strong>{{ r.title }}</strong>
          <span class="res-tag">{{ r.source }}</span>
        </div>
        <p class="res-excerpt" v-html="r.excerpt"></p>
      </a>
    </div>
  </section>
</template>

<style scoped>
.search-panel-box {
  margin: 20px 0;
}

.search-form {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.search-form input {
  flex: 1 1 280px;
  padding: 12px 16px;
  border-radius: 12px;
  border: 1px solid #CBD5E1;
  background: #FFFFFF;
  color: #15243A;
  font-size: 0.96rem;
}

.search-form input:focus {
  outline: none;
  border-color: #397DEB;
  box-shadow: 0 0 0 3px rgba(57, 125, 235, 0.14);
}

.search-status {
  margin-top: 14px;
  font-size: 0.9rem;
  color: #6B7C91;
}

.search-results {
  display: grid;
  gap: 12px;
  margin-top: 16px;
}

.search-result-card {
  display: block;
  background: #FFFFFF;
  border: 1px solid #DCE5F0;
  border-radius: 14px;
  padding: 16px;
  text-decoration: none;
  transition: border-color 0.2s ease, transform 0.2s ease;
}

.search-result-card:hover {
  border-color: #397DEB;
  transform: translateY(-2px);
}

.res-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
  margin-bottom: 6px;
}

.res-top strong {
  color: #15243A;
  font-size: 1rem;
}

.res-tag {
  font-size: 0.74rem;
  color: #397DEB;
  background: rgba(57, 125, 235, 0.1);
  padding: 2px 8px;
  border-radius: 999px;
}

.res-excerpt {
  margin: 0;
  font-size: 0.88rem;
  color: #47586E;
  line-height: 1.6;
}
</style>
