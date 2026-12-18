<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue';

const visible = ref(false);

const checkScroll = () => {
  if (typeof window === 'undefined') return;
  visible.value = window.scrollY > 360;
};

const scrollTop = () => {
  if (typeof window === 'undefined') return;
  window.scrollTo({ top: 0, behavior: 'smooth' });
};

onMounted(() => {
  checkScroll();
  window.addEventListener('scroll', checkScroll, { passive: true });
});

onUnmounted(() => {
  if (typeof window !== 'undefined') {
    window.removeEventListener('scroll', checkScroll);
  }
});
</script>

<template>
  <button
    v-if="visible"
    type="button"
    class="back-to-top-btn"
    aria-label="返回顶部"
    @click="scrollTop"
  >
    ↑ 顶部
  </button>
</template>

<style scoped>
.back-to-top-btn {
  position: fixed;
  right: 20px;
  bottom: 24px;
  z-index: 35;
  padding: 9px 14px;
  border-radius: 999px;
  border: 1px solid var(--lo-border-strong);
  background: rgba(255, 255, 255, 0.94);
  color: var(--lo-primary);
  font-size: 0.82rem;
  font-weight: 700;
  box-shadow: var(--lo-shadow-md);
  cursor: pointer;
  backdrop-filter: blur(8px);
}

.back-to-top-btn:hover {
  border-color: var(--lo-primary);
  transform: translateY(-2px);
}
</style>
