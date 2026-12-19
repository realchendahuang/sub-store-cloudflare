<template>
  <div class="not-found-page">
    <div class="not-found-content">
      <p class="not-found-code" aria-hidden="true">404</p>
      <h1 class="not-found-title">{{ $t('notFoundPage.title') }}</h1>
      <p v-if="isBackend" class="not-found-desc">{{ $t('notFoundPage.backendDesc') }}</p>
      <router-link to="/" class="not-found-action tone-focus">
        {{ $t('notFoundPage.desc') }}
      </router-link>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { useRoute } from 'vue-router';

const route = useRoute();
const isBackend = /\/(api|download)\/.+/.test(route.fullPath);
</script>

<style lang="scss" scoped>
.not-found-page {
  width: 100%;
  min-height: 100%;
  padding: 48px 24px;
  box-sizing: border-box;
  display: flex;
  justify-content: center;
  align-items: center;
  color: var(--tone-ink);
}

.not-found-content {
  width: min(100%, 420px);
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 12px;
}

.not-found-code {
  margin: 0;
  font-size: var(--tone-text-sm);
  font-weight: 500;
  font-variant-numeric: tabular-nums;
  color: var(--tone-ink-muted);
}

.not-found-title {
  margin: 0;
  font-size: var(--tone-text-xl);
  font-weight: 600;
  letter-spacing: var(--tone-tracking-heading);
  color: var(--tone-ink);
}

.not-found-desc {
  margin: 0;
  font-size: var(--tone-text-sm);
  line-height: var(--tone-leading-normal);
  color: var(--tone-ink-secondary);
}

.not-found-action {
  margin-top: 8px;
  min-height: 36px;
  padding: 0 18px;
  border-radius: var(--tone-radius-md);
  background: var(--tone-primary);
  color: var(--tone-ink-on-primary);
  font-size: var(--tone-text-sm);
  font-weight: 500;
  text-decoration: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: background-color var(--tone-dur-control) var(--tone-ease-out),
    transform var(--tone-dur-press-in) var(--tone-ease-out);

  &:hover {
    background: var(--tone-primary-hover);
  }

  &:active {
    transform: scale(var(--tone-press-scale));
  }

  &:focus-visible {
    outline: none;
    box-shadow: var(--tone-shadow-focus);
  }
}

@media (max-width: 767px) {
  .not-found-action {
    min-height: 44px;
    padding: 0 22px;
  }
}
</style>
