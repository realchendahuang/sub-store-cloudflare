<template>
  <nav
    class="side-bar-wrapper"
    :class="{ 'is-expanded': isExpanded }"
    :aria-label="t('navBar.primaryNav')"
  >
    <div class="sidebar-content">
      <div class="menu-items">
        <button
          v-for="item in navItems"
          :key="item.path"
          type="button"
          class="menu-item tone-focus"
          :class="{ active: activeTab === item.index }"
          :aria-label="item.label"
          :title="isExpanded ? undefined : item.label"
          :aria-current="activeTab === item.index ? 'page' : undefined"
          @click="router.push(item.path)"
        >
          <span class="icon-container" aria-hidden="true">
            <font-awesome-icon
              v-if="item.faIcon"
              class="menu-icon"
              :icon="item.faIcon"
            />
            <nut-icon v-else :name="item.nutIcon" size="22px" />
          </span>
          <span v-show="isExpanded" class="label">{{ item.label }}</span>
        </button>
      </div>
    </div>
  </nav>
</template>

<script lang="ts" setup>
import { useSystemStore, SIDEBAR_EXPANDED_BREAKPOINT } from "@/store/system";
import { storeToRefs } from "pinia";
import { ref, computed, watch } from "vue";
import { useI18n } from "vue-i18n";
import { useRoute, useRouter } from "vue-router";
import { useWindowSize } from "@vueuse/core";

const { t } = useI18n();
const route = useRoute();
const router = useRouter();
const routeList = ["/subs", "/tools", "/my"];
const activeTab = ref(routeList.indexOf(route.path));

const navItems = computed(() => [
  { index: 0, path: "/subs", label: t("tabBar.sub"), nutIcon: "link" },
  { index: 1, path: "/tools", label: t("tabBar.tools"), faIcon: "fa-solid fa-toolbox" },
  { index: 2, path: "/my", label: t("tabBar.my"), nutIcon: "setting" },
]);

watch(
  () => route.path,
  (newPath) => {
    let matchedIndex = routeList.indexOf(newPath);
    if (matchedIndex === -1) {
      if (newPath.includes("/subs")) matchedIndex = 0;
      else if (newPath.includes("/tools")) matchedIndex = 1;
      else if (newPath.includes("/my")) matchedIndex = 2;
    }
    if (matchedIndex !== -1) {
      activeTab.value = matchedIndex;
    }
  },
  { immediate: true },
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
  display: none; // Hidden on mobile, shown on medium+ screens

  @media screen and (min-width: 768px) {
    display: flex;
    flex-direction: column;
    position: fixed;
    height: max-content;
    top: calc(v-bind(navBarHeight) + 16px);
    width: 60px;
    padding: 8px;
    box-sizing: border-box;
    z-index: var(--tone-z-dock);

    border-radius: var(--tone-radius-lg);
    background-color: var(--tone-bg-surface);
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
    gap: 0;
    color: var(--tone-ink-muted);
    width: 100%;
    min-width: 44px;
    min-height: 44px;
    padding: 11px 14px;
    border: 0;
    margin: 0;
    box-sizing: border-box;
    border-radius: var(--tone-radius-md);
    background-color: transparent;
    box-shadow: none;
    text-align: left;
    transition: color var(--tone-dur-control) var(--tone-ease-out),
      background-color var(--tone-dur-control) var(--tone-ease-out),
      transform var(--tone-dur-press-in) var(--tone-ease-out);

    &:active {
      transform: scale(var(--tone-press-scale));
    }

    &.active {
      color: var(--tone-ink);
      background-color: var(--tone-bg-subtle);
    }

    @media (hover: hover) {
      &:hover:not(.active) {
        color: var(--tone-ink);
        background-color: var(--tone-bg-subtle);
      }
    }

    &:focus-visible {
      outline: 2px solid transparent;
      outline-offset: 2px;
      box-shadow: var(--tone-shadow-focus);
    }

    .icon-container {
      position: relative;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 22px;
      height: 22px;
      flex-shrink: 0;
    }

    // 与 nut-icon（22px）保持同样的占位，折叠成纯图标时不留空缺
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
}
</style>
