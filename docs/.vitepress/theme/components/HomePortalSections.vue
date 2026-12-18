<script setup lang="ts">
import { FEATURED_BRAND } from '../../../../src/data/brands';
import FAQSection from './FAQSection.vue';
</script>

<template>
  <div class="home-portal-sections">
    <section class="home-sec">
      <div class="sec-head">
        <div>
          <span class="sec-kicker">CORE KNOWLEDGE MATRIX · 专题与工具直达</span>
          <h2 class="sec-h2">按使用需求与技术主题快速进入</h2>
        </div>
        <a href="/search" class="sec-more">全站 Pagefind 搜索 →</a>
      </div>

      <div class="matrix-grid">
        <a href="/recommend/" class="matrix-card">
          <span class="matrix-tag">梯子推荐</span>
          <h3>2026-2027 梯子推荐完整指南</h3>
          <p>覆盖稳定梯子、便宜梯子、高性价比、专线与新手入门 8 大细分选购专题。</p>
        </a>
        <a href="/scenarios/ai-tools" class="matrix-card">
          <span class="matrix-tag">AI 与流媒体</span>
          <h3>ChatGPT / Claude / Gemini / Netflix</h3>
          <p>针对地区风控、分流规则、TUN 模式与 4K 流媒体流量规划的场景化配置方案。</p>
        </a>
        <a href="/tutorials/" class="matrix-card">
          <span class="matrix-tag">客户端教程</span>
          <h3>Clash Verge Rev / Shadowrocket / sing-box</h3>
          <p>涵盖 Windows、macOS、iPhone、安卓与 Linux 主流开源客户端实操指南。</p>
        </a>
        <a href="/knowledge/" class="matrix-card">
          <span class="matrix-tag">梯子百科</span>
          <h3>IEPL / IPLC / VLESS / Hysteria2</h3>
          <p>深入浅出解析专线架构、节点倍率、DNS 防泄漏与分流规则核心原理。</p>
        </a>
        <a href="/comparison/" class="matrix-card">
          <span class="matrix-tag">实用工具</span>
          <h3>套餐价格对比与流量单价计算器</h3>
          <p>基于已核验品牌数据库，一键折算月付、年付月均与计入倍率后的单 GB 成本。</p>
        </a>
        <a href="/faq/" class="matrix-card">
          <span class="matrix-tag">故障排查 & FAQ</span>
          <h3>159 条独立意图常见问题检索</h3>
          <p>覆盖价格、线路、稳定性、AI、流媒体、手机电脑与安全隐私的完整问答库。</p>
        </a>
      </div>
    </section>

    <section class="home-sec">
      <div class="sec-head">
        <div>
          <span class="sec-kicker">FEATURED BRAND · 全站唯一重点主推</span>
          <h2 class="sec-h2">「{{ FEATURED_BRAND.cnName }}（{{ FEATURED_BRAND.enName }}）」核心核验摘要</h2>
        </div>
        <a href="/brands/bianyuanjiedian" class="sec-more">阅读万字深度档案 →</a>
      </div>

      <div class="featured-brief-grid">
        <div class="brief-panel">
          <h3>核心公开资料摘要</h3>
          <ul>
            <li><strong>线路架构</strong>：全线 IPLC 跨境专线，面向晚高峰连续性与低抖动场景。</li>
            <li><strong>流量倍率</strong>：参考资料标注全节点统一 1x 倍率，避免高峰隐性扣流。</li>
            <li><strong>计费灵活性</strong>：兼顾标准月付（120GB/月 ¥22，优惠码线索 <code>xk808</code>）、限时年付（¥89/年起）与 200GB 不限时一次性流量包（¥168）。</li>
            <li><strong>核验透明度</strong>：商业展示顺位与第三方参考线索均明确标注，未发布独立测速曲线前保持“资料待核验”声明。</li>
          </ul>
        </div>
        <div class="brief-panel">
          <h3>精选常见问题预览</h3>
          <FAQSection category="品牌问题" :limit="3" :show-controls="false" />
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.home-portal-sections {
  margin-top: 32px;
}

.home-sec {
  margin-bottom: 40px;
}

.sec-head {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: flex-end;
  gap: 12px;
  margin-bottom: 16px;
}

.sec-kicker {
  display: block;
  font-size: 0.74rem;
  font-weight: 800;
  letter-spacing: 0.06em;
  color: var(--lo-primary);
  margin-bottom: 4px;
}

.sec-h2 {
  margin: 0 !important;
  padding: 0 !important;
  border: none !important;
  font-size: 1.42rem !important;
  font-weight: 900;
  color: var(--lo-text-main);
}

.sec-more {
  font-size: 0.88rem;
  font-weight: 700;
  color: var(--lo-primary);
  text-decoration: none;
}

.matrix-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 14px;
}

.matrix-card {
  display: flex;
  flex-direction: column;
  gap: 8px;
  background: var(--lo-bg-card);
  border: 1px solid var(--lo-border);
  border-radius: var(--lo-radius-lg);
  padding: 18px;
  text-decoration: none !important;
  box-shadow: var(--lo-shadow-sm);
  transition: transform 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease;
}

.matrix-card:hover {
  transform: translateY(-2px);
  border-color: var(--lo-primary);
  box-shadow: var(--lo-shadow-md);
}

.matrix-tag {
  align-self: flex-start;
  font-size: 0.72rem;
  font-weight: 700;
  color: var(--lo-primary);
  background: var(--lo-primary-soft);
  padding: 3px 10px;
  border-radius: 999px;
}

.matrix-card h3 {
  margin: 0 !important;
  font-size: 1rem !important;
  font-weight: 800;
  color: var(--lo-text-main);
}

.matrix-card p {
  margin: 0 !important;
  font-size: 0.84rem;
  line-height: 1.58;
  color: var(--lo-text-sub);
}

.featured-brief-grid {
  display: grid;
  grid-template-columns: 1fr 1.2fr;
  gap: 16px;
}

.brief-panel {
  background: var(--lo-bg-card);
  border: 1px solid var(--lo-border);
  border-radius: var(--lo-radius-lg);
  padding: 20px;
  box-shadow: var(--lo-shadow-sm);
}

.brief-panel h3 {
  margin: 0 0 10px !important;
  font-size: 1.05rem !important;
  font-weight: 800;
  color: var(--lo-text-main);
}

.brief-panel ul {
  margin: 0;
  padding-left: 18px;
  color: var(--lo-text-body);
  line-height: 1.72;
  font-size: 0.9rem;
}

@media (max-width: 900px) {
  .matrix-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .featured-brief-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 560px) {
  .matrix-grid {
    grid-template-columns: 1fr;
  }
}
</style>
