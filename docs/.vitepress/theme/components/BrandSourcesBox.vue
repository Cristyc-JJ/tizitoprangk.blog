<script setup lang="ts">
import { computed } from 'vue';
import { BRAND_SOURCES } from '../../../../src/data/brand-sources';

interface Props {
  slug: string;
}

const props = defineProps<Props>();
const record = computed(() => BRAND_SOURCES[props.slug]);
</script>

<template>
  <section v-if="record" class="sources-box">
    <h3>数据来源与核验记录</h3>
    <p class="src-note">{{ record.verificationNote }}（最近核验日期：{{ record.verifiedDate }}）</p>
    <ul>
      <li v-for="s in record.sources" :key="s.url">
        <strong>{{ s.role }}：</strong>
        <a
          :href="s.url"
          target="_blank"
          :rel="s.role === '官方推广入口' ? 'sponsored nofollow noopener noreferrer' : 'nofollow noopener noreferrer'"
        >
          {{ s.name }}
        </a>
      </li>
    </ul>
  </section>
</template>

<style scoped>
.sources-box {
  background: #F8FBFF;
  border: 1px solid #DCE5F0;
  border-radius: 14px;
  padding: 18px 20px;
  margin: 22px 0;
}

.sources-box h3 {
  margin: 0 0 8px !important;
  font-size: 1.05rem;
}

.src-note {
  margin: 0 0 10px;
  font-size: 0.88rem;
  color: #47586E;
}

.sources-box ul {
  margin: 0;
  padding-left: 18px;
  font-size: 0.88rem;
}
</style>
