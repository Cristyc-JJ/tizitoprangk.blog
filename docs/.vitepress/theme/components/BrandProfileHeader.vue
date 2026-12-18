<script setup lang="ts">
import { computed } from 'vue';
import { getBrandBySlug } from '../../../../src/data/brands';
import BrandLogo from './BrandLogo.vue';

interface Props {
  slug: string;
}

const props = defineProps<Props>();
const brand = computed(() => getBrandBySlug(props.slug));
</script>

<template>
  <section v-if="brand" class="brand-profile-card" :class="{ 'is-featured': brand.isFeatured }">
    <div class="bp-top">
      <div class="bp-ident">
        <BrandLogo
          :src="brand.logo"
          :alt="`${brand.cnName} 官方品牌 Logo`"
          :brand-name="brand.cnName"
          size="xl"
        />
        <div>
          <div class="bp-badges">
            <span class="bp-order">NO.{{ brand.order < 10 ? `0${brand.order}` : brand.order }}</span>
            <span v-if="brand.isFeatured" class="bp-featured">全站唯一重点主推品牌</span>
            <span class="bp-status">{{ brand.dataStatus }}</span>
          </div>
          <h1 class="bp-h1">{{ brand.cnName }}（{{ brand.enName }}）深度评测与品牌档案</h1>
          <p class="bp-pos">{{ brand.positioning }}</p>
        </div>
      </div>

      <div class="bp-cta">
        <a
          :href="brand.affiliateUrl"
          target="_blank"
          rel="sponsored nofollow noopener noreferrer"
          class="tizi-cta-btn"
          :class="brand.isFeatured ? 'tizi-cta-gold' : 'tizi-cta-primary'"
        >
          前往 {{ brand.cnName }} 官方注册入口
        </a>
        <span class="bp-verify">最近核验：{{ brand.verifiedDate }}</span>
      </div>
    </div>

    <div class="bp-grid">
      <div class="bp-cell">
        <span>参考起步价</span>
        <strong>{{ brand.startingPriceDisplay }}</strong>
      </div>
      <div class="bp-cell">
        <span>流量与倍率</span>
        <strong>{{ brand.trafficSummary }}｜{{ brand.multiplierRule }}</strong>
      </div>
      <div class="bp-cell">
        <span>线路架构</span>
        <strong>{{ brand.lineArchitecture }}</strong>
      </div>
      <div class="bp-cell">
        <span>节点覆盖参考</span>
        <strong>{{ brand.nodeRegions }}</strong>
      </div>
      <div class="bp-cell">
        <span>支持协议</span>
        <strong>{{ brand.protocols.join(' / ') }}</strong>
      </div>
      <div class="bp-cell">
        <span>优惠码线索</span>
        <strong><code>{{ brand.promoCode || '暂无公开线索' }}</code>（{{ brand.promoNote }}）</strong>
      </div>
    </div>
  </section>
</template>

<style scoped>
.brand-profile-card {
  background: #FFFFFF;
  border: 1px solid #DCE5F0;
  border-radius: 20px;
  padding: 24px;
  margin-bottom: 24px;
  box-shadow: 0 12px 32px rgba(21, 36, 58, 0.06);
}

.brand-profile-card.is-featured {
  background: linear-gradient(145deg, #FFFFFF 0%, rgba(109, 40, 217, 0.05) 100%);
  border: 1.5px solid rgba(109, 40, 217, 0.38);
}

.bp-top {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: flex-start;
  gap: 18px;
  margin-bottom: 20px;
}

.bp-ident {
  display: flex;
  align-items: flex-start;
  gap: 16px;
  flex: 1 1 420px;
}

.bp-badges {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 8px;
}

.bp-order {
  font-size: 0.78rem;
  font-weight: 800;
  color: #397DEB;
  background: rgba(57, 125, 235, 0.1);
  padding: 3px 10px;
  border-radius: 8px;
}

.bp-featured {
  font-size: 0.78rem;
  font-weight: 800;
  color: var(--lo-primary);
  background: var(--lo-primary-soft);
  border: 1px solid rgba(109, 40, 217, 0.25);
  padding: 3px 10px;
  border-radius: 999px;
}

.bp-status {
  font-size: 0.76rem;
  color: #6B7C91;
  background: #F4F8FC;
  border: 1px solid #E2E8F0;
  padding: 3px 10px;
  border-radius: 999px;
}

.bp-h1 {
  margin: 0 0 6px !important;
  font-size: 1.65rem !important;
  font-weight: 900 !important;
  line-height: 1.25 !important;
  color: #15243A;
}

.bp-pos {
  margin: 0;
  font-size: 0.94rem;
  font-weight: 600;
  color: #397DEB;
}

.bp-cta {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 6px;
}

.bp-verify {
  font-size: 0.78rem;
  color: #6B7C91;
}

.bp-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}

.bp-cell {
  background: rgba(248, 251, 255, 0.92);
  border: 1px solid #E6EEF7;
  border-radius: 12px;
  padding: 12px 14px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.bp-cell span {
  font-size: 0.76rem;
  color: #6B7C91;
}

.bp-cell strong {
  font-size: 0.88rem;
  color: #15243A;
  line-height: 1.5;
}

@media (max-width: 768px) {
  .bp-grid {
    grid-template-columns: 1fr;
  }
  .bp-cta {
    width: 100%;
    align-items: stretch;
  }
}
</style>
