<template>
  <div
    class="nav-bar-wrapper"
  >
    <nav>
      <nut-navbar
        @on-click-back="back"
        :title="currentTitle"
      >
        <template #left>
          <button
            v-if="isNeedBack"
            type="button"
            class="nav-leading-button icon-back"
            :aria-label="t('navBar.actions.back')"
            :title="t('navBar.actions.back')"
            @click.stop="back"
          >
            <font-awesome-icon
              class="icon-back-icon"
              icon="fa-solid fa-arrow-left"
            />
          </button>
          <div v-else :class="leftIconClass" @click.stop="back"></div>
          <div class="icon-group">
            <button
              v-if="showRefreshButton"
              type="button"
              @click.stop="refresh"
              class="navBar-left-icon navBar-left-icon--refresh"
              :style="{ left: navLeftButtonLeft.refresh }"
              :aria-label="t('navBar.actions.refresh')"
              :title="t('navBar.actions.refresh')"
            >
              <font-awesome-icon
                class="icon fa-arrow-rotate-right"
                icon="fa-solid fa-arrow-rotate-right"
              />
            </button>
            <button
              v-if="showAddButton"
              type="button"
              @click.stop="add(route)"
              class="navBar-left-icon navBar-left-icon--add"
              :style="{ left: navLeftButtonLeft.add }"
              :aria-label="t('navBar.actions.add')"
              :title="t('navBar.actions.add')"
            >
              <font-awesome-icon
                class="icon fa-plus"
                icon="fa-solid fa-plus"
              />
            </button>
            <button
              v-if="showSearchButton"
              type="button"
              @click.stop="openListSearch"
              class="navBar-left-icon navBar-left-icon--search"
              :class="{ 'is-active': isListSearchActive || listSearchStore.hasQuery }"
              :style="{ left: navLeftButtonLeft.search }"
              :aria-label="t('navBar.listSearch.open')"
              :title="t('navBar.listSearch.open')"
            >
              <font-awesome-icon
                class="icon"
                icon="fa-solid fa-magnifying-glass"
              />
            </button>
          </div>
          <div
            v-if="isListSearchActive"
            class="nav-search-field"
            @click.stop
          >
            <input
              ref="searchInputRef"
              v-model="listSearchQuery"
              class="nav-search-input tone-focus"
              type="search"
              :placeholder="t('navBar.listSearch.placeholder')"
              :aria-label="t('navBar.listSearch.placeholder')"
              @keydown.esc="if (!$event.isComposing) { $event.stopPropagation(); $event.preventDefault(); closeListSearch(); }"
            />
            <button
              type="button"
              class="nav-search-clear"
              :aria-label="listSearchQuery ? t('navBar.listSearch.clear') : t('navBar.listSearch.close')"
              :title="listSearchQuery ? t('navBar.listSearch.clear') : t('navBar.listSearch.close')"
              @click.stop="handleSearchCloseButton"
            >
              <font-awesome-icon icon="fa-solid fa-circle-xmark" />
            </button>
          </div>
        </template>
      </nut-navbar>
    </nav>
  </div>
</template>

<script lang="ts" setup>
import { computed, nextTick, onMounted, ref, watch } from "vue";
import { useI18n } from "vue-i18n";
import { useRoute, useRouter } from "vue-router";
import { useGlobalStore } from "@/store/global";
import { useSystemStore } from "@/store/system";
import { useSettingsStore } from '@/store/settings';
import { storeToRefs } from "pinia";
import { initStores } from "@/utils/initApp";
import { useMethodStore } from '@/store/methodStore';
import { useAppNotifyStore } from "@/store/appNotify";
import { useListSearchStore } from "@/store/listSearch";
import i18n from "@/locales";

const { t:i18n_global } = i18n.global;
const { showNotify } = useAppNotifyStore();
const { t } = useI18n();
const router = useRouter();
const route = useRoute();
const methodStore = useMethodStore()
const globalStore = useGlobalStore();
const systemStore = useSystemStore();
const settingsStore = useSettingsStore();
const listSearchStore = useListSearchStore();
const { appearanceSetting } = storeToRefs(settingsStore);

onMounted(() => {
  systemStore.initSystemState();
});

const { navBarHeight, navBartop, navActionOffset } = storeToRefs(systemStore);
const searchInputRef = ref<HTMLInputElement | null>(null);

const isNeedBack = computed(() => {
  return route.meta.needNavBack ?? false;
});
const leftIconClass = computed(() => {
  return isNeedBack.value ? "icon-back" : "icon-home";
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
const navLeftButtonLeft = computed<Record<string, string>>(() => {
  if (isNeedBack.value) {
    return {
      search: "42px",
    };
  }

  const buttons: string[] = [];
  if (showRefreshButton.value) {
    buttons.push("refresh");
  }
  if (showAddButton.value) {
    buttons.push("add");
  }
  if (showSearchButton.value) {
    buttons.push("search");
  }

  return buttons.reduce((acc, key, index) => {
    acc[key] = `${7 + index * 30}px`;
    return acc;
  }, {} as Record<string, string>);
});

watch(
  () => route.path,
  () => {
    listSearchStore.syncRoute(route.path, Boolean(route.meta.supportsListSearch));
  },
  { immediate: true },
);

const focusSearchInput = async () => {
  await nextTick();
  searchInputRef.value?.focus();
};

const openListSearch = async () => {
  listSearchStore.open(route.path);
  await focusSearchInput();
};

const closeListSearch = () => {
  listSearchStore.close();
};

const handleSearchCloseButton = async () => {
  if (listSearchQuery.value) {
    listSearchStore.setQuery("");
    await focusSearchInput();
    return;
  }

  closeListSearch();
};
const add = (route: any) => {
  const routePath = route.path;
  const addMethodMap = {
    "/subs": "addSub",
  };
  methodStore.invokeMethod(addMethodMap[routePath], {});
};

const back = () => {
  if (isNeedBack.value) {
    try {
      if (router.options.history.state.back) {
        router.back();
      } else {
        router.push("/");
      }
    } catch (error) {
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
    showNotify({ title: i18n_global("globalNotify.refresh.loading"), type: "primary" });
    await initStores(true, true, { forceFlows: true });
  }
};
</script>

<style lang="scss">
.nav-bar-wrapper {
  top: 0;
  height: v-bind(navBarHeight);
  z-index: var(--tone-z-header);
  @include centered-fixed-container;

  nav {
    .nut-navbar {
      padding-top: v-bind(navBartop);
      height: v-bind(navBarHeight);
      top: 0;
      box-shadow: none;
      backdrop-filter: blur(var(--nav-bar-blur, 16px));
      -webkit-backdrop-filter: blur(var(--nav-bar-blur, 16px));
      background: var(--nav-bar-color);
      border-bottom: 1px solid var(--tone-border);
      @media screen and (min-width: 768px) {
        border-radius: var(--tone-radius-lg);
        overflow: hidden;
      }
      .nut-navbar__title {
        position: absolute;
        left: 50%;
        top: v-bind(navBartop);
        bottom: 0;
        transform: translateX(-50%);
        width: 53%;
        max-width: calc(100% - 160px);
        min-width: 0;
        margin: 0;
        text-align: center;
        display: flex;
        justify-content: center;
        align-items: center;

        .title {
          min-width: 20px;
          font-size: var(--tone-text-lg);
          font-weight: 600;
          letter-spacing: var(--tone-tracking-heading);
          color: var(--tone-ink);
          display: nowrap;
          -webkit-box-orient: vertical;
          -webkit-line-clamp: 1;
          overflow: hidden;
        }

        .nutui-iconfont {
          margin-left: 5px;
        }
      }
      .icon-group {
        .navBar-left-icon {
          position: absolute;
          top: v-bind(navActionOffset);
          width: 32px;
          height: 32px;
          box-sizing: border-box;
          padding: 0;
          border: 0;
          border-radius: var(--tone-radius-sm);
          margin: 0;
          background: transparent;
          transform: translateY(-50%);
          display: flex;
          align-items: center;
          justify-content: center;
          color: var(--tone-ink-secondary);
          cursor: pointer;
          pointer-events: auto;
          z-index: 3;
          transition: background-color var(--tone-dur-control) var(--tone-ease-out),
            color var(--tone-dur-control) var(--tone-ease-out);

          &:hover {
            background: var(--tone-bg-subtle);
            color: var(--tone-ink);
          }

          &:focus-visible {
            outline: none;
            box-shadow: var(--tone-shadow-focus);
          }

          .icon {
            pointer-events: none;
            width: 14px;
            height: 14px;
            font-size: 14px;
          }

          &.is-active {
            color: var(--tone-ink);
            background: var(--tone-bg-subtle);
          }
        }

        .navBar-left-icon--refresh,
        .navBar-left-icon--add,
        .navBar-left-icon--search {
          left: 7px;
        }
      }
      .nav-search-field {
        position: absolute;
        left: 50%;
        top: v-bind(navBartop);
        bottom: 0;
        width: calc(100% - 220px);
        max-width: 53%;
        min-width: 96px;
        transform: translateX(-50%);
        display: flex;
        align-items: center;
        z-index: 4;
      }

      .nav-search-input {
        width: 100%;
        min-width: 0;
        height: 32px;
        box-sizing: border-box;
        border: 1px solid var(--tone-border-control);
        border-radius: var(--tone-radius-md);
        background: var(--tone-bg-surface);
        color: var(--tone-ink);
        padding: 0 30px 0 10px;
        font-size: var(--tone-text-caption);
        line-height: 32px;
        box-shadow: var(--tone-input-trough);

        &::placeholder {
          color: var(--tone-ink-faint);
        }

        &::-webkit-search-cancel-button,
        &::-webkit-search-decoration {
          -webkit-appearance: none;
          appearance: none;
          display: none;
        }

        &:focus-visible {
          outline: none;
          border-color: var(--tone-primary);
          box-shadow: var(--tone-shadow-focus);
        }
      }

      .nav-search-clear {
        position: absolute;
        right: 6px;
        top: 50%;
        width: 22px;
        height: 22px;
        padding: 0;
        border: 0;
        border-radius: var(--tone-radius-sm);
        margin: 0;
        background: transparent;
        color: var(--tone-ink-muted);
        transform: translateY(-50%);
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        justify-content: center;

        &:hover {
          color: var(--tone-ink);
        }

        &:focus-visible {
          outline: none;
          box-shadow: var(--tone-shadow-focus);
        }

        svg {
          width: 13px;
          height: 13px;
        }
      }
      .fa-plus {
        color: currentColor;
      }
      .fa-arrow-rotate-right {
        color: currentColor;
      }
    }
  }
}

.nav-leading-button {
  position: absolute;
  top: v-bind(navActionOffset);
  left: 10px;
  width: 32px;
  height: 32px;
  box-sizing: border-box;
  padding: 0;
  border: 0;
  border-radius: var(--tone-radius-sm);
  margin: 0;
  background: transparent;
  color: var(--tone-ink-secondary);
  cursor: pointer;
  pointer-events: auto;
  transform: translateY(-50%);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: background-color var(--tone-dur-control) var(--tone-ease-out),
    color var(--tone-dur-control) var(--tone-ease-out);

  &:hover {
    background: var(--tone-bg-subtle);
    color: var(--tone-ink);
  }

  svg {
    width: 14px;
    height: 14px;
  }

  &:focus-visible {
    outline: none;
    box-shadow: var(--tone-shadow-focus);
  }
}

.nav-leading-placeholder {
  width: 32px;
  height: 32px;
}


.icon-back-icon {
  font-size: 14px;
  color: currentColor;
}

.icon-null::before {
  content: "\2003";
}
</style>
