<script setup lang="ts">
import { ref, watch } from 'vue';
import { useRoute } from 'vitepress';
import LeftSidebar from './LeftSidebar.vue';

const route = useRoute();
const open = ref(false);

watch(
  () => route.path,
  () => {
    open.value = false;
  },
);
</script>

<template>
  <div class="mobile-drawer-shell">
    <button
      type="button"
      class="drawer-fab-btn"
      aria-label="打开全站导航菜单"
      @click="open = true"
    >
      ☰ 栏目导航
    </button>

    <div v-if="open" class="drawer-backdrop" @click="open = false">
      <div class="drawer-panel" @click.stop>
        <div class="drawer-top">
          <strong>梯子TOP榜 · 导航</strong>
          <button type="button" class="drawer-close" aria-label="关闭导航" @click="open = false">✕</button>
        </div>
        <LeftSidebar />
      </div>
    </div>
  </div>
</template>

<style scoped>
.mobile-drawer-shell {
  display: none;
}

.drawer-fab-btn {
  position: fixed;
  left: 16px;
  bottom: 24px;
  z-index: 36;
  padding: 10px 16px;
  border-radius: 999px;
  border: 1px solid rgba(109, 40, 217, 0.35);
  background: rgba(255, 255, 255, 0.96);
  color: var(--lo-primary);
  font-size: 0.84rem;
  font-weight: 800;
  box-shadow: var(--lo-shadow-md);
  cursor: pointer;
  backdrop-filter: blur(8px);
}

.drawer-backdrop {
  position: fixed;
  inset: 0;
  z-index: 90;
  background: rgba(15, 23, 42, 0.45);
  backdrop-filter: blur(4px);
  display: flex;
}

.drawer-panel {
  width: min(300px, 84vw);
  height: 100%;
  overflow-y: auto;
  background: var(--lo-bg-pearl);
  padding: 16px;
  box-shadow: 8px 0 32px rgba(15, 23, 42, 0.2);
}

.drawer-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
  color: var(--lo-text-main);
}

.drawer-close {
  width: 32px;
  height: 32px;
  border-radius: 8px;
  border: 1px solid var(--lo-border);
  background: #FFFFFF;
  cursor: pointer;
  font-weight: 800;
}

@media (max-width: 1024px) {
  .mobile-drawer-shell {
    display: block;
  }
}
</style>
