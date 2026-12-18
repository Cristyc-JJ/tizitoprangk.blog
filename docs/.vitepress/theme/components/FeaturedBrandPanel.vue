<script setup lang="ts">
import { FEATURED_BRAND } from '../../../../src/data/brands';
import BrandLogo from './BrandLogo.vue';
</script>

<template>
  <aside class="featured-side-panel">
    <div class="fp-badge-row">
      <span class="fp-badge">全站唯一重点主推</span>
      <span class="fp-date">{{ FEATURED_BRAND.verifiedDate }}</span>
    </div>

    <div class="fp-head">
      <BrandLogo
        :src="FEATURED_BRAND.logo"
        :alt="`${FEATURED_BRAND.cnName} Logo`"
        :brand-name="FEATURED_BRAND.cnName"
        size="md"
      />
      <div>
        <strong class="fp-name">{{ FEATURED_BRAND.cnName }}</strong>
        <span class="fp-en">{{ FEATURED_BRAND.enName }} · {{ FEATURED_BRAND.lineCategory }}</span>
      </div>
    </div>

    <p class="fp-desc">全线 IPLC 专线 · 统一 1x 倍率 · 月付 ¥22 起 / 限时年付 ¥89 起 / 200GB 不限时 ¥168。</p>

    <div class="fp-code">优惠码线索：<code>{{ FEATURED_BRAND.promoCode }}</code></div>

    <div class="fp-actions">
      <a href="/brands/bianyuanjiedian" class="tizi-cta-btn tizi-cta-outline">查看档案</a>
      <a
        :href="FEATURED_BRAND.affiliateUrl"
        target="_blank"
        rel="sponsored nofollow noopener noreferrer"
        class="tizi-cta-btn tizi-cta-gold"
      >
        官方入口
      </a>
    </div>
  </aside>
</template>

<style scoped>
.featured-side-panel {
  background: linear-gradient(155deg, #FFFFFF 0%, rgba(109, 40, 217, 0.05) 100%);
  border: 1px solid rgba(109, 40, 217, 0.28);
  border-radius: var(--lo-radius-lg);
  padding: 16px;
  box-shadow: var(--lo-shadow-md);
}

.fp-badge-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 6px;
  margin-bottom: 12px;
}

.fp-badge {
  font-size: 0.72rem;
  font-weight: 800;
  color: var(--lo-primary);
  background: var(--lo-primary-soft);
  padding: 3px 9px;
  border-radius: 999px;
}

.fp-date {
  font-size: 0.72rem;
  color: var(--lo-text-sub);
}

.fp-head {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 10px;
}

.fp-name {
  display: block;
  font-size: 1.05rem;
  font-weight: 800;
  color: var(--lo-text-main);
}

.fp-en {
  font-size: 0.76rem;
  color: var(--lo-text-sub);
}

.fp-desc {
  margin: 0 0 10px;
  font-size: 0.82rem;
  line-height: 1.6;
  color: var(--lo-text-body);
}

.fp-code {
  font-size: 0.78rem;
  color: var(--lo-text-sub);
  background: var(--lo-bg-glacier);
  padding: 6px 10px;
  border-radius: var(--lo-radius-sm);
  margin-bottom: 12px;
}

.fp-actions {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
}

.fp-actions .tizi-cta-btn {
  padding: 8px 10px;
  font-size: 0.8rem;
}
</style>
