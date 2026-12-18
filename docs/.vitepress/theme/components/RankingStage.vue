<script setup lang="ts">
import { computed, ref, onMounted } from 'vue';
import { BRANDS, type BrandRecord } from '../../../../src/data/brands';
import { getPackagesByBrand } from '../../../../src/data/packages';
import BrandLogo from './BrandLogo.vue';

interface Props {
  initialFilter?: 'all' | 'iplc' | 'iepl' | 'budget' | 'multiplier1x';
  showSearch?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  initialFilter: 'all',
  showSearch: true,
});

const activeTab = ref<'all' | 'iplc' | 'iepl' | 'budget' | 'multiplier1x'>(props.initialFilter);
const query = ref('');
const hoveredSlug = ref<string | null>(null);
const compareSlugs = ref<string[]>(['bianyuanjiedian', 'jilianyun']);
const revealed = ref<Record<string, boolean>>({});

const tabs = [
  { id: 'all', label: '全部 12 家（完整天梯）' },
  { id: 'iplc', label: 'IPLC 专线' },
  { id: 'iepl', label: 'IEPL 专线' },
  { id: 'budget', label: '¥20/月以内入门' },
  { id: 'multiplier1x', label: '明确 1x 倍率' },
] as const;

const filteredBrands = computed(() => {
  const q = query.value.trim().toLowerCase();
  return BRANDS.filter((b) => {
    if (activeTab.value === 'iplc' && b.lineCategory !== 'IPLC') return false;
    if (activeTab.value === 'iepl' && b.lineCategory !== 'IEPL') return false;
    if (activeTab.value === 'budget' && (b.monthlyPriceNum === null || b.monthlyPriceNum > 20)) return false;
    if (activeTab.value === 'multiplier1x' && !b.multiplierRule.startsWith('1x')) return false;

    if (!q) return true;
    const hay = `${b.cnName} ${b.enName} ${b.summary} ${b.lineArchitecture} ${b.tags.join(' ')} ${b.scenarios.join(' ')}`.toLowerCase();
    return hay.includes(q);
  });
});

const tier1Brand = computed(() => filteredBrands.value.find((b) => b.order === 1));
const ladderBrands = computed(() => filteredBrands.value.filter((b) => b.order >= 2));

const compareBrands = computed(() => BRANDS.filter((b) => compareSlugs.value.includes(b.slug)));

const toggleCompare = (slug: string) => {
  if (compareSlugs.value.includes(slug)) {
    compareSlugs.value = compareSlugs.value.filter((s) => s !== slug);
  } else if (compareSlugs.value.length < 4) {
    compareSlugs.value.push(slug);
  }
};

const padOrder = (n: number) => (n < 10 ? `0${n}` : `${n}`);

const brandPackagesPreview = (brand: BrandRecord) => {
  return getPackagesByBrand(brand.slug);
};

onMounted(() => {
  if (typeof window === 'undefined' || !('IntersectionObserver' in window)) {
    for (const b of BRANDS) revealed.value[b.slug] = true;
    return;
  }
  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          const slug = (entry.target as HTMLElement).dataset.slug;
          if (slug) revealed.value[slug] = true;
          io.unobserve(entry.target);
        }
      }
    },
    { threshold: 0.08 },
  );
  document.querySelectorAll('[data-ladder-node]').forEach((el) => io.observe(el));
});
</script>

<template>
  <section id="vertical-ladder" class="ladder-3d-root">
    <!-- Toolbar: Filter + Search -->
    <div class="ladder-toolbar">
      <div class="ladder-tabs" role="tablist" aria-label="天梯筛选">
        <button
          v-for="t in tabs"
          :key="t.id"
          type="button"
          class="ladder-tab-btn"
          :class="{ active: activeTab === t.id }"
          @click="activeTab = t.id"
        >
          {{ t.label }}
        </button>
      </div>

      <div v-if="showSearch" class="ladder-search-wrap">
        <input
          v-model="query"
          type="search"
          placeholder="天梯内实时检索品牌、专线或场景..."
          aria-label="筛选天梯品牌"
        />
      </div>
    </div>

    <!-- Transparent Ranking Rule Disclosure -->
    <div class="tizi-disclosure-bar">
      <strong>天梯排序与真实数据规则：</strong>第一梯队「边缘节点」为全站唯一重点主推品牌；02 至 12 按本站指定商业展示顺位排列，不构成客观跑分排名。所有价格、流量与优惠码均源自公开品牌资料库交叉核对（核验日期：<code>2026-12-18</code>），未实测数据明确标为“待核验”。
    </div>

    <!-- Instant Compare Tray -->
    <div v-if="compareBrands.length > 0" class="compare-tray">
      <div class="tray-left">
        <span class="tray-badge">对比栏（{{ compareBrands.length }}/4）</span>
        <div class="tray-chips">
          <span v-for="cb in compareBrands" :key="cb.slug" class="tray-chip">
            {{ padOrder(cb.order) }} {{ cb.cnName }}（{{ cb.lineCategory }} · {{ cb.monthlyPriceNum ? `¥${cb.monthlyPriceNum}起` : '待核验' }}）
            <button type="button" @click="toggleCompare(cb.slug)" aria-label="移除对比">×</button>
          </span>
        </div>
      </div>
      <a href="/comparison/" class="tizi-cta-btn tizi-cta-primary tray-go-btn">打开完整单价计算器 →</a>
    </div>

    <!-- TIER 1: 第一梯队 · 边缘节点详细主舞台 -->
    <div v-if="tier1Brand" class="ladder-tier-block">
      <div class="tier-header-badge is-featured">
        <span>第一梯队 · 全站唯一重点主推（详细档案）</span>
      </div>

      <article
        class="stage-tier1-card"
        :class="{ 'is-visible': revealed[tier1Brand.slug] !== false }"
        data-ladder-node
        :data-slug="tier1Brand.slug"
      >
        <div class="tier1-3d-num" aria-hidden="true">01</div>
        <div class="tier1-surface">
          <div class="tier1-top">
            <div class="tier1-brand-info">
              <BrandLogo :src="tier1Brand.logo" :alt="`${tier1Brand.cnName} 官方 Logo`" :brand-name="tier1Brand.cnName" size="xl" />
              <div>
                <div class="pill-row">
                  <span class="featured-pill">全站唯一重点主推</span>
                  <span class="status-tag">{{ tier1Brand.dataStatus }}</span>
                  <span class="status-tag">核验：{{ tier1Brand.verifiedDate }}</span>
                </div>
                <h3 class="tier1-title">
                  <a :href="`/brands/${tier1Brand.slug}`">{{ tier1Brand.cnName }}</a>
                  <span class="en-tag">{{ tier1Brand.enName }}</span>
                </h3>
                <p class="tier1-pos">{{ tier1Brand.positioning }}</p>
              </div>
            </div>

            <div class="tier1-actions">
              <button
                type="button"
                class="compare-toggle-btn"
                :class="{ active: compareSlugs.includes(tier1Brand.slug) }"
                @click="toggleCompare(tier1Brand.slug)"
              >
                {{ compareSlugs.includes(tier1Brand.slug) ? '✓ 已选对比' : '+ 加入对比' }}
              </button>
              <a :href="`/brands/${tier1Brand.slug}`" class="tizi-cta-btn tizi-cta-outline">万字深度档案</a>
              <a
                :href="tier1Brand.affiliateUrl"
                target="_blank"
                rel="sponsored nofollow noopener noreferrer"
                class="tizi-cta-btn tizi-cta-gold"
              >
                官方注册入口
              </a>
            </div>
          </div>

          <p class="tier1-summary">{{ tier1Brand.summary }}</p>

          <!-- Detailed 6-dim parameter matrix for EdgeNova -->
          <div class="tier1-detail-matrix">
            <div class="detail-cell">
              <span>线路架构</span>
              <strong>{{ tier1Brand.lineArchitecture }}</strong>
            </div>
            <div class="detail-cell">
              <span>流量倍率与重置</span>
              <strong>{{ tier1Brand.multiplierRule }} · {{ tier1Brand.resetCycle }}</strong>
            </div>
            <div class="detail-cell">
              <span>节点覆盖参考</span>
              <strong>{{ tier1Brand.nodeRegions }}</strong>
            </div>
            <div class="detail-cell">
              <span>优惠码线索</span>
              <strong><code>{{ tier1Brand.promoCode }}</code>（{{ tier1Brand.promoNote }}）</strong>
            </div>
            <div class="detail-cell">
              <span>AI 工具适配</span>
              <strong>{{ tier1Brand.aiSuitability }}</strong>
            </div>
            <div class="detail-cell">
              <span>流媒体与客户端</span>
              <strong>{{ tier1Brand.clients.slice(0, 5).join(' / ') }} 等全平台支持</strong>
            </div>
          </div>

          <!-- 3 Package Cards -->
          <div class="tier1-pkgs-grid">
            <div v-for="pkg in brandPackagesPreview(tier1Brand)" :key="pkg.id" class="pkg-mini-card">
              <span class="pkg-name">{{ pkg.name }}</span>
              <strong class="pkg-price">
                {{ pkg.monthlyPrice ? `¥${pkg.monthlyPrice}/月` : pkg.annualPrice ? `¥${pkg.annualPrice}/年` : `¥${pkg.oneTimePrice} 一次性` }}
              </strong>
              <span class="pkg-traffic">{{ pkg.trafficLabel }} · {{ pkg.multiplier }}</span>
              <span class="pkg-note">{{ pkg.note }}</span>
            </div>
          </div>

          <!-- Highlights -->
          <div class="tier1-highlights">
            <strong>核心特点：</strong>
            <ul>
              <li v-for="h in tier1Brand.highlights" :key="h">{{ h }}</li>
            </ul>
          </div>
        </div>
        <div class="tier1-pedestal"></div>
      </article>
    </div>

    <!-- CONTINUOUS LADDER: 02 - 12 完整纵向排行榜 -->
    <div v-if="ladderBrands.length > 0" class="ladder-tier-block">
      <div class="tier-header-badge">
        <span>完整收录品牌天梯（02—12 · 指定展示顺位）</span>
      </div>

      <div class="vertical-spine-ladder">
        <div class="spine-axis" aria-hidden="true"></div>

        <article
          v-for="b in ladderBrands"
          :key="b.slug"
          class="spine-rung-item"
          :class="{ 'is-visible': revealed[b.slug] !== false }"
          data-ladder-node
          :data-slug="b.slug"
          @mouseenter="hoveredSlug = b.slug"
          @mouseleave="hoveredSlug = null"
        >
          <div class="rung-node-marker">
            <span>{{ padOrder(b.order) }}</span>
          </div>

          <div class="rung-card-3d">
            <div class="rung-top">
              <div class="rung-ident">
                <BrandLogo :src="b.logo" :alt="`${b.cnName} Logo`" :brand-name="b.cnName" size="md" />
                <div>
                  <div class="rung-title-row">
                    <h4><a :href="`/brands/${b.slug}`">{{ b.cnName }}</a></h4>
                    <span class="en-sub">{{ b.enName }}</span>
                    <span class="line-pill">{{ b.lineCategory }}</span>
                  </div>
                  <p class="rung-pos">{{ b.positioning }}</p>
                </div>
              </div>

              <div class="rung-price-pill">
                <span>参考起步</span>
                <strong>{{ b.monthlyPriceNum ? `¥${b.monthlyPriceNum}/月起` : '待核验' }}</strong>
              </div>
            </div>

            <p class="rung-summary">{{ b.summary }}</p>

            <div class="rung-specs-strip">
              <div><span>流量配额</span><strong>{{ b.trafficSummary }}</strong></div>
              <div><span>倍率规则</span><strong>{{ b.multiplierRule }}</strong></div>
              <div><span>线路架构</span><strong>{{ b.lineArchitecture }}</strong></div>
              <div><span>优惠线索</span><strong>{{ b.promoCode ? `${b.promoCode}` : '暂无' }}</strong></div>
            </div>

            <!-- Hover reveal package & highlight strip -->
            <div class="hover-pkg-drawer" :class="{ open: hoveredSlug === b.slug }">
              <div class="drawer-label">套餐明细与核验状态（点击“品牌档案”查看完整评测）</div>
              <div class="drawer-list">
                <span v-for="p in brandPackagesPreview(b).slice(0, 3)" :key="p.id">
                  • {{ p.name }}：{{ p.trafficLabel }}（月付 {{ p.monthlyPrice ? `¥${p.monthlyPrice}` : '待核验' }} / 年付 {{ p.annualPrice ? `¥${p.annualPrice}` : '待核验' }}）
                </span>
                <span>• 核验状态：{{ b.dataStatus }}（{{ b.verifiedDate }}）｜ 节点参考：{{ b.nodeRegions }}</span>
              </div>
            </div>

            <div class="rung-footer">
              <div class="rung-tags">
                <span v-for="tag in b.tags.slice(0, 4)" :key="tag">{{ tag }}</span>
              </div>
              <div class="rung-btns">
                <button
                  type="button"
                  class="compare-toggle-btn"
                  :class="{ active: compareSlugs.includes(b.slug) }"
                  @click="toggleCompare(b.slug)"
                >
                  {{ compareSlugs.includes(b.slug) ? '✓ 已选' : '+ 对比' }}
                </button>
                <a :href="`/brands/${b.slug}`" class="tizi-cta-btn tizi-cta-outline">品牌档案</a>
                <a
                  :href="b.affiliateUrl"
                  target="_blank"
                  rel="sponsored nofollow noopener noreferrer"
                  class="tizi-cta-btn tizi-cta-primary"
                >
                  官网注册
                </a>
              </div>
            </div>
          </div>
        </article>
      </div>
    </div>

    <div v-if="filteredBrands.length === 0" class="empty-ladder-box">
      没有找到匹配当前筛选条件的品牌，请切换分类或清空搜索词。
    </div>
  </section>
</template>

<style scoped>
.ladder-3d-root {
  margin: 24px 0;
}

.ladder-toolbar {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  margin-bottom: 14px;
}

.ladder-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.ladder-tab-btn {
  padding: 8px 14px;
  border-radius: var(--lo-radius-sm);
  border: 1px solid var(--lo-border-strong);
  background: var(--lo-bg-card);
  color: var(--lo-text-body);
  font-size: 0.85rem;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.2s ease;
}

.ladder-tab-btn.active {
  background: var(--lo-primary);
  border-color: var(--lo-primary);
  color: #FFFFFF;
  box-shadow: 0 6px 16px rgba(15, 118, 110, 0.24);
}

.ladder-search-wrap input {
  width: 280px;
  max-width: 100%;
  padding: 9px 14px;
  border-radius: var(--lo-radius-sm);
  border: 1px solid var(--lo-border-strong);
  background: var(--lo-bg-card);
  color: var(--lo-text-main);
  font-size: 0.88rem;
}

.compare-tray {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  background: var(--lo-bg-card);
  border: 1px solid rgba(15, 118, 110, 0.35);
  border-radius: var(--lo-radius-md);
  padding: 12px 16px;
  margin-bottom: 24px;
  box-shadow: var(--lo-shadow-sm);
}

.tray-left {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
}

.tray-badge {
  font-size: 0.78rem;
  font-weight: 800;
  color: var(--lo-primary);
  background: var(--lo-primary-soft);
  padding: 4px 10px;
  border-radius: 999px;
}

.tray-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.tray-chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 0.78rem;
  background: var(--lo-bg-glacier);
  border: 1px solid var(--lo-border);
  border-radius: 999px;
  padding: 4px 10px;
  color: var(--lo-text-main);
}

.tray-chip button {
  border: none;
  background: transparent;
  cursor: pointer;
  color: var(--lo-text-sub);
  font-weight: 800;
}

.tray-go-btn {
  padding: 8px 16px;
  font-size: 0.84rem;
}

.ladder-tier-block {
  margin-bottom: 38px;
}

.tier-header-badge {
  display: inline-flex;
  align-items: center;
  padding: 6px 16px;
  border-radius: 999px;
  background: var(--lo-bg-glacier);
  border: 1px solid var(--lo-border-strong);
  color: var(--lo-primary);
  font-size: 0.82rem;
  font-weight: 800;
  margin-bottom: 16px;
}

.tier-header-badge.is-featured {
  background: var(--lo-primary-soft);
  border-color: rgba(15, 118, 110, 0.35);
  color: var(--lo-primary);
}

/* Tier 1 Floating Main Stage */
.stage-tier1-card {
  position: relative;
  transform-style: preserve-3d;
}

.tier1-3d-num {
  font-size: 4.4rem;
  font-weight: 900;
  line-height: 0.9;
  background: var(--lo-grad-num);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  filter: drop-shadow(0 8px 16px rgba(15, 118, 110, 0.2));
  margin-bottom: -14px;
  padding-left: 16px;
  user-select: none;
}

.tier1-surface {
  background: linear-gradient(155deg, #FFFFFF 0%, rgba(15, 118, 110, 0.04) 100%);
  border: 1.5px solid rgba(15, 118, 110, 0.38);
  border-radius: 22px 22px 10px 10px;
  padding: 26px;
  box-shadow: var(--lo-shadow-lg);
}

.tier1-pedestal {
  height: 18px;
  margin: 0 16px;
  background: linear-gradient(180deg, rgba(15, 118, 110, 0.2) 0%, rgba(217, 119, 6, 0.22) 100%);
  border-radius: 0 0 14px 14px;
  transform: perspective(700px) rotateX(-14deg);
  transform-origin: top center;
  box-shadow: 0 16px 32px rgba(15, 118, 110, 0.14);
}

.tier1-top {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: flex-start;
  gap: 16px;
  margin-bottom: 14px;
}

.tier1-brand-info {
  display: flex;
  align-items: center;
  gap: 16px;
}

.pill-row {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 6px;
}

.featured-pill {
  font-size: 0.74rem;
  font-weight: 800;
  color: var(--lo-primary);
  background: var(--lo-primary-soft);
  border: 1px solid rgba(15, 118, 110, 0.3);
  padding: 3px 10px;
  border-radius: 999px;
}

.status-tag {
  font-size: 0.74rem;
  color: var(--lo-text-sub);
  background: var(--lo-bg-glacier);
  border: 1px solid var(--lo-border);
  padding: 3px 10px;
  border-radius: 999px;
}

.tier1-title {
  margin: 0;
  font-size: 1.55rem;
  font-weight: 900;
}

.tier1-title a {
  color: var(--lo-text-main);
  text-decoration: none;
}

.en-tag {
  font-size: 0.92rem;
  color: var(--lo-text-sub);
  font-weight: 600;
  margin-left: 8px;
}

.tier1-pos {
  margin: 4px 0 0;
  font-size: 0.94rem;
  color: var(--lo-primary);
  font-weight: 700;
}

.tier1-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.tier1-summary {
  margin: 0 0 16px;
  font-size: 0.96rem;
  line-height: 1.7;
  color: var(--lo-text-body);
}

.tier1-detail-matrix {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 10px;
  margin-bottom: 16px;
}

.detail-cell {
  background: var(--lo-bg-card);
  border: 1px solid var(--lo-border);
  border-radius: var(--lo-radius-md);
  padding: 10px 12px;
}

.detail-cell span {
  display: block;
  font-size: 0.72rem;
  color: var(--lo-text-sub);
  margin-bottom: 3px;
}

.detail-cell strong {
  font-size: 0.83rem;
  line-height: 1.45;
  color: var(--lo-text-main);
}

.tier1-pkgs-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
  margin-bottom: 16px;
}

.pkg-mini-card {
  background: var(--lo-bg-card);
  border: 1px solid var(--lo-border);
  border-radius: var(--lo-radius-md);
  padding: 12px 14px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.pkg-name {
  font-size: 0.8rem;
  color: var(--lo-text-sub);
}

.pkg-price {
  font-size: 1.05rem;
  color: var(--lo-text-main);
  font-weight: 800;
}

.pkg-traffic {
  font-size: 0.78rem;
  color: var(--lo-primary);
  font-weight: 700;
}

.pkg-note {
  font-size: 0.74rem;
  color: var(--lo-text-sub);
  line-height: 1.45;
}

.tier1-highlights {
  background: var(--lo-bg-glacier);
  border-radius: var(--lo-radius-md);
  padding: 12px 16px;
  font-size: 0.86rem;
  color: var(--lo-text-body);
}

.tier1-highlights ul {
  margin: 6px 0 0;
  padding-left: 18px;
  line-height: 1.65;
}

/* Continuous Vertical Spine Ladder (02-12) */
.vertical-spine-ladder {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 18px;
  padding: 8px 0 8px 44px;
}

.spine-axis {
  position: absolute;
  left: 19px;
  top: 0;
  bottom: 0;
  width: 4px;
  border-radius: 999px;
  background: linear-gradient(180deg, var(--lo-primary) 0%, var(--lo-ice) 60%, var(--lo-border-strong) 100%);
}

.spine-rung-item {
  position: relative;
}

.rung-node-marker {
  position: absolute;
  left: -44px;
  top: 22px;
  width: 40px;
  height: 40px;
  border-radius: 12px;
  background: #FFFFFF;
  border: 2px solid var(--lo-primary);
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 900;
  font-size: 0.94rem;
  color: var(--lo-primary);
  box-shadow: 0 6px 16px rgba(15, 118, 110, 0.16);
  z-index: 2;
}

.rung-card-3d {
  background: var(--lo-bg-card);
  border: 1px solid var(--lo-border);
  border-radius: var(--lo-radius-lg);
  padding: 18px 20px;
  box-shadow: var(--lo-shadow-sm);
  transition: transform 0.22s ease, border-color 0.22s ease, box-shadow 0.22s ease;
}

.rung-card-3d:hover {
  transform: perspective(1000px) translateZ(8px) translateX(4px);
  border-color: var(--lo-primary);
  box-shadow: var(--lo-shadow-md);
}

.rung-top {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  margin-bottom: 10px;
}

.rung-ident {
  display: flex;
  align-items: center;
  gap: 12px;
}

.rung-title-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.rung-title-row h4 {
  margin: 0;
  font-size: 1.15rem;
  font-weight: 800;
}

.rung-title-row h4 a {
  color: var(--lo-text-main);
  text-decoration: none;
}

.en-sub {
  font-size: 0.84rem;
  color: var(--lo-text-sub);
}

.line-pill {
  font-size: 0.74rem;
  font-weight: 700;
  color: var(--lo-primary);
  background: var(--lo-primary-soft);
  padding: 2px 9px;
  border-radius: 999px;
}

.rung-pos {
  margin: 3px 0 0;
  font-size: 0.84rem;
  color: var(--lo-text-sub);
}

.rung-price-pill {
  background: var(--lo-bg-glacier);
  border: 1px solid var(--lo-border);
  border-radius: 10px;
  padding: 6px 12px;
  text-align: right;
}

.rung-price-pill span {
  display: block;
  font-size: 0.7rem;
  color: var(--lo-text-sub);
}

.rung-price-pill strong {
  font-size: 0.94rem;
  color: var(--lo-text-main);
  font-weight: 800;
}

.rung-summary {
  margin: 0 0 10px;
  font-size: 0.9rem;
  line-height: 1.62;
  color: var(--lo-text-body);
}

.rung-specs-strip {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 8px;
  background: var(--lo-bg-glacier);
  border-radius: var(--lo-radius-sm);
  padding: 10px 12px;
  margin-bottom: 10px;
}

.rung-specs-strip span {
  display: block;
  font-size: 0.7rem;
  color: var(--lo-text-sub);
}

.rung-specs-strip strong {
  font-size: 0.8rem;
  color: var(--lo-text-main);
}

.hover-pkg-drawer {
  background: var(--lo-bg-pearl);
  border: 1px dashed var(--lo-border-strong);
  border-radius: 10px;
  padding: 10px 12px;
  margin-bottom: 12px;
  transition: border-color 0.2s ease, background-color 0.2s ease;
}

.hover-pkg-drawer.open {
  background: var(--lo-primary-soft);
  border-color: var(--lo-primary);
}

.drawer-label {
  font-size: 0.74rem;
  font-weight: 700;
  color: var(--lo-primary);
  margin-bottom: 4px;
}

.drawer-list {
  display: flex;
  flex-direction: column;
  gap: 3px;
  font-size: 0.8rem;
  color: var(--lo-text-body);
}

.rung-footer {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
}

.rung-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.rung-tags span {
  font-size: 0.74rem;
  color: var(--lo-text-sub);
  background: var(--lo-bg-glacier);
  border: 1px solid var(--lo-border);
  padding: 3px 9px;
  border-radius: 999px;
}

.rung-btns {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.compare-toggle-btn {
  padding: 8px 12px;
  border-radius: var(--lo-radius-sm);
  border: 1px solid var(--lo-border-strong);
  background: var(--lo-bg-pearl);
  color: var(--lo-text-body);
  font-size: 0.82rem;
  font-weight: 700;
  cursor: pointer;
}

.compare-toggle-btn.active {
  background: var(--lo-primary-soft);
  border-color: var(--lo-primary);
  color: var(--lo-primary);
}

.empty-ladder-box {
  background: var(--lo-bg-card);
  border: 1px dashed var(--lo-border-strong);
  border-radius: 14px;
  padding: 32px;
  text-align: center;
  color: var(--lo-text-sub);
}

@media (max-width: 900px) {
  .tier1-detail-matrix,
  .tier1-pkgs-grid {
    grid-template-columns: 1fr;
  }
  .rung-specs-strip {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 768px) {
  .vertical-spine-ladder {
    padding-left: 0;
  }
  .spine-axis,
  .rung-node-marker {
    display: none;
  }
  .rung-specs-strip {
    grid-template-columns: 1fr;
  }
  .ladder-search-wrap,
  .ladder-search-wrap input {
    width: 100%;
  }
}
</style>
