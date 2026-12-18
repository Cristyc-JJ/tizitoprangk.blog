<script setup lang="ts">
import { ref } from 'vue';

interface Props {
  src: string;
  alt: string;
  brandName: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

const props = withDefaults(defineProps<Props>(), {
  size: 'md',
});

const failed = ref(false);

const onError = () => {
  failed.value = true;
};
</script>

<template>
  <div class="brand-logo-frame" :class="[`size-${size}`, { 'is-fallback': failed }]">
    <img
      v-if="!failed && src"
      :src="src"
      :alt="alt"
      loading="eager"
      decoding="async"
      @error="onError"
    />
    <span v-else class="brand-logo-fallback" :aria-label="alt">
      {{ brandName.slice(0, 2) }}
    </span>
  </div>
</template>

<style scoped>
.brand-logo-frame {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: #FFFFFF;
  border: 1px solid #DCE5F0;
  border-radius: 14px;
  padding: 6px;
  flex-shrink: 0;
  overflow: hidden;
  box-shadow: 0 4px 12px rgba(21, 36, 58, 0.06);
}

.brand-logo-frame img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  display: block;
}

.size-sm {
  width: 40px;
  height: 40px;
  border-radius: 10px;
  padding: 4px;
}

.size-md {
  width: 56px;
  height: 56px;
  border-radius: 14px;
}

.size-lg {
  width: 72px;
  height: 72px;
  border-radius: 16px;
  padding: 8px;
}

.size-xl {
  width: 88px;
  height: 88px;
  border-radius: 20px;
  padding: 10px;
}

.brand-logo-fallback {
  font-weight: 800;
  font-size: 1rem;
  color: #397DEB;
  letter-spacing: 0.04em;
  white-space: nowrap;
}
</style>
