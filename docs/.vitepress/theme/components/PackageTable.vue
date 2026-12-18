<script setup lang="ts">
import { computed } from 'vue';
import { getPackagesByBrand, PACKAGES } from '../../../../src/data/packages';

interface Props {
  brandSlug?: string;
}

const props = defineProps<Props>();

const rows = computed(() => {
  return props.brandSlug ? getPackagesByBrand(props.brandSlug) : PACKAGES;
});

const fmt = (val: number | null) => (val !== null ? `¥${val}` : '待核验');
</script>

<template>
  <div class="rdt-wrapper">
    <!-- Desktop / Tablet Horizontal-Safe Table -->
    <div class="rdt-scroll-hint">左右滑动可查看完整周期报价 →</div>
    <div class="rdt-table-container">
      <table class="rdt-table">
        <thead>
          <tr>
            <th v-if="!brandSlug" class="col-nowrap">品牌</th>
            <th class="col-pkg">套餐名称</th>
            <th class="col-nowrap">流量配置</th>
            <th class="col-price">月付</th>
            <th class="col-price">季付</th>
            <th class="col-price">半年付</th>
            <th class="col-price">年付</th>
            <th class="col-price">一次性</th>
            <th class="col-nowrap">倍率</th>
            <th class="col-note">说明与线索</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="p in rows" :key="p.id">
            <td v-if="!brandSlug" class="col-nowrap">
              <a :href="`/brands/${p.brandSlug}`" class="rdt-brand-link">{{ p.brandName }}</a>
            </td>
            <td class="col-pkg"><strong>{{ p.name }}</strong></td>
            <td class="col-nowrap">{{ p.trafficLabel }}</td>
            <td class="col-price"><strong>{{ fmt(p.monthlyPrice) }}</strong></td>
            <td class="col-price">{{ fmt(p.quarterlyPrice) }}</td>
            <td class="col-price">{{ fmt(p.halfYearlyPrice) }}</td>
            <td class="col-price">{{ fmt(p.annualPrice) }}</td>
            <td class="col-price">{{ fmt(p.oneTimePrice) }}</td>
            <td class="col-nowrap">{{ p.multiplier }}</td>
            <td class="col-note">{{ p.note }}</td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Mobile Card View (<= 768px) -->
    <div class="rdt-mobile-cards">
      <article v-for="p in rows" :key="`${p.id}-mob`" class="rdt-mcard">
        <div class="mcard-head">
          <div>
            <a v-if="!brandSlug" :href="`/brands/${p.brandSlug}`" class="mcard-brand">{{ p.brandName }}</a>
            <strong class="mcard-name">{{ p.name }}</strong>
          </div>
          <span class="mcard-mult">{{ p.multiplier }}</span>
        </div>
        <div class="mcard-grid">
          <div><span>流量配额</span><strong>{{ p.trafficLabel }}</strong></div>
          <div><span>月付参考</span><strong>{{ fmt(p.monthlyPrice) }}</strong></div>
          <div><span>年付参考</span><strong>{{ fmt(p.annualPrice) }}</strong></div>
          <div><span>一次性</span><strong>{{ fmt(p.oneTimePrice) }}</strong></div>
        </div>
        <p class="mcard-note">{{ p.note }}</p>
      </article>
    </div>

    <p class="rdt-footnote">
      注：数据读取自全站统一数据库（核验日期：2026-12-18）。未公开报价的周期标为“待核验”，下单请以品牌官网实时结算页为准。
    </p>
  </div>
</template>

<style scoped>
.rdt-wrapper {
  margin: 18px 0;
}

.rdt-scroll-hint {
  display: none;
  font-size: 0.76rem;
  color: var(--lo-text-sub);
  margin-bottom: 6px;
}

.rdt-table-container {
  width: 100%;
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
  background: var(--lo-bg-card);
  border: 1px solid var(--lo-border);
  border-radius: var(--lo-radius-md);
  box-shadow: var(--lo-shadow-sm);
}

.rdt-table {
  width: 100%;
  min-width: 780px;
  border-collapse: collapse;
  display: table !important;
  margin: 0 !important;
  border: none !important;
}

.rdt-table th {
  background: var(--lo-bg-glacier);
  color: var(--lo-text-main);
  font-weight: 700;
  font-size: 0.84rem;
  padding: 12px 14px;
  border-bottom: 1px solid var(--lo-border-strong);
  white-space: nowrap;
  text-align: left;
}

.rdt-table td {
  padding: 12px 14px;
  border-bottom: 1px solid var(--lo-border);
  font-size: 0.88rem;
  line-height: 1.55;
  color: var(--lo-text-body);
  vertical-align: middle;
}

.rdt-table tr:last-child td {
  border-bottom: none;
}

.col-nowrap {
  white-space: nowrap;
}

.col-pkg {
  min-width: 130px;
  white-space: nowrap;
}

.col-price {
  white-space: nowrap;
  min-width: 74px;
}

.col-note {
  min-width: 220px;
  white-space: normal;
}

.rdt-brand-link {
  font-weight: 800;
  color: var(--lo-primary);
  text-decoration: none;
}

.rdt-mobile-cards {
  display: none;
  flex-direction: column;
  gap: 12px;
}

.rdt-mcard {
  background: var(--lo-bg-card);
  border: 1px solid var(--lo-border);
  border-radius: var(--lo-radius-md);
  padding: 14px;
  box-shadow: var(--lo-shadow-sm);
}

.mcard-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  margin-bottom: 10px;
}

.mcard-brand {
  display: block;
  font-size: 0.78rem;
  font-weight: 700;
  color: var(--lo-primary);
  text-decoration: none;
}

.mcard-name {
  font-size: 1rem;
  color: var(--lo-text-main);
}

.mcard-mult {
  font-size: 0.74rem;
  font-weight: 700;
  color: var(--lo-primary);
  background: var(--lo-primary-soft);
  padding: 3px 9px;
  border-radius: 999px;
  white-space: nowrap;
}

.mcard-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 8px;
  background: var(--lo-bg-glacier);
  border-radius: var(--lo-radius-sm);
  padding: 10px;
  margin-bottom: 8px;
}

.mcard-grid span {
  display: block;
  font-size: 0.72rem;
  color: var(--lo-text-sub);
}

.mcard-grid strong {
  font-size: 0.86rem;
  color: var(--lo-text-main);
}

.mcard-note {
  margin: 0;
  font-size: 0.82rem;
  line-height: 1.55;
  color: var(--lo-text-sub);
}

.rdt-footnote {
  margin-top: 8px;
  font-size: 0.78rem;
  color: var(--lo-text-sub);
}

@media (max-width: 1180px) {
  .rdt-scroll-hint {
    display: block;
  }
}

@media (max-width: 768px) {
  .rdt-scroll-hint,
  .rdt-table-container {
    display: none;
  }
  .rdt-mobile-cards {
    display: flex;
  }
}
</style>
