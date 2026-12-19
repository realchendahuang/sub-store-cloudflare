<template>
  <header class="nav-bar-wrapper">
    <div
      class="nav-bar tone-glass-bar"
      :class="{ 'nav-bar--searching': isListSearchActive }"
    >
      <div class="nav-bar__left">
        <button
          v-if="isNeedBack"
          type="button"
          class="nav-icon-button nav-leading-button icon-back tone-focus tone-touch-target"
          :aria-label="t('navBar.actions.back')"
          :title="t('navBar.actions.back')"
          @click="back"
        >
          <font-awesome-icon
            class="icon"
            icon="fa-solid fa-arrow-left"
            aria-hidden="true"
          />
        </button>

        <button
          v-if="showRefreshButton"
          type="button"
          class="nav-icon-button navBar-left-icon navBar-left-icon--refresh tone-focus tone-touch-target"
          :aria-label="t('navBar.actions.refresh')"
          :title="t('navBar.actions.refresh')"
          @click="refresh"
        >
          <font-awesome-icon
            class="icon fa-arrow-rotate-right"
            icon="fa-solid fa-arrow-rotate-right"
            aria-hidden="true"
          />
        </button>

        <button
          v-if="showSearchButton"
          ref="searchTriggerRef"
          type="button"
          class="nav-icon-button navBar-left-icon navBar-left-icon--search tone-focus tone-touch-target"
          :class="{ 'is-active': isListSearchActive || listSearchStore.hasQuery }"
          :aria-label="t('navBar.listSearch.open')"
          :title="searchButtonTitle"
          :aria-expanded="isListSearchActive"
          aria-keyshortcuts="Meta+K Control+K"
          @click="toggleListSearch"
        >
          <font-awesome-icon
            class="icon"
            icon="fa-solid fa-magnifying-glass"
            aria-hidden="true"
          />
        </button>
      </div>

      <div
        v-if="isListSearchActive"
        class="nav-search-field"
        @keydown.esc="handleSearchEscape"
      >
        <font-awesome-icon
          class="nav-search-leading-icon"
          icon="fa-solid fa-magnifying-glass"
          aria-hidden="true"
        />
        <input
          ref="searchInputRef"
          v-model="listSearchQuery"
          class="nav-search-input tone-focus"
          type="search"
          :placeholder="t('navBar.listSearch.placeholder')"
          :aria-label="t('navBar.listSearch.placeholder')"
        />
        <button
          type="button"
          class="nav-search-clear tone-focus tone-touch-target"
          :aria-label="listSearchQuery ? t('navBar.listSearch.clear') : t('navBar.listSearch.close')"
          :title="listSearchQuery ? t('navBar.listSearch.clear') : t('navBar.listSearch.close')"
          @click="handleSearchCloseButton"
        >
          <font-awesome-icon icon="fa-solid fa-circle-xmark" aria-hidden="true" />
        </button>
      </div>

      <div v-else class="nav-bar__title">
        <h1 v-if="currentTitle && !isNotFoundRoute" class="title">
          {{ currentTitle }}
        </h1>
        <span v-else-if="currentTitle" class="title">
          {{ currentTitle }}
        </span>
      </div>

      <div class="nav-bar__right">
        <button
          v-if="showAddButton"
          type="button"
          class="nav-bar-cta navBar-left-icon--add tone-focus tone-touch-target"
          :aria-label="t('navBar.actions.add')"
          :title="t('navBar.actions.add')"
          @click="add(route)"
        >
          <span class="nav-bar-cta__surface">
            <font-awesome-icon
              class="nav-bar-cta__icon"
              icon="fa-solid fa-plus"
              aria-hidden="true"
            />
            <span class="nav-bar-cta__label">{{ t("navBar.actions.add") }}</span>
          </span>
        </button>
      </div>
    </div>
  </header>
</template>

<script lang="ts" setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { useI18n } from "vue-i18n";
import { useRoute, useRouter, type RouteLocationNormalizedLoaded } from "vue-router";
import { useSystemStore } from "@/store/system";
import { useSettingsStore } from "@/store/settings";
import { storeToRefs } from "pinia";
import { initStores } from "@/utils/initApp";
import { useMethodStore } from "@/store/methodStore";
import { useAppNotifyStore } from "@/store/appNotify";
import { useListSearchStore } from "@/store/listSearch";

const { showNotify } = useAppNotifyStore();
const { t } = useI18n();
const router = useRouter();
const route = useRoute();
const methodStore = useMethodStore();
const systemStore = useSystemStore();
const settingsStore = useSettingsStore();
const listSearchStore = useListSearchStore();
const { appearanceSetting } = storeToRefs(settingsStore);

const { navBarHeight, navBartop } = storeToRefs(systemStore);
const searchInputRef = ref<HTMLInputElement | null>(null);
const searchTriggerRef = ref<HTMLButtonElement | null>(null);

const isApplePlatform = computed(() => {
  if (typeof navigator === "undefined") return false;
  return /Mac|iPhone|iPad|iPod/i.test(navigator.platform || navigator.userAgent);
});

const searchShortcutLabel = computed(() => (isApplePlatform.value ? "⌘K" : "Ctrl+K"));
const searchButtonTitle = computed(() => `${t("navBar.listSearch.open")} (${searchShortcutLabel.value})`);

const isNeedBack = computed(() => {
  return route.meta.needNavBack ?? false;
});

const isNotFoundRoute = computed(() => {
  return route.meta.title === "notFound";
});

const currentTitle = computed(() => {
  if (isListSearchActive.value) {
    return "";
  }

  if (route.meta.title === "subEditor") {
    const isCollection = route.params.editType === "collections";
    const isCreate = route.params.id === "UNTITLED";
    const titleKey = isCollection
      ? (isCreate ? "collectionCreate" : "collectionEdit")
      : (isCreate ? "sourceCreate" : "sourceEdit");
    return t(`navBar.pagesTitle.${titleKey}`);
  }

  const metaTitle = route.meta.title;
  return metaTitle ? t(`navBar.pagesTitle.${metaTitle}`) : undefined;
});

const showRefreshButton = computed(() => {
  return !isNeedBack.value && !appearanceSetting.value.showFloatingRefreshButton;
});

const showAddButton = computed(() => {
  return ["/subs"].includes(route.path)
    && !appearanceSetting.value.showFloatingAddButton;
});

const showSearchButton = computed(() => {
  return Boolean(route.meta.supportsListSearch);
});

const isListSearchActive = computed(() => {
  return showSearchButton.value
    && listSearchStore.isSearchOpen
    && listSearchStore.activeRoutePath === route.path;
});

const listSearchQuery = computed({
  get: () => listSearchStore.query,
  set: (value: string) => {
    listSearchStore.setQuery(value);
  },
});

watch(
  () => route.path,
  () => {
    listSearchStore.syncRoute(route.path, Boolean(route.meta.supportsListSearch));
  },
  { immediate: true },
);

const focusSearchInput = async (selectAll = false) => {
  await nextTick();
  const input = searchInputRef.value;
  if (!input) return;
  input.focus();
  if (selectAll) {
    input.select();
  }
};

const openListSearch = async (selectAll = false) => {
  listSearchStore.open(route.path);
  await focusSearchInput(selectAll);
};

const closeListSearch = async (restoreFocus = false) => {
  listSearchStore.close();
  if (restoreFocus) {
    await nextTick();
    searchTriggerRef.value?.focus();
  }
};

const toggleListSearch = async () => {
  if (isListSearchActive.value) {
    await closeListSearch(false);
    return;
  }
  await openListSearch();
};

const handleSearchEscape = (event: KeyboardEvent) => {
  if (event.isComposing) return;
  event.stopPropagation();
  event.preventDefault();
  void closeListSearch(true);
};

const handleSearchCloseButton = async () => {
  if (listSearchQuery.value) {
    listSearchStore.setQuery("");
    await focusSearchInput();
    return;
  }

  await closeListSearch(true);
};

const handleGlobalKeydown = (event: KeyboardEvent) => {
  if (event.isComposing || !showSearchButton.value) return;
  if (!(event.metaKey || event.ctrlKey) || event.altKey || event.shiftKey) return;
  if (event.key.toLowerCase() !== "k") return;

  // Do not hijack Cmd/Ctrl+K while an active modal dialog is open
  if (document.querySelector('[aria-modal="true"]')) return;

  event.preventDefault();
  if (isListSearchActive.value) {
    void focusSearchInput(true);
  } else {
    void openListSearch(true);
  }
};

onMounted(() => {
  systemStore.initSystemState();
  window.addEventListener("keydown", handleGlobalKeydown);
});

onBeforeUnmount(() => {
  window.removeEventListener("keydown", handleGlobalKeydown);
});

const add = (currentRoute: RouteLocationNormalizedLoaded) => {
  const routePath = currentRoute.path;
  const addMethodMap: Record<string, string> = {
    "/subs": "addSub",
  };
  const methodName = addMethodMap[routePath];
  if (methodName) {
    methodStore.invokeMethod(methodName, {});
  }
};

const back = () => {
  if (isNeedBack.value) {
    try {
      if (router.options.history.state.back) {
        router.back();
      } else {
        router.push("/");
      }
    } catch {
      router.push("/");
    }
  }
};

const refresh = async () => {
  if (["/preview"].includes(route.path)) {
    window.location.reload();
  } else if (["/subs"].includes(route.path)) {
    initStores(true, true, { forceFlows: true });
  } else {
    showNotify({ title: t("globalNotify.refresh.loading"), type: "primary" });
    await initStores(true, true, { forceFlows: true });
  }
};
</script>

<style scoped lang="scss">
.nav-bar-wrapper {
  top: 0;
  height: v-bind(navBarHeight);
  z-index: var(--tone-z-header);
  @include centered-fixed-container;
}

.nav-bar {
  width: 100%;
  height: 100%;
  box-sizing: border-box;
  padding: v-bind(navBartop) 8px 0;
  display: grid;
  grid-template-columns: minmax(44px, 1fr) minmax(0, auto) minmax(44px, 1fr);
  align-items: center;
  gap: 8px;
  border-width: 0 0 1px;
  border-style: solid;

  @media screen and (min-width: 768px) {
    padding: v-bind(navBartop) 12px 0;
    border-width: 0 1px 1px;
    border-radius: 0 0 var(--tone-radius-lg) var(--tone-radius-lg);
  }

  &--searching {
    @media screen and (min-width: 600px) {
      grid-template-columns: auto minmax(0, 1fr) auto;
    }

    @media screen and (max-width: 599px) {
      grid-template-columns: 1fr;

      .nav-bar__left,
      .nav-bar__right {
        display: none;
      }
    }
  }
}

.nav-bar__left,
.nav-bar__right {
  display: flex;
  align-items: center;
  min-width: 0;
}

.nav-bar__left {
  justify-self: start;
  gap: 4px;

  @media (max-width: 767px), (hover: none), (pointer: coarse) {
    gap: 0;
  }
}

.nav-bar__right {
  justify-self: end;
}

.nav-bar__title {
  justify-self: center;
  min-width: 0;
  max-width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;

  .title {
    margin: 0;
    min-width: 0;
    font-size: var(--tone-text-lg);
    font-weight: 600;
    line-height: 1.25;
    letter-spacing: var(--tone-tracking-heading);
    color: var(--tone-ink);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
}

.nav-icon-button {
  width: 32px;
  height: 32px;
  min-width: 32px;
  min-height: 32px;
  box-sizing: border-box;
  padding: 0;
  border: 0;
  border-radius: var(--tone-radius-sm);
  margin: 0;
  background-color: transparent;
  box-shadow: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: var(--tone-ink-secondary);
  cursor: pointer;
  flex-shrink: 0;
  transition: background-color var(--tone-dur-control) var(--tone-ease-out),
    color var(--tone-dur-control) var(--tone-ease-out),
    transform var(--tone-dur-press-in) var(--tone-ease-out);

  @media (hover: hover) {
    &:hover {
      background-color: var(--tone-bg-subtle);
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

  &.is-active {
    color: var(--tone-ink);
    background-color: var(--tone-bg-subtle);
  }

  .icon {
    pointer-events: none;
    width: 15px;
    height: 15px;
    font-size: 15px;
    color: currentColor;
  }

  @media (max-width: 767px), (hover: none), (pointer: coarse) {
    width: 44px;
    height: 44px;
    min-width: 44px;
    min-height: 44px;
    border-radius: var(--tone-radius-md);
  }
}

.nav-bar-cta {
  height: 32px;
  min-height: 32px;
  box-sizing: border-box;
  padding: 0;
  border: 0;
  border-radius: var(--tone-radius-md);
  margin: 0;
  background-color: transparent;
  box-shadow: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  flex-shrink: 0;
  transition: transform var(--tone-dur-press-in) var(--tone-ease-out);

  &:active {
    transform: scale(var(--tone-press-scale));
  }

  &:focus-visible {
    outline: 2px solid transparent;
    outline-offset: 2px;
    box-shadow: var(--tone-shadow-focus);
  }

  &__surface {
    height: 32px;
    min-width: 32px;
    padding: 0 12px;
    box-sizing: border-box;
    border-radius: var(--tone-radius-md);
    background-color: var(--tone-primary);
    color: var(--tone-ink-on-primary);
    box-shadow: var(--tone-bevel-primary, var(--tone-shadow-xs));
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    font-size: var(--tone-text-caption);
    font-weight: 500;
    line-height: 1;
    white-space: nowrap;
    transition: background-color var(--tone-dur-control) var(--tone-ease-out);
  }

  @media (hover: hover) {
    &:hover .nav-bar-cta__surface {
      background-color: var(--tone-primary-hover);
    }
  }

  &__icon {
    width: 13px;
    height: 13px;
    font-size: 13px;
    color: currentColor;
    pointer-events: none;
  }

  &__label {
    display: inline;

    @media screen and (max-width: 519px) {
      display: none;
    }
  }

  @media (max-width: 767px), (hover: none), (pointer: coarse) {
    min-width: 44px;
    min-height: 44px;
    height: 44px;
    padding: 4px;

    &__surface {
      height: 36px;
      min-width: 36px;
      padding: 0 10px;
    }
  }

  @media screen and (max-width: 519px) {
    width: 44px;

    &__surface {
      width: 36px;
      padding: 0;
    }
  }
}

.nav-search-field {
  position: relative;
  width: 100%;
  max-width: 380px;
  min-width: 0;
  justify-self: center;
  display: flex;
  align-items: center;

  @media screen and (max-width: 599px) {
    max-width: none;
  }
}

.nav-search-leading-icon {
  position: absolute;
  left: 11px;
  width: 13px;
  height: 13px;
  font-size: 13px;
  color: var(--tone-ink-muted);
  pointer-events: none;
}

.nav-search-input {
  width: 100%;
  min-width: 0;
  height: 32px;
  min-height: 32px;
  box-sizing: border-box;
  border: 1px solid var(--tone-border-control);
  border-radius: var(--tone-radius-md);
  background-color: var(--tone-bg-surface);
  color: var(--tone-ink);
  padding: 0 32px 0 30px;
  font-size: var(--tone-text-caption);
  line-height: 1.25;
  box-shadow: var(--tone-input-trough);
  transition: border-color var(--tone-dur-control) var(--tone-ease-out),
    box-shadow var(--tone-dur-control) var(--tone-ease-out);

  &::placeholder {
    color: var(--tone-ink-muted);
  }

  &::-webkit-search-cancel-button,
  &::-webkit-search-decoration {
    -webkit-appearance: none;
    appearance: none;
    display: none;
  }

  &:focus-visible {
    outline: 2px solid transparent;
    outline-offset: 2px;
    border-color: var(--tone-primary);
    box-shadow: var(--tone-shadow-focus);
  }

  @media (max-width: 767px), (hover: none), (pointer: coarse) {
    height: 44px;
    min-height: 44px;
    padding: 0 44px 0 34px;
    font-size: 16px;
  }
}

.nav-search-clear {
  position: absolute;
  right: 2px;
  top: 50%;
  width: 28px;
  height: 28px;
  min-width: 28px;
  min-height: 28px;
  padding: 0;
  border: 0;
  border-radius: var(--tone-radius-sm);
  margin: 0;
  background-color: transparent;
  box-shadow: none;
  color: var(--tone-ink-muted);
  transform: translateY(-50%);
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: color var(--tone-dur-control) var(--tone-ease-out),
    background-color var(--tone-dur-control) var(--tone-ease-out);

  @media (hover: hover) {
    &:hover {
      color: var(--tone-ink);
      background-color: var(--tone-bg-subtle);
    }
  }

  &:focus-visible {
    outline: 2px solid transparent;
    outline-offset: 2px;
    box-shadow: var(--tone-shadow-focus);
  }

  svg {
    width: 14px;
    height: 14px;
    pointer-events: none;
  }

  @media (max-width: 767px), (hover: none), (pointer: coarse) {
    right: 0;
    width: 44px;
    height: 44px;
    min-width: 44px;
    min-height: 44px;
    border-radius: var(--tone-radius-md);
  }
}
</style>
