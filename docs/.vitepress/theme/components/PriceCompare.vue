<script setup lang="ts">
import { computed, ref } from 'vue';
import { BRANDS } from '../../../../src/data/brands';
import { PACKAGES } from '../../../../src/data/packages';

const selectedBrands = ref<string[]>(['bianyuanjiedian', 'jilianyun', 'guangnianti', 'sujie', 'kuaili', 'kexinyun']);
const maxMonthlyPrice = ref<number>(150);
const minTrafficGB = ref<number>(0);
const billingCycle = ref<'monthly' | 'annual'>('monthly');

// Calculator state
const calcBrandSlug = ref<string>('bianyuanjiedian');
const calcMonthlyGB = ref<number>(100);
const calcMultiplier = ref<number>(1);

const filteredPackages = computed(() => {
  return PACKAGES.filter((p) => {
    if (!selectedBrands.value.includes(p.brandSlug)) return false;
    const price = billingCycle.value === 'monthly' ? p.monthlyPrice : p.annualPrice;
    if (price === null && p.oneTimePrice === null) return false;
    if (billingCycle.value === 'monthly' && p.monthlyPrice !== null && p.monthlyPrice > maxMonthlyPrice.value) return false;
    if (minTrafficGB.value > 0 && (p.trafficGB === null || p.trafficGB < minTrafficGB.value)) return false;
    return true;
  }).map((p) => {
    let unitCost = '待核验';
    if (p.trafficGB && p.monthlyPrice) {
      unitCost = `¥${(p.monthlyPrice / p.trafficGB).toFixed(3)} / GB`;
    } else if (p.trafficGB && p.oneTimePrice) {
      unitCost = `¥${(p.oneTimePrice / p.trafficGB).toFixed(3)} / GB`;
    }
    const annualMonthlyEq = p.annualPrice ? `¥${(p.annualPrice / 12).toFixed(2)} / 月` : '以官网为准';
    return {
      ...p,
      unitCost,
      annualMonthlyEq,
    };
  });
});

const calcBrandPackages = computed(() => {
  return PACKAGES.filter((p) => p.brandSlug === calcBrandSlug.value);
});

const calcEstimate = computed(() => {
  const effectiveRequiredGB = calcMonthlyGB.value * calcMultiplier.value;
  const matching = calcBrandPackages.value
    .filter((p) => p.trafficGB !== null && p.monthlyPrice !== null && p.trafficGB >= effectiveRequiredGB)
    .sort((a, b) => (a.monthlyPrice ?? 9999) - (b.monthlyPrice ?? 9999));

  const best = matching[0] ?? null;
  return {
    effectiveRequiredGB,
    best,
    unitCost: best && best.trafficGB && best.monthlyPrice ? (best.monthlyPrice / best.trafficGB).toFixed(3) : null,
  };
});

const toggleBrand = (slug: string) => {
  if (selectedBrands.value.includes(slug)) {
    selectedBrands.value = selectedBrands.value.filter((s) => s !== slug);
  } else {
    selectedBrands.value.push(slug);
  }
};
</script>

<template>
  <div class="compare-workbench">
    <!-- Tool 1: Traffic & Unit Price Calculator -->
    <section class="calc-card">
      <div class="calc-head">
        <h2>真实套餐流量与单价计算器</h2>
        <span class="calc-badge">基于数据库已核验档位计算</span>
      </div>
      <p class="calc-desc">
        选择品牌与你预估的每月实际使用流量及平均节点倍率，系统将自动匹配满足需求的最低月付档位并计算单 GB 成本；对于仅提供起步价线索的品牌，需以官网实时档位为准。
      </p>

      <div class="calc-controls">
        <label class="ctrl-field">
          <span>选择品牌</span>
          <select v-model="calcBrandSlug">
            <option v-for="b in BRANDS" :key="b.slug" :value="b.slug">
              {{ b.order < 10 ? `0${b.order}` : b.order }} {{ b.cnName }}（{{ b.lineCategory }}）
            </option>
          </select>
        </label>

        <label class="ctrl-field">
          <span>每月实际使用流量：<strong>{{ calcMonthlyGB }} GB</strong></span>
          <input v-model.number="calcMonthlyGB" type="range" min="20" max="1000" step="10" />
        </label>

        <label class="ctrl-field">
          <span>预设节点倍率：<strong>{{ calcMultiplier }}x</strong></span>
          <select v-model.number="calcMultiplier">
            <option :value="1">1x（全线常规倍率）</option>
            <option :value="1.5">1.5x（部分特殊节点）</option>
            <option :value="2">2x（高倍率估算）</option>
          </select>
        </label>
      </div>

      <div class="calc-result-box">
        <div class="res-metric">
          <span>计入倍率后所需配额</span>
          <strong>{{ calcEstimate.effectiveRequiredGB }} GB / 月</strong>
        </div>
        <div class="res-metric" v-if="calcEstimate.best">
          <span>匹配最低月付档位</span>
          <strong>{{ calcEstimate.best.name }}（¥{{ calcEstimate.best.monthlyPrice }}/月 · {{ calcEstimate.best.trafficLabel }}）</strong>
        </div>
        <div class="res-metric" v-else>
          <span>匹配结果</span>
          <strong>该品牌公开线索中暂无满足 {{ calcEstimate.effectiveRequiredGB }} GB 的月付档（或需以官网实时档位为准）</strong>
        </div>
        <div class="res-metric" v-if="calcEstimate.unitCost">
          <span>折合单 GB 标称成本</span>
          <strong>¥{{ calcEstimate.unitCost }} / GB</strong>
        </div>
      </div>
    </section>

    <!-- Tool 2: Multi-brand Package Comparison -->
    <section class="compare-table-card">
      <div class="calc-head">
        <h2>多品牌套餐与月付/年付折算对比表</h2>
      </div>

      <div class="brand-chip-bar">
        <button
          v-for="b in BRANDS"
          :key="b.slug"
          type="button"
          class="brand-chip"
          :class="{ selected: selectedBrands.includes(b.slug) }"
          @click="toggleBrand(b.slug)"
        >
          {{ b.cnName }}
        </button>
      </div>

      <div class="filter-sliders">
        <label class="ctrl-field">
          <span>月付上限：<strong>¥{{ maxMonthlyPrice }}</strong></span>
          <input v-model.number="maxMonthlyPrice" type="range" min="15" max="200" step="5" />
        </label>

        <label class="ctrl-field">
          <span>最低月流量要求：<strong>{{ minTrafficGB }} GB</strong></span>
          <input v-model.number="minTrafficGB" type="range" min="0" max="600" step="50" />
        </label>

        <div class="ctrl-field">
          <span>计费周期视图</span>
          <div class="cycle-toggle">
            <button type="button" :class="{ active: billingCycle === 'monthly' }" @click="billingCycle = 'monthly'">月付对比</button>
            <button type="button" :class="{ active: billingCycle === 'annual' }" @click="billingCycle = 'annual'">年付折算</button>
          </div>
        </div>
      </div>

      <div class="table-scroll">
        <table>
          <thead>
            <tr>
              <th>品牌</th>
              <th>套餐名称</th>
              <th>流量配额</th>
              <th>月付参考</th>
              <th>年付参考</th>
              <th>年付折合月均</th>
              <th>单 GB 成本</th>
              <th>倍率</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="p in filteredPackages" :key="p.id">
              <td><a :href="`/brands/${p.brandSlug}`"><strong>{{ p.brandName }}</strong></a></td>
              <td>{{ p.name }}</td>
              <td>{{ p.trafficLabel }}</td>
              <td>{{ p.monthlyPrice !== null ? `¥${p.monthlyPrice}` : (p.oneTimePrice ? `一次性 ¥${p.oneTimePrice}` : '以官网为准') }}</td>
              <td>{{ p.annualPrice !== null ? `¥${p.annualPrice}` : '以官网为准' }}</td>
              <td>{{ p.annualMonthlyEq }}</td>
              <td>{{ p.unitCost }}</td>
              <td>{{ p.multiplier }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  </div>
</template>

<style scoped>
.compare-workbench {
  display: flex;
  flex-direction: column;
  gap: 24px;
  margin: 20px 0;
}

.calc-card,
.compare-table-card {
  background: #FFFFFF;
  border: 1px solid #DCE5F0;
  border-radius: 18px;
  padding: 24px;
  box-shadow: 0 10px 28px rgba(21, 36, 58, 0.05);
}

.calc-head {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
  margin-bottom: 10px;
}

.calc-head h2 {
  margin: 0 !important;
  border: none !important;
  padding: 0 !important;
  font-size: 1.3rem;
}

.calc-badge {
  font-size: 0.78rem;
  font-weight: 700;
  color: #397DEB;
  background: rgba(57, 125, 235, 0.1);
  padding: 4px 12px;
  border-radius: 999px;
}

.calc-desc {
  margin: 0 0 18px;
  font-size: 0.92rem;
  color: #6B7C91;
}

.calc-controls,
.filter-sliders {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16px;
  margin-bottom: 18px;
}

.ctrl-field {
  display: flex;
  flex-direction: column;
  gap: 8px;
  font-size: 0.88rem;
  color: #47586E;
}

.ctrl-field select,
.ctrl-field input[type='range'] {
  width: 100%;
}

.ctrl-field select {
  padding: 9px 12px;
  border: 1px solid #CBD5E1;
  border-radius: 10px;
  background: #F8FBFF;
  color: #15243A;
}

.calc-result-box {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 12px;
  background: #F4F8FC;
  border: 1px solid #DCE5F0;
  border-radius: 14px;
  padding: 16px;
}

.res-metric {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.res-metric span {
  font-size: 0.78rem;
  color: #6B7C91;
}

.res-metric strong {
  font-size: 0.98rem;
  color: #15243A;
}

.brand-chip-bar {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 16px;
}

.brand-chip {
  padding: 6px 12px;
  border-radius: 999px;
  border: 1px solid #CBD5E1;
  background: #F8FBFF;
  color: #47586E;
  font-size: 0.82rem;
  font-weight: 600;
  cursor: pointer;
}

.brand-chip.selected {
  background: #397DEB;
  border-color: #397DEB;
  color: #FFFFFF;
}

.cycle-toggle {
  display: inline-flex;
  border: 1px solid #CBD5E1;
  border-radius: 10px;
  overflow: hidden;
}

.cycle-toggle button {
  flex: 1;
  padding: 8px 12px;
  background: #FFFFFF;
  border: none;
  font-size: 0.84rem;
  font-weight: 600;
  color: #47586E;
  cursor: pointer;
}

.cycle-toggle button.active {
  background: #397DEB;
  color: #FFFFFF;
}

.table-scroll {
  width: 100%;
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
}

.table-scroll table {
  width: 100%;
  min-width: 720px;
  display: table !important;
}

.table-scroll th,
.table-scroll td {
  white-space: nowrap;
}

@media (max-width: 820px) {
  .calc-controls,
  .filter-sliders {
    grid-template-columns: 1fr;
  }
  .calc-card,
  .compare-table-card {
    padding: 16px;
  }
}
</style>
