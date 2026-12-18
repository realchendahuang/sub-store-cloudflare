<template>
  <div class="side-bar-wrapper" :class="{ 'is-expanded': isExpanded }">
    <div class="sidebar-content">
      <div class="menu-items">
        <div 
          class="menu-item" 
          :class="{ active: activeTab === 0 }" 
          role="button"
          tabindex="0"
          :aria-label="$t('tabBar.sub')"
          :aria-current="activeTab === 0 ? 'page' : undefined"
          @click="router.push('/subs')"
          @keydown.enter="router.push('/subs')"
        >
          <nut-icon name="link" size="22px" />
          <span class="label" v-show="isExpanded">{{ $t('tabBar.sub') }}</span>
        </div>

        <div 
          class="menu-item" 
          :class="{ active: activeTab === 1 }" 
          role="button"
          tabindex="0"
          :aria-label="$t('tabBar.tools')"
          :aria-current="activeTab === 1 ? 'page' : undefined"
          @click="router.push('/tools')"
          @keydown.enter="router.push('/tools')"
        >
          <div class="icon-container">
            <font-awesome-icon class="menu-icon" icon="fa-solid fa-toolbox" />
          </div>
          <span class="label" v-show="isExpanded">{{ $t('tabBar.tools') }}</span>
        </div>

        <div
          class="menu-item"
          :class="{ active: activeTab === 2 }"
          role="button"
          tabindex="0"
          :aria-label="$t('tabBar.my')"
          :aria-current="activeTab === 2 ? 'page' : undefined"
          @click="router.push('/my')"
          @keydown.enter="router.push('/my')"
        >
          <div class="icon-container">
            <nut-icon name="setting" size="22px" />
          </div>
          <span class="label" v-show="isExpanded">{{ $t('tabBar.my') }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { useSystemStore } from "@/store/system";
import { SIDEBAR_EXPANDED_BREAKPOINT } from "@/store/system";
import { storeToRefs } from 'pinia';
import { ref, computed, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useWindowSize } from '@vueuse/core';

const route = useRoute();
const router = useRouter();
const routeList = ['/subs', '/tools', '/my'];
const activeTab = ref(routeList.indexOf(route.path));

watch(
  () => route.path,
  (newPath) => {
    let matchedIndex = routeList.indexOf(newPath);
    if (matchedIndex === -1) {
      if (newPath.includes('/subs')) matchedIndex = 0;
      else if (newPath.includes('/tools')) matchedIndex = 1;
      else if (newPath.includes('/my')) matchedIndex = 2;
    }
    if (matchedIndex !== -1) {
      activeTab.value = matchedIndex;
    }
  },
  { immediate: true }
);

const { width: windowWidth } = useWindowSize();

const isExpanded = computed(() => {
  return windowWidth.value >= SIDEBAR_EXPANDED_BREAKPOINT;
});

const systemStore = useSystemStore();

const { navBarHeight } = storeToRefs(systemStore);

</script>

<style lang="scss" scoped>
.side-bar-wrapper {
  display: none; // Hidden by default, shown on medium+ screens

  @media screen and (min-width: 768px) {
    display: flex;
    flex-direction: column;
    position: fixed;
    height: max-content;
    top: calc(v-bind(navBarHeight) + 16px);
    width: 60px;
    padding: 8px;
    transition: width var(--tone-dur-surface) var(--tone-ease-out);
    z-index: var(--tone-z-dock);

    border-radius: var(--tone-radius-lg);
    background: var(--tone-bg-surface);
    border: 1px solid var(--tone-border);
    box-shadow: var(--tone-shadow-xs);

    // 紧贴 .page-body 左侧，宽度与 --content-max-width 保持同步
    left: calc(50vw - var(--content-max-width) / 2 - 12px);
    transform: translateX(-100%);
  }

  &.is-expanded {
    width: 160px;
  }

  .sidebar-content {
    display: flex;
    flex-direction: column;
    align-items: stretch;
    width: 100%;
  }

  .menu-items {
    display: flex;
    flex-direction: column;
    gap: 4px;
    width: 100%;
  }

  .menu-item {
    cursor: pointer;
    display: flex;
    flex-direction: row;
    align-items: center;
    justify-content: flex-start;
    color: var(--tone-ink-muted);
    width: 100%;
    padding: 11px 14px;
    border-radius: var(--tone-radius-md);
    transition: color var(--tone-dur-control) var(--tone-ease-out),
      background-color var(--tone-dur-control) var(--tone-ease-out),
      transform var(--tone-dur-press-in) var(--tone-ease-out);

    &:active {
      transform: scale(var(--tone-press-scale));
    }

    &.active {
      color: var(--tone-ink);
      background: var(--tone-bg-subtle);
    }

    &:hover:not(.active) {
      color: var(--tone-ink);
      background: var(--tone-bg-subtle);
    }

    &:focus-visible {
      outline: none;
      box-shadow: var(--tone-shadow-focus);
    }

    .icon-container {
      position: relative;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    // 与 nut-icon（20px）保持同样的占位，折叠成纯图标时不留空缺
    .menu-icon {
      width: 20px;
      height: 20px;
    }

    .label {
      margin-left: 12px;
      font-weight: 500;
      white-space: nowrap;
      font-size: var(--tone-text-caption);
      line-height: 1;
    }

    &.active .label {
      font-weight: 600;
    }
  }

  // Adjustments for collapsed icon-only mode
  &:not(.is-expanded) {
    .menu-item {
      padding: 11px 0;
      justify-content: center;
    }
  }

  .nut-badge__content.is-dot {
    position: absolute;
    top: -2px;
    right: -2px;
    width: 8px;
    height: 8px;
    border-radius: var(--tone-radius-pill);
    background: var(--tone-danger);
  }
}
</style>
