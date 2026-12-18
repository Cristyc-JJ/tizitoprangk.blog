<script setup lang="ts">
import { useData } from 'vitepress';
import VPNav from 'vitepress/dist/client/theme-default/components/VPNav.vue';
import VPFooter from 'vitepress/dist/client/theme-default/components/VPFooter.vue';
import VPSkipLink from 'vitepress/dist/client/theme-default/components/VPSkipLink.vue';
import BreadcrumbBar from './components/BreadcrumbBar.vue';
import ThreeColumnLayout from './components/ThreeColumnLayout.vue';
import ReadingProgress from './components/ReadingProgress.vue';
import BackToTop from './components/BackToTop.vue';

const { page, frontmatter } = useData();
</script>

<template>
  <div class="v5-portal-shell">
    <VPSkipLink />
    <ReadingProgress />
    <VPNav />
    <BackToTop />

    <div class="v5-portal-body">
      <ThreeColumnLayout>
        <div v-if="page.isNotFound" class="v5-not-found">
          <h1>404 · 页面未找到</h1>
          <p>你访问的页面可能已移动或不存在，请返回首页或使用全站搜索。</p>
          <a href="/" class="tizi-cta-btn tizi-cta-primary">返回梯子TOP榜首页</a>
        </div>

        <article v-else-if="frontmatter.layout === 'page'" class="v5-home-article">
          <Content />
        </article>

        <article v-else class="v5-doc-article vp-doc">
          <div class="doc-article-header">
            <BreadcrumbBar />
            <div class="doc-meta-strip">
              <span>梯子TOP榜编辑部</span>
              <span>·</span>
              <span>最近核验更新：2026-12-18</span>
              <span>·</span>
              <a href="/about/methodology">核验方法论</a>
            </div>
          </div>

          <Content />

          <div class="tizi-disclosure-bar">
            <strong>编辑与推广披露：</strong>梯子TOP榜（tizitoprangk.blog）整理公开资料与参考线索，商业推广链接均标注 <code>rel="sponsored nofollow noopener noreferrer"</code>，实际套餐价格、流量配额与协议支持请以品牌官网实时页面为准。
          </div>
        </article>
      </ThreeColumnLayout>
    </div>

    <VPFooter />
  </div>
</template>

<style scoped>
.v5-portal-shell {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background: var(--lo-bg-pearl);
}

.v5-portal-body {
  flex: 1 0 auto;
  padding-top: var(--vp-nav-height, 64px);
}

.v5-doc-article {
  background: var(--lo-bg-card);
  border: 1px solid var(--lo-border);
  border-radius: var(--lo-radius-xl);
  padding: 28px 34px;
  box-shadow: var(--lo-shadow-sm);
}

.doc-article-header {
  margin-bottom: 18px;
}

.doc-meta-strip {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  font-size: 0.8rem;
  color: var(--lo-text-sub);
  padding-bottom: 12px;
  border-bottom: 1px solid var(--lo-border);
}

.doc-meta-strip a {
  color: var(--lo-primary);
  text-decoration: none;
}

.v5-not-found {
  background: var(--lo-bg-card);
  border: 1px solid var(--lo-border);
  border-radius: var(--lo-radius-xl);
  padding: 48px 24px;
  text-align: center;
}

@media (max-width: 768px) {
  .v5-doc-article {
    padding: 18px 16px;
    border-radius: var(--lo-radius-lg);
  }
}
</style>
