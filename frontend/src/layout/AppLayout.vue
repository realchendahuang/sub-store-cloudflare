<template>
  <div class="app-layout-wrapper">
    <router-view />
  </div>
  <TabBar v-if="shouldShowTabBar" />
</template>

<script lang="ts" setup>
import TabBar from "@/components/TabBar.vue";
import { computed } from "vue";
import { useWideScreenNarrowMode } from "@/hooks/useWideScreenNarrowMode";

const { shouldShowTabBar } = useWideScreenNarrowMode();

const bottomPadding = computed(() => {
  if (shouldShowTabBar.value) {
    return "calc(var(--tab-bar-height) + env(safe-area-inset-bottom))";
  }
  return "16px";
});
</script>

<style scoped lang="scss">
.app-layout-wrapper {
  flex: 1;
  width: 100%;
  min-width: 0;
  box-sizing: border-box;
  padding: 56px 0 v-bind(bottomPadding) 0;
  background: var(--tone-bg);
  color: var(--tone-ink);
  overflow-x: hidden;
  overflow-y: auto;
}
</style>
