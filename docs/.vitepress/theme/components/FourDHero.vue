<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue';
import { BRANDS } from '../../../../src/data/brands';
import BrandLogo from './BrandLogo.vue';

const heroQuery = ref('');
const mouseX = ref(0);
const mouseY = ref(0);
const scrollOffset = ref(0);
const isMobile = ref(false);
const prefersReduced = ref(false);

const topThree = BRANDS.slice(0, 3); // 01 边缘节点, 02 极连云, 03 光年梯

const updateMedia = () => {
  if (typeof window === 'undefined') return;
  isMobile.value = window.innerWidth <= 960;
  prefersReduced.value = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
};

const handleMouseMove = (e: MouseEvent) => {
  if (isMobile.value || prefersReduced.value) return;
  const el = e.currentTarget as HTMLElement;
  const rect = el.getBoundingClientRect();
  mouseX.value = (e.clientX - rect.left) / rect.width - 0.5;
  mouseY.value = (e.clientY - rect.top) / rect.height - 0.5;
};

const handleScroll = () => {
  if (typeof window === 'undefined' || isMobile.value || prefersReduced.value) return;
  scrollOffset.value = Math.min(28, window.scrollY * 0.08);
};

const resetMouse = () => {
  mouseX.value = 0;
  mouseY.value = 0;
};

const submitHeroSearch = () => {
  const q = heroQuery.value.trim();
  if (typeof window === 'undefined') return;
  window.location.href = q ? `/search?q=${encodeURIComponent(q)}` : '/search';
};

onMounted(() => {
  updateMedia();
  window.addEventListener('resize', updateMedia, { passive: true });
  window.addEventListener('scroll', handleScroll, { passive: true });
});

onUnmounted(() => {
  if (typeof window !== 'undefined') {
    window.removeEventListener('resize', updateMedia);
    window.removeEventListener('scroll', handleScroll);
  }
});
</script>

<template>
  <section
    class="light-orbit-hero"
    @mousemove="handleMouseMove"
    @mouseleave="resetMouse"
  >
    <!-- Animated depth grid & soft light beams -->
    <div
      class="lo-grid-floor"
      :style="!isMobile && !prefersReduced ? { transform: `perspective(900px) rotateX(64deg) translate3d(${mouseX * -12}px, ${mouseY * -10 + scrollOffset * 0.4}px, 0)` } : {}"
      aria-hidden="true"
    ></div>
    <div class="lo-beam lo-beam-violet" aria-hidden="true"></div>
    <div class="lo-beam lo-beam-ice" aria-hidden="true"></div>

    <!-- Slowly rotating orbital tracks + drifting particles -->
    <div class="lo-orbit-system" aria-hidden="true">
      <div class="orbit-ring ring-outer"></div>
      <div class="orbit-ring ring-inner"></div>
      <span class="lo-particle p1"></span>
      <span class="lo-particle p2"></span>
      <span class="lo-particle p3"></span>
      <span class="lo-particle p4"></span>
      <span class="lo-particle p5"></span>
    </div>

    <div class="lo-hero-grid">
      <!-- Left: H1, Subtitle, Search Bar, CTAs (Always in static HTML for SEO) -->
      <div class="lo-hero-left">
        <div class="lo-eyebrow">
          <span class="lo-pulse"></span>
          <span>LIGHT ORBIT · 梯子TOP榜（tizitoprangk.blog）</span>
        </div>

        <h1 class="lo-h1">2026—2027 梯子推荐榜</h1>

        <p class="lo-sub">
          从价格、流量、线路到使用体验，系统整理主流梯子服务，帮助你找到适合自己的网络方案。
        </p>

        <form class="lo-search-bar" @submit.prevent="submitHeroSearch">
          <input
            v-model="heroQuery"
            type="search"
            placeholder="搜索品牌（边缘节点）、专线（IPLC/IEPL）或协议..."
            aria-label="首屏搜索梯子品牌或知识"
          />
          <button type="submit" class="tizi-cta-btn tizi-cta-primary">搜索</button>
        </form>

        <div class="lo-cta-row">
          <a href="#vertical-ladder" class="tizi-cta-btn tizi-cta-primary">查看 3D 立体天梯</a>
          <a href="/brands/bianyuanjiedian" class="tizi-cta-btn tizi-cta-gold">了解边缘节点</a>
          <a href="/comparison/" class="tizi-cta-btn tizi-cta-outline">单价计算器</a>
        </div>

        <p class="lo-rule-note">
          规则声明：「边缘节点」为全站唯一重点主推品牌；02–12 按指定商业展示顺位排列，不构成客观跑分排名。核验日期：2026-12-18。
        </p>
      </div>

      <!-- Right: Animated 3D Stepped Podium Stage -->
      <div
        class="lo-stage-viewport"
        :style="!isMobile && !prefersReduced ? { transform: `perspective(1350px) translateY(${-scrollOffset * 0.35}px) rotateX(${(-mouseY * 6).toFixed(2)}deg) rotateY(${(mouseX * 7).toFixed(2)}deg)` } : {}"
      >
        <div class="lo-staircase">
          <!-- 02 极连云 -->
          <a :href="`/brands/${topThree[1].slug}`" class="lo-step lo-step-02">
            <div class="lo-num" aria-hidden="true">02</div>
            <div class="lo-glass-card">
              <div class="lo-card-head">
                <BrandLogo :src="topThree[1].logo" :alt="`${topThree[1].cnName} Logo`" :brand-name="topThree[1].cnName" size="sm" />
                <div>
                  <span class="lo-tier-tag">第二梯队</span>
                  <strong>{{ topThree[1].cnName }}</strong>
                </div>
              </div>
              <div class="lo-card-meta">
                <span>{{ topThree[1].lineCategory }} · 1x 倍率</span>
                <span>¥18/月起 · 100GB–1TB</span>
              </div>
            </div>
            <div class="lo-pedestal"></div>
          </a>

          <!-- 01 边缘节点 (Highest Floating Main Platform) -->
          <div class="lo-step lo-step-01">
            <div class="lo-num lo-num-01" aria-hidden="true">01</div>
            <div class="lo-glass-card lo-card-champion">
              <div class="lo-champ-badges">
                <span class="badge-violet">唯一重点主推</span>
                <span class="badge-ice">全线 IPLC · 1x</span>
              </div>
              <div class="lo-card-head">
                <BrandLogo :src="topThree[0].logo" :alt="`${topThree[0].cnName} Logo`" :brand-name="topThree[0].cnName" size="lg" />
                <div>
                  <strong class="champ-title">{{ topThree[0].cnName }}</strong>
                  <span class="champ-sub">{{ topThree[0].enName }} · {{ topThree[0].positioning }}</span>
                </div>
              </div>
              <div class="lo-champ-metrics">
                <div><span>月付参考</span><strong>¥22起</strong></div>
                <div><span>限时年付</span><strong>¥89起</strong></div>
                <div><span>不限时包</span><strong>¥168/200GB</strong></div>
              </div>
              <div class="lo-champ-btns">
                <a href="/brands/bianyuanjiedian" class="tizi-cta-btn tizi-cta-outline">品牌档案</a>
                <a
                  :href="topThree[0].affiliateUrl"
                  target="_blank"
                  rel="sponsored nofollow noopener noreferrer"
                  class="tizi-cta-btn tizi-cta-gold"
                >
                  官方注册
                </a>
              </div>
            </div>
            <div class="lo-pedestal lo-pedestal-champ"></div>
          </div>

          <!-- 03 光年梯 -->
          <a :href="`/brands/${topThree[2].slug}`" class="lo-step lo-step-03">
            <div class="lo-num" aria-hidden="true">03</div>
            <div class="lo-glass-card">
              <div class="lo-card-head">
                <BrandLogo :src="topThree[2].logo" :alt="`${topThree[2].cnName} Logo`" :brand-name="topThree[2].cnName" size="sm" />
                <div>
                  <span class="lo-tier-tag">第二梯队</span>
                  <strong>{{ topThree[2].cnName }}</strong>
                </div>
              </div>
              <div class="lo-card-meta">
                <span>{{ topThree[2].lineCategory }} · 1x 倍率</span>
                <span>¥18/月起 · 110GB–900GB</span>
              </div>
            </div>
            <div class="lo-pedestal"></div>
          </a>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.light-orbit-hero {
  position: relative;
  overflow: hidden;
  border-radius: var(--lo-radius-xl);
  padding: 36px 28px 44px;
  margin-bottom: 28px;
  background:
    radial-gradient(900px 520px at 80% 15%, rgba(15, 118, 110, 0.08) 0%, transparent 62%),
    radial-gradient(700px 420px at 20% 85%, rgba(217, 119, 6, 0.09) 0%, transparent 60%),
    linear-gradient(160deg, #FFFFFF 0%, #F7F7F5 55%, #EFEFEA 100%);
  border: 1px solid var(--lo-border);
  box-shadow: var(--lo-shadow-md);
}

.lo-grid-floor {
  position: absolute;
  left: -10%;
  right: -10%;
  bottom: -140px;
  height: 380px;
  background-image:
    linear-gradient(to right, rgba(15, 118, 110, 0.08) 1px, transparent 1px),
    linear-gradient(to bottom, rgba(217, 119, 6, 0.08) 1px, transparent 1px);
  background-size: 48px 48px;
  mask-image: radial-gradient(ellipse at center, rgba(0, 0, 0, 0.55) 10%, transparent 70%);
  pointer-events: none;
  transition: transform 0.18s ease-out;
}

.lo-beam {
  position: absolute;
  top: -100px;
  width: 220px;
  height: 520px;
  filter: blur(36px);
  pointer-events: none;
  opacity: 0.55;
}

.lo-beam-violet {
  right: 22%;
  background: linear-gradient(180deg, rgba(15, 118, 110, 0.18) 0%, transparent 85%);
  transform: rotate(-12deg);
}

.lo-beam-ice {
  right: 6%;
  background: linear-gradient(180deg, rgba(217, 119, 6, 0.18) 0%, transparent 85%);
  transform: rotate(10deg);
}

/* Continuous Orbit System */
.lo-orbit-system {
  position: absolute;
  right: -40px;
  top: 50%;
  width: 520px;
  height: 520px;
  transform: translateY(-50%);
  pointer-events: none;
}

.orbit-ring {
  position: absolute;
  inset: 0;
  border-radius: 50%;
  border: 1.5px dashed rgba(15, 118, 110, 0.22);
  animation: orbitSpin 36s linear infinite;
}

.ring-inner {
  inset: 64px;
  border-style: solid;
  border-color: rgba(217, 119, 6, 0.22);
  animation-duration: 24s;
  animation-direction: reverse;
}

.lo-particle {
  position: absolute;
  border-radius: 50%;
  background: var(--lo-primary-bright);
  opacity: 0.5;
  animation: particleDrift 7s ease-in-out infinite;
}

.p1 { width: 7px; height: 7px; top: 18%; left: 22%; background: var(--lo-ice); }
.p2 { width: 9px; height: 9px; top: 72%; left: 14%; animation-delay: 1.4s; }
.p3 { width: 6px; height: 6px; top: 24%; right: 16%; animation-delay: 2.2s; }
.p4 { width: 8px; height: 8px; bottom: 18%; right: 24%; background: var(--lo-cyan); animation-delay: 3.1s; }
.p5 { width: 5px; height: 5px; top: 48%; left: 6%; animation-delay: 0.8s; }

@keyframes orbitSpin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

@keyframes particleDrift {
  0%, 100% { transform: translate3d(0, 0, 0); opacity: 0.35; }
  50% { transform: translate3d(10px, -16px, 0); opacity: 0.8; }
}

@keyframes stageFloat {
  0%, 100% { transform: translate3d(0, 0, 0); }
  50% { transform: translate3d(0, -7px, 0); }
}

@keyframes numBreathe {
  0%, 100% { filter: drop-shadow(0 6px 14px rgba(109, 40, 217, 0.24)); }
  50% { filter: drop-shadow(0 10px 24px rgba(56, 189, 248, 0.42)); }
}

.lo-hero-grid {
  position: relative;
  z-index: 2;
  display: grid;
  grid-template-columns: 0.95fr 1.15fr;
  gap: 28px;
  align-items: center;
}

.lo-eyebrow {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 5px 12px;
  border-radius: 999px;
  background: var(--lo-bg-card);
  border: 1px solid var(--lo-border);
  font-size: 0.78rem;
  font-weight: 700;
  color: var(--lo-primary);
  margin-bottom: 14px;
}

.lo-pulse {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--lo-primary);
  box-shadow: 0 0 0 4px var(--lo-primary-soft);
}

.lo-h1 {
  margin: 0 0 12px;
  font-size: clamp(1.85rem, 3.2vw, 2.65rem);
  font-weight: 900;
  line-height: 1.18;
  letter-spacing: -0.025em;
  color: var(--lo-text-main);
}

.lo-sub {
  margin: 0 0 18px;
  font-size: 0.98rem;
  line-height: 1.72;
  color: var(--lo-text-body);
}

.lo-search-bar {
  display: flex;
  gap: 8px;
  background: var(--lo-bg-card);
  border: 1px solid var(--lo-border-strong);
  border-radius: var(--lo-radius-md);
  padding: 5px;
  margin-bottom: 14px;
  box-shadow: var(--lo-shadow-sm);
}

.lo-search-bar input {
  flex: 1 1 auto;
  min-width: 0;
  border: none;
  background: transparent;
  padding: 7px 10px;
  font-size: 0.9rem;
  color: var(--lo-text-main);
}

.lo-search-bar input:focus {
  outline: none;
}

.lo-cta-row {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 14px;
}

.lo-rule-note {
  margin: 0;
  font-size: 0.78rem;
  line-height: 1.55;
  color: var(--lo-text-sub);
}

/* 3D Staircase */
.lo-stage-viewport {
  transform-style: preserve-3d;
  transition: transform 0.18s ease-out;
}

.lo-staircase {
  display: grid;
  grid-template-columns: 0.9fr 1.25fr 0.9fr;
  align-items: end;
  gap: 12px;
  padding-top: 18px;
}

.lo-step {
  position: relative;
  display: flex;
  flex-direction: column;
  text-decoration: none !important;
  animation: stageFloat 5.5s ease-in-out infinite;
}

.lo-step-01 {
  margin-bottom: 52px;
  z-index: 3;
}

.lo-step-02 {
  margin-bottom: 24px;
  animation-delay: 0.9s;
}

.lo-step-03 {
  margin-bottom: 4px;
  animation-delay: 1.8s;
}

.lo-num {
  font-size: 2.75rem;
  font-weight: 900;
  line-height: 0.9;
  padding-left: 10px;
  margin-bottom: -8px;
  background: var(--lo-grad-num);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  user-select: none;
}

.lo-num-01 {
  font-size: 3.6rem;
  animation: numBreathe 3.4s ease-in-out infinite;
}

.lo-glass-card {
  background: rgba(255, 255, 255, 0.92);
  border: 1px solid var(--lo-border);
  border-radius: 14px 14px 6px 6px;
  padding: 12px;
  box-shadow: var(--lo-shadow-md);
  backdrop-filter: blur(12px);
}

.lo-card-champion {
  background: linear-gradient(155deg, #FFFFFF 0%, rgba(109, 40, 217, 0.05) 100%);
  border: 1.5px solid rgba(109, 40, 217, 0.38);
  padding: 16px;
  box-shadow: var(--lo-shadow-lg);
}

.lo-pedestal {
  height: 16px;
  margin: 0 8px;
  background: linear-gradient(180deg, #E2E8F0 0%, #CBD5E1 100%);
  border-radius: 0 0 10px 10px;
  transform: perspective(500px) rotateX(-16deg);
  transform-origin: top center;
}

.lo-pedestal-champ {
  height: 22px;
  background: linear-gradient(180deg, rgba(124, 58, 237, 0.25) 0%, rgba(56, 189, 248, 0.3) 100%);
}

.lo-champ-badges {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 6px;
  margin-bottom: 10px;
}

.badge-violet {
  font-size: 0.7rem;
  font-weight: 800;
  color: var(--lo-primary);
  background: var(--lo-primary-soft);
  padding: 3px 8px;
  border-radius: 999px;
}

.badge-ice {
  font-size: 0.7rem;
  font-weight: 700;
  color: var(--lo-cyan);
  background: var(--lo-ice-soft);
  padding: 3px 8px;
  border-radius: 999px;
}

.lo-card-head {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 8px;
}

.lo-tier-tag {
  display: block;
  font-size: 0.66rem;
  color: var(--lo-text-sub);
}

.lo-card-head strong {
  font-size: 0.94rem;
  color: var(--lo-text-main);
}

.champ-title {
  display: block;
  font-size: 1.15rem !important;
  font-weight: 900;
}

.champ-sub {
  display: block;
  font-size: 0.72rem;
  color: var(--lo-text-sub);
}

.lo-card-meta {
  display: flex;
  flex-direction: column;
  gap: 2px;
  font-size: 0.72rem;
  color: var(--lo-text-sub);
}

.lo-champ-metrics {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 6px;
  background: var(--lo-bg-glacier);
  border-radius: 10px;
  padding: 8px;
  margin-bottom: 10px;
}

.lo-champ-metrics span {
  display: block;
  font-size: 0.64rem;
  color: var(--lo-text-sub);
}

.lo-champ-metrics strong {
  font-size: 0.76rem;
  color: var(--lo-text-main);
}

.lo-champ-btns {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
}

.lo-champ-btns .tizi-cta-btn {
  padding: 8px;
  font-size: 0.78rem;
}

@media (max-width: 1120px) {
  .lo-hero-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 680px) {
  .light-orbit-hero {
    padding: 22px 16px 28px;
  }
  .lo-orbit-system {
    display: none;
  }
  .lo-staircase {
    grid-template-columns: 1fr;
    gap: 14px;
  }
  .lo-step {
    animation: none;
  }
  .lo-step-01,
  .lo-step-02,
  .lo-step-03 {
    margin-bottom: 0;
  }
  .lo-step-01 { order: 1; }
  .lo-step-02 { order: 2; }
  .lo-step-03 { order: 3; }
  .lo-search-bar {
    flex-direction: column;
  }
}
</style>
