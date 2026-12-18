<script setup lang="ts">
import { computed, ref } from 'vue';
import { BRANDS } from '../../../../src/data/brands';
import { PACKAGES } from '../../../../src/data/packages';
import BrandLogo from './BrandLogo.vue';

const budgetMax = ref<number>(35);
const trafficNeed = ref<number>(100);
const deviceType = ref<'all' | 'mobile' | 'desktop'>('all');
const regionFocus = ref<'主流亚太美' | '不限'>('主流亚太美');
const needAI = ref<boolean>(true);
const needStreaming = ref<boolean>(false);
const billingPref = ref<'monthly' | 'annual' | 'onetime'>('monthly');

const candidates = computed(() => {
  return BRANDS.map((brand) => {
    const pkgs = PACKAGES.filter((p) => p.brandSlug === brand.slug);
    let matchedPkg = pkgs[0] || null;

    if (billingPref.value === 'onetime') {
      matchedPkg = pkgs.find((p) => p.oneTimePrice !== null) || null;
    } else if (billingPref.value === 'annual') {
      matchedPkg =
        pkgs.find(
          (p) =>
            p.annualPrice !== null &&
            (p.trafficGB === null || p.trafficGB >= trafficNeed.value),
        ) || pkgs.find((p) => p.annualPrice !== null) || null;
    } else {
      matchedPkg =
        pkgs
          .filter(
            (p) =>
              p.monthlyPrice !== null &&
              p.monthlyPrice <= budgetMax.value &&
              (p.trafficGB === null || p.trafficGB >= trafficNeed.value),
          )
          .sort((a, b) => (a.monthlyPrice ?? 999) - (b.monthlyPrice ?? 999))[0] ||
        pkgs.find((p) => p.monthlyPrice !== null && p.monthlyPrice <= budgetMax.value) ||
        null;
    }

    const reasons: string[] = [];
    if (brand.isFeatured) reasons.push('全站唯一重点主推 · 全线 IPLC 1x 倍率');
    if (brand.multiplierRule.startsWith('1x')) reasons.push('明确 1x 倍率');
    if (needAI.value && brand.scenarios.some((s) => ['AI工具', 'ChatGPT', 'Claude', 'Gemini'].includes(s))) {
      reasons.push('覆盖主流 AI 场景');
    }
    if (needStreaming.value && brand.scenarios.some((s) => ['Netflix', 'Disney+', '视频娱乐'].includes(s))) {
      reasons.push('覆盖高清流媒体场景');
    }
    if (deviceType.value === 'mobile' && brand.scenarios.includes('手机使用')) {
      reasons.push('适配移动端使用');
    }
    if (deviceType.value === 'desktop' && brand.scenarios.includes('电脑使用')) {
      reasons.push('适配桌面端使用');
    }

    return {
      brand,
      matchedPkg,
      reasons,
      eligible: matchedPkg !== null,
    };
  })
    .filter((item) => item.eligible)
    .sort((a, b) => {
      if (a.brand.isFeatured && !b.brand.isFeatured) return -1;
      if (!a.brand.isFeatured && b.brand.isFeatured) return 1;
      return a.brand.order - b.brand.order;
    });
});
</script>

<template>
  <section class="wizard-shell">
    <div class="wizard-header">
      <span class="wiz-kicker">VERIFIED DATA DECISION ASSISTANT</span>
      <h2>梯子选购助手（基于已核验品牌数据库）</h2>
      <p>
        请按你的真实预算、每月流量与常用设备选择条件，系统仅从已录入数据库的 12 家品牌与套餐中筛选匹配候选，不编造未核验结果。
      </p>
    </div>

    <div class="wizard-controls">
      <label class="wiz-field">
        <span>每月预算上限：<strong>¥{{ budgetMax }}</strong></span>
        <input v-model.number="budgetMax" type="range" min="15" max="200" step="5" />
      </label>

      <label class="wiz-field">
        <span>月流量需求：<strong>{{ trafficNeed }} GB</strong></span>
        <input v-model.number="trafficNeed" type="range" min="50" max="600" step="50" />
      </label>

      <label class="wiz-field">
        <span>主要设备</span>
        <select v-model="deviceType">
          <option value="all">手机 + 电脑全平台</option>
          <option value="mobile">iPhone / 安卓手机为主</option>
          <option value="desktop">Windows / macOS 电脑为主</option>
        </select>
      </label>

      <label class="wiz-field">
        <span>计费周期偏好</span>
        <select v-model="billingPref">
          <option value="monthly">按月付费（低试错成本）</option>
          <option value="annual">按年付费（折算月均更低）</option>
          <option value="onetime">一次性不限时流量包</option>
        </select>
      </label>

      <label class="wiz-field">
        <span>常用地区范围</span>
        <select v-model="regionFocus">
          <option value="主流亚太美">港/日/新/美主流地区</option>
          <option value="不限">不限地区</option>
        </select>
      </label>

      <div class="wiz-checks">
        <label><input v-model="needAI" type="checkbox" /> 需要 ChatGPT / Claude / Gemini</label>
        <label><input v-model="needStreaming" type="checkbox" /> 需要 Netflix / YouTube 4K</label>
      </div>
    </div>

    <div class="wiz-results-bar">
      共匹配 <strong>{{ candidates.length }}</strong> 个符合条件的已核验品牌方案（如显示“待核验”表示官网实时档位需登录后确认）：
    </div>

    <div v-if="candidates.length > 0" class="wiz-grid">
      <article v-for="c in candidates" :key="c.brand.slug" class="wiz-card" :class="{ featured: c.brand.isFeatured }">
        <div class="wiz-card-top">
          <BrandLogo :src="c.brand.logo" :alt="`${c.brand.cnName} Logo`" :brand-name="c.brand.cnName" size="md" />
          <div>
            <span class="wiz-order">{{ c.brand.isFeatured ? '全站唯一主推 · 01' : `展示顺位 0${c.brand.order}`.replace('01', '1') }}</span>
            <h3><a :href="`/brands/${c.brand.slug}`">{{ c.brand.cnName }}</a></h3>
          </div>
        </div>

        <div v-if="c.matchedPkg" class="wiz-pkg-box">
          <strong>匹配档位：{{ c.matchedPkg.name }}</strong>
          <span>
            流量：{{ c.matchedPkg.trafficLabel }} ｜ 倍率：{{ c.matchedPkg.multiplier }}
          </span>
          <span>
            价格：{{ c.matchedPkg.monthlyPrice ? `¥${c.matchedPkg.monthlyPrice}/月` : c.matchedPkg.annualPrice ? `¥${c.matchedPkg.annualPrice}/年` : `¥${c.matchedPkg.oneTimePrice} 一次性` }}
          </span>
        </div>

        <div class="wiz-reasons">
          <span v-for="r in c.reasons" :key="r">{{ r }}</span>
        </div>

        <div class="wiz-btns">
          <a :href="`/brands/${c.brand.slug}`" class="tizi-cta-btn tizi-cta-outline">查看档案</a>
          <a
            :href="c.brand.affiliateUrl"
            target="_blank"
            rel="sponsored nofollow noopener noreferrer"
            class="tizi-cta-btn"
            :class="c.brand.isFeatured ? 'tizi-cta-gold' : 'tizi-cta-primary'"
          >
            官网入口
          </a>
        </div>
      </article>
    </div>

    <div v-else class="wiz-empty">
      当前筛选条件下没有完全匹配的公开录入套餐，建议适当放宽月付预算或切换为“按月付费”再试。
    </div>
  </section>
</template>

<style scoped>
.wizard-shell {
  background: var(--lo-bg-card);
  border: 1px solid var(--lo-border);
  border-radius: var(--lo-radius-xl);
  padding: 24px;
  box-shadow: var(--lo-shadow-sm);
  margin: 20px 0;
}

.wiz-kicker {
  display: inline-block;
  font-size: 0.72rem;
  font-weight: 800;
  letter-spacing: 0.06em;
  color: var(--lo-primary);
  margin-bottom: 4px;
}

.wizard-header h2 {
  margin: 0 0 8px !important;
  border: none !important;
  padding: 0 !important;
}

.wizard-header p {
  margin: 0 0 18px;
  font-size: 0.9rem;
  color: var(--lo-text-sub);
}

.wizard-controls {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 14px;
  background: var(--lo-bg-glacier);
  border-radius: var(--lo-radius-md);
  padding: 16px;
  margin-bottom: 16px;
}

.wiz-field {
  display: flex;
  flex-direction: column;
  gap: 6px;
  font-size: 0.85rem;
  color: var(--lo-text-body);
}

.wiz-field select {
  padding: 8px 10px;
  border-radius: var(--lo-radius-sm);
  border: 1px solid var(--lo-border-strong);
  background: #FFFFFF;
}

.wiz-checks {
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 8px;
  font-size: 0.84rem;
}

.wiz-results-bar {
  font-size: 0.88rem;
  color: var(--lo-text-body);
  margin-bottom: 14px;
}

.wiz-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
}

.wiz-card {
  border: 1px solid var(--lo-border);
  border-radius: var(--lo-radius-lg);
  padding: 16px;
  background: #FFFFFF;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.wiz-card.featured {
  border-color: var(--lo-primary);
  background: linear-gradient(155deg, #FFFFFF 0%, var(--lo-primary-soft) 100%);
}

.wiz-card-top {
  display: flex;
  align-items: center;
  gap: 12px;
}

.wiz-order {
  font-size: 0.72rem;
  font-weight: 700;
  color: var(--lo-primary);
}

.wiz-card-top h3 {
  margin: 0 !important;
  font-size: 1.08rem !important;
}

.wiz-card-top h3 a {
  color: var(--lo-text-main);
  text-decoration: none;
}

.wiz-pkg-box {
  background: var(--lo-bg-glacier);
  border-radius: var(--lo-radius-sm);
  padding: 10px;
  display: flex;
  flex-direction: column;
  gap: 3px;
  font-size: 0.82rem;
}

.wiz-reasons {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.wiz-reasons span {
  font-size: 0.74rem;
  background: var(--lo-primary-soft);
  color: var(--lo-primary);
  padding: 3px 8px;
  border-radius: 999px;
}

.wiz-btns {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
  margin-top: auto;
}

.wiz-empty {
  padding: 24px;
  text-align: center;
  color: var(--lo-text-sub);
  border: 1px dashed var(--lo-border-strong);
  border-radius: var(--lo-radius-md);
}

@media (max-width: 820px) {
  .wizard-controls,
  .wiz-grid {
    grid-template-columns: 1fr;
  }
}
</style>
