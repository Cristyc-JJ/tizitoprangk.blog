<script setup lang="ts">
import RightSidebar from './RightSidebar.vue';
</script>

<template>
  <div class="portal-single-nav-layout">
    <main class="col-center">
      <slot />
    </main>

    <aside class="col-right">
      <div class="sticky-box">
        <RightSidebar />
      </div>
    </aside>
  </div>
</template>

<style scoped>
.portal-single-nav-layout {
  max-width: 1380px;
  margin: 0 auto;
  padding: 24px 24px 56px;
  display: grid;
  grid-template-columns: minmax(0, 1fr) 268px;
  gap: 28px;
  align-items: stretch;
}

.col-center {
  min-width: 0;
  width: 100%;
}

.col-right {
  min-width: 0;
}

.sticky-box {
  position: sticky;
  top: calc(var(--vp-nav-height, 64px) + 18px);
}

@media (max-width: 1024px) {
  .portal-single-nav-layout {
    grid-template-columns: 1fr;
    padding: 16px 14px 48px;
    gap: 22px;
  }
  .sticky-box {
    position: static;
    max-height: none;
    overflow: visible;
  }
}
</style>
