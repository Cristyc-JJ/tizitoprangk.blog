<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue';

const progress = ref(0);

const onScroll = () => {
  if (typeof window === 'undefined') return;
  const doc = document.documentElement;
  const total = doc.scrollHeight - window.innerHeight;
  progress.value = total > 0 ? Math.min(100, Math.max(0, Math.round((window.scrollY / total) * 100))) : 0;
};

onMounted(() => {
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
});

onUnmounted(() => {
  if (typeof window !== 'undefined') {
    window.removeEventListener('scroll', onScroll);
  }
});
</script>

<template>
  <div class="reading-progress-track" role="progressbar" :aria-valuenow="progress" aria-valuemin="0" aria-valuemax="100">
    <div class="reading-progress-bar" :style="{ width: `${progress}%` }"></div>
  </div>
</template>

<style scoped>
.reading-progress-track {
  position: fixed;
  top: var(--vp-nav-height, 64px);
  left: 0;
  right: 0;
  height: 3px;
  background: transparent;
  z-index: 40;
  pointer-events: none;
}

.reading-progress-bar {
  height: 100%;
  background: var(--lo-grad-primary);
  transition: width 0.1s linear;
}
</style>
