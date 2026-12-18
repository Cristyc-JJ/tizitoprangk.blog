<script setup lang="ts">
import type { BrandRecord } from '../../../../src/data/brands';
import BrandLogo from './BrandLogo.vue';

interface Props {
  brand: BrandRecord;
  rankIndex?: number;
}

const props = withDefaults(defineProps<Props>(), {
  rankIndex: undefined,
});

const displayOrder = () => {
  const n = props.rankIndex ?? props.brand.order;
  return n < 10 ? `0${n}` : `${n}`;
};
</script>

<template>
  <article
    class="ranking-spatial-card"
    :class="{ 'is-featured-champion': brand.isFeatured }"
  >
    <div class="card-top-bar">
      <div class="rank-badge-wrap">
        <span class="rank-num" :class="{ 'is-gold': brand.isFeatured }">
          NO.{{ displayOrder() }}
        </span>
        <span v-if="brand.isFeatured" class="featured-pill">唯一重点主推</span>
        <span v-else class="order-pill">商业展示顺位</span>
      </div>
      <span class="status-pill">{{ brand.dataStatus }}</span>
    </div>

    <div class="card-brand-head">
      <BrandLogo
        :src="brand.logo"
        :alt="`${brand.cnName} 品牌 Logo`"
        :brand-name="brand.cnName"
        :size="brand.isFeatured ? 'lg' : 'md'"
      />
      <div class="brand-ident">
        <h3 class="brand-name-h3">
          <a :href="`/brands/${brand.slug}`">{{ brand.cnName }}</a>
          <span class="brand-en-sub">{{ brand.enName }}</span>
        </h3>
        <p class="brand-pos-line">{{ brand.positioning }}</p>
      </div>
    </div>

    <p class="brand-summary-text">{{ brand.summary }}</p>

    <div class="specs-grid">
      <div class="spec-item">
        <span class="spec-k">参考起步价格</span>
        <strong class="spec-v">{{ brand.startingPriceDisplay }}</strong>
      </div>
      <div class="spec-item">
        <span class="spec-k">流量配置</span>
        <strong class="spec-v">{{ brand.trafficSummary }}</strong>
      </div>
      <div class="spec-item">
        <span class="spec-k">线路架构</span>
        <strong class="spec-v">{{ brand.lineArchitecture }}</strong>
      </div>
      <div class="spec-item">
        <span class="spec-k">适用场景</span>
        <strong class="spec-v">{{ brand.scenarios.slice(0, 4).join(' · ') }}</strong>
      </div>
    </div>

    <div class="card-meta-row">
      <span>核验日期：{{ brand.verifiedDate }}</span>
      <span v-if="brand.promoCode">优惠码线索：<code>{{ brand.promoCode }}</code></span>
    </div>

    <div class="card-actions">
      <a :href="`/brands/${brand.slug}`" class="tizi-cta-btn tizi-cta-outline">查看品牌详情</a>
      <a
        :href="brand.affiliateUrl"
        target="_blank"
        rel="sponsored nofollow noopener noreferrer"
        class="tizi-cta-btn"
        :class="brand.isFeatured ? 'tizi-cta-gold' : 'tizi-cta-primary'"
      >
        官方注册入口
      </a>
    </div>
  </article>
</template>

<style scoped>
.ranking-spatial-card {
  position: relative;
  background: #FFFFFF;
  border: 1px solid #DCE5F0;
  border-radius: 18px;
  padding: 22px;
  box-shadow: 0 10px 28px rgba(21, 36, 58, 0.05);
  transition: transform 0.25s ease, box-shadow 0.25s ease, border-color 0.25s ease;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.ranking-spatial-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 18px 40px rgba(57, 125, 235, 0.12);
  border-color: rgba(57, 125, 235, 0.45);
}

.is-featured-champion {
  background: linear-gradient(145deg, #FFFFFF 0%, #FBF4E4 100%);
  border: 1.5px solid rgba(200, 150, 62, 0.55);
  box-shadow: 0 18px 44px rgba(200, 150, 62, 0.14);
  padding: 26px;
}

.is-featured-champion:hover {
  border-color: #C8963E;
  box-shadow: 0 22px 52px rgba(200, 150, 62, 0.2);
}

.card-top-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
}

.rank-badge-wrap {
  display: flex;
  align-items: center;
  gap: 8px;
}

.rank-num {
  font-size: 0.9rem;
  font-weight: 900;
  color: #397DEB;
  background: rgba(57, 125, 235, 0.1);
  padding: 4px 10px;
  border-radius: 8px;
}

.rank-num.is-gold {
  color: #8F6318;
  background: rgba(200, 150, 62, 0.18);
}

.featured-pill {
  font-size: 0.76rem;
  font-weight: 800;
  color: #8F6318;
  background: #FBF4E4;
  border: 1px solid rgba(200, 150, 62, 0.4);
  padding: 3px 10px;
  border-radius: 999px;
}

.order-pill {
  font-size: 0.74rem;
  color: #6B7C91;
  background: #F4F8FC;
  padding: 3px 9px;
  border-radius: 999px;
}

.status-pill {
  font-size: 0.74rem;
  color: #6B7C91;
  background: #F4F8FC;
  border: 1px solid #E2E8F0;
  padding: 3px 10px;
  border-radius: 999px;
}

.card-brand-head {
  display: flex;
  align-items: center;
  gap: 14px;
}

.brand-name-h3 {
  margin: 0;
  font-size: 1.24rem;
  font-weight: 800;
  display: flex;
  align-items: baseline;
  gap: 8px;
  flex-wrap: wrap;
}

.brand-name-h3 a {
  color: #15243A;
  text-decoration: none;
}

.brand-name-h3 a:hover {
  color: #397DEB;
}

.brand-en-sub {
  font-size: 0.86rem;
  font-weight: 600;
  color: #6B7C91;
}

.brand-pos-line {
  margin: 4px 0 0;
  font-size: 0.88rem;
  color: #397DEB;
  font-weight: 600;
}

.brand-summary-text {
  margin: 0;
  font-size: 0.92rem;
  line-height: 1.65;
  color: #47586E;
}

.specs-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
  background: #F8FBFF;
  border: 1px solid #E6EEF7;
  border-radius: 12px;
  padding: 12px;
}

.spec-item {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.spec-k {
  font-size: 0.74rem;
  color: #6B7C91;
}

.spec-v {
  font-size: 0.84rem;
  font-weight: 700;
  color: #15243A;
  word-break: break-word;
}

.card-meta-row {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 8px;
  font-size: 0.78rem;
  color: #6B7C91;
}

.card-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: auto;
}

.card-actions .tizi-cta-btn {
  flex: 1 1 140px;
}

@media (max-width: 640px) {
  .ranking-spatial-card {
    padding: 16px;
  }
  .specs-grid {
    grid-template-columns: 1fr;
  }
}
</style>
