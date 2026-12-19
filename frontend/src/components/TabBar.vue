<template>
  <nav
    class="tab-bar-wrapper"
    :class="{ 'is-wide-screen-visible': isWideScreenNarrowModeActive }"
    :aria-label="t('navBar.primaryNav')"
  >
    <div class="tabbar tone-glass-bar">
      <button
        v-for="item in tabItems"
        :key="item.path"
        type="button"
        class="tabbar-item tone-focus"
        :class="{ 'is-active': activeTab === item.index }"
        :aria-current="activeTab === item.index ? 'page' : undefined"
        @click="navigateTo(item.path)"
      >
        <span class="tabbar-item__icon" aria-hidden="true">
          <font-awesome-icon
            v-if="item.faIcon"
            class="tabbar-fa-icon"
            :icon="item.faIcon"
          />
          <nut-icon v-else :name="item.nutIcon" size="22px" />
        </span>
        <span class="tabbar-item__label">{{ item.label }}</span>
      </button>
    </div>
  </nav>
</template>

<script lang="ts" setup>
import { useWideScreenNarrowMode } from "@/hooks/useWideScreenNarrowMode";
import { computed, ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useI18n } from "vue-i18n";

const route = useRoute();
const router = useRouter();
const { t } = useI18n();
const routeList = ["/subs", "/tools", "/my"];
const activeTab = ref(routeList.indexOf(route.path));
const { isWideScreenNarrowModeActive } = useWideScreenNarrowMode();

const tabItems = computed(() => [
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

const navigateTo = (path: string) => {
  if (route.path !== path) {
    void router.push(path);
  }
};
</script>

<style lang="scss" scoped>
.tab-bar-wrapper {
  z-index: var(--tone-z-dock);
  bottom: 0;
  @include centered-fixed-container;

  @media screen and (min-width: 768px) {
    display: none;
  }

  &.is-wide-screen-visible {
    @media screen and (min-width: 768px) {
      display: block;
    }
  }
}

.tabbar {
  width: 100%;
  box-sizing: border-box;
  // 高度 = 标签栏本体 + 底部安全区（index.html 已启用 viewport-fit=cover）
  min-height: calc(var(--tab-bar-height) + env(safe-area-inset-bottom));
  padding: 0 4px env(safe-area-inset-bottom);
  display: flex;
  align-items: stretch;
  justify-content: space-around;
  border-width: 1px 0 0;
  border-style: solid;

  @media screen and (min-width: 768px) {
    border-width: 1px;
    border-radius: var(--tone-radius-lg) var(--tone-radius-lg) 0 0;
  }
}

.tabbar-item {
  flex: 1;
  min-width: 44px;
  min-height: 48px;
  height: var(--tab-bar-height);
  box-sizing: border-box;
  padding: 6px 8px;
  border: 0;
  margin: 0;
  border-radius: var(--tone-radius-md);
  background-color: transparent;
  box-shadow: none;
  color: var(--tone-ink-muted);
  cursor: pointer;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  transition: color var(--tone-dur-control) var(--tone-ease-out),
    background-color var(--tone-dur-control) var(--tone-ease-out),
    transform var(--tone-dur-press-in) var(--tone-ease-out);

  &.is-active {
    color: var(--tone-ink);

    .tabbar-item__label {
      font-weight: 600;
    }
  }

  @media (hover: hover) {
    &:hover:not(.is-active) {
      color: var(--tone-ink);
    }
  }

  &:active {
    transform: scale(var(--tone-press-scale));
  }

  &:focus-visible {
    outline: 2px solid transparent;
    outline-offset: 2px;
    box-shadow: var(--tone-shadow-focus);
  }

  &__icon {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 22px;
    height: 20px;
    line-height: 1;
  }

  .tabbar-fa-icon {
    display: block;
    width: 20px;
    height: 20px;
  }

  &__label {
    font-size: var(--tone-text-xs);
    line-height: 1.2;
    font-weight: 500;
    white-space: nowrap;
  }
}
</style>
