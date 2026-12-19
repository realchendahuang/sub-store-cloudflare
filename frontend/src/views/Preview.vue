<template>
  <Teleport to="#app" :disabled="!!url">
    <div
      class="compare-page-wrapper"
      :class="{ 'compare-page-wrapper-overlay': !url }"
      :role="!url ? 'dialog' : undefined"
      :aria-modal="!url ? 'true' : undefined"
      :aria-label="!url ? $t('comparePage.title') : undefined"
      :style="{ height: url ? 'calc(100vh - 80px)' : '100vh' }"
    >
      <header class="compare-page-header" :class="{ 'preview-popup-header': !url }">
        <template v-if="url">
          <h1>
            <button
              type="button"
              class="title copy-url-btn tone-touch-target"
              @click="copyUrl"
            >
              <font-awesome-icon class="copy" icon="fa-solid fa-clone" aria-hidden="true" />
              <span class="titleText">{{ t("comparePage.subscriptionPreviewCopyLabel") }}</span>
            </button>
            <span class="displayName">
              <a class="url" :href="url" target="_blank" rel="noopener noreferrer">{{ url }}</a>
            </span>
          </h1>
        </template>
        <template v-else>
          <div class="btn-groups preview-leading">
            <button
              ref="closeBtnRef"
              type="button"
              class="btn close tone-touch-target"
              :aria-label="$t('comparePage.actions.close')"
              :title="$t('comparePage.actions.close')"
              @click="clickClose"
            >
              <font-awesome-icon icon="fa-solid fa-xmark" aria-hidden="true" />
            </button>
            <button
              v-if="showRefresh"
              type="button"
              class="btn refresh tone-touch-target"
              :aria-label="$t('comparePage.actions.refresh')"
              :title="$t('comparePage.actions.refresh')"
              @click="emit('refresh')"
            >
              <font-awesome-icon icon="fa-solid fa-arrows-rotate" aria-hidden="true" />
            </button>
          </div>
          <h1 class="preview-popup-title">{{ $t(`comparePage.title`) }}</h1>
          <div class="btn-groups preview-trailing" />
        </template>
      </header>
      <cmView :isReadOnly="false" id="subscriptionPreview" />
    </div>
  </Teleport>
</template>

<script lang="ts" setup>
import axios from 'axios';
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch, watchEffect } from "vue";
import { useI18n } from "vue-i18n";
import { useClipboard } from "@vueuse/core";
import useV3Clipboard from "vue-clipboard3";
import { useAppNotifyStore } from "@/store/appNotify";
import cmView from "@/views/editCode/cmView.vue";
import { useCodeStore } from "@/store/codeStore";
import { useRoute } from 'vue-router';

const cmStore = useCodeStore();
const { copy, isSupported } = useClipboard();
const { toClipboard: copyFallback } = useV3Clipboard();
const { showNotify } = useAppNotifyStore();

const { t } = useI18n();

const route = useRoute();
const { url } = route.query as { url: string };

watchEffect(async () => {
  if (url) {
    try {
      cmStore.setEditCode('subscriptionPreview', 'Loading...')
      const response = await axios.get(url as string, {
        responseType: 'text',
        transformResponse: [(data) => data],
      })
      cmStore.setEditCode('subscriptionPreview', response.data || '')
    } catch (error) {
      let data = error.response?.data
      if (data) {
        try {
          data = JSON.stringify(JSON.parse(error.response?.data), null, 2)
        } catch (e) {
          
        }
      }
      console.error('Error fetching URL:', error, data)
      cmStore.setEditCode('subscriptionPreview', `Error: ${
      error.response ? `${error.response.status} ${error.response.statusText}\n\n${data}` : error.message
      }`)
      showNotify({ title: t("comparePage.subscriptionPreviewLoadFailed", { e: error.message }) })
    }
  }
  if (route.query.name) {
    document.title = `${route.query.name} - Sub Store`
  }
})

const props = defineProps<{
  previewData: any;
  name: string;
  showRefresh?: boolean;
}>(); 

const showRefresh = computed(() => props.showRefresh !== false);

const emit = defineEmits(["closePreview", "refresh"]);

const displayName = computed(() => {
  if(route.query.name) return route.query.name
  return props.name;
});

watch(() => props.previewData?.processed, (val) => {
  if (!url && val != null) {
    cmStore.setEditCode('subscriptionPreview', val)
  }
}, { immediate: true });

 
const closeBtnRef = ref<HTMLButtonElement | null>(null);
let previouslyFocusedEl: HTMLElement | null = null;

const clickClose = () => {
  emit("closePreview");
};

const handleKeydown = (event: KeyboardEvent) => {
  if (!url && event.key === "Escape" && !event.defaultPrevented) {
    event.preventDefault();
    clickClose();
  }
};

onMounted(() => {
  if (!url) {
    previouslyFocusedEl = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    window.addEventListener("keydown", handleKeydown);
    nextTick(() => {
      closeBtnRef.value?.focus();
    });
  }
});

onBeforeUnmount(() => {
  window.removeEventListener("keydown", handleKeydown);
  if (!url) {
    previouslyFocusedEl?.focus?.();
  }
});
const copyUrl = async () => {
  if (isSupported) {
    await copy(url);
  } else {
    await copyFallback(url);
  }
  showNotify({ title: t("comparePage.subscriptionPreviewCopied", { url }) });
};
</script>

<style lang="scss" scoped>
.compare-page-header {
  padding: env(safe-area-inset-top) var(--safe-area-side) 0;
  position: sticky;
  top: 0;
  z-index: var(--tone-z-header);
  display: flex;
  gap: 12px;
  justify-content: space-between;
  align-items: center;
  min-height: var(--compare-header-offset);
  box-sizing: border-box;
  border-bottom: 1px solid var(--tone-border);
  color: var(--tone-ink);
  background: var(--tone-bg);
  width: 100%;

  &.preview-popup-header {
    display: grid;
    grid-template-columns: 1fr auto 1fr;
    gap: 0;
  }

  .copy-url-btn {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 4px 8px;
    font-size: var(--tone-text-caption);
    font-weight: 500;
    color: var(--tone-ink-secondary);
    white-space: nowrap;
    min-width: 0;

    .copy {
      font-size: 14px;
      flex-shrink: 0;
    }

    .titleText {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
  }
  .displayName {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    min-width: 0;
    overflow: hidden;
    flex: 1;
    .displayNameText,
    .url {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      display: block;
    }
    > svg {
      flex-shrink: 0;
    }
    .copy {
      cursor: pointer;
      font-size: 16px;
      flex-shrink: 0;
    }
    .url {
      font-family: var(--tone-font-mono);
      font-size: var(--tone-text-xs);
      text-decoration: underline;
      text-underline-offset: 2px;
    }
  }
  h1 {
    display: flex;
    align-items: center;
    gap: 8px;
    flex: 1;
    min-width: 0;
    margin: 0;
    font-size: var(--tone-text-lg);
    line-height: 1;
    font-weight: 500;

    > svg {
      width: 20px;
      height: 20px;
      flex-shrink: 0;
    }

    span {
      font-size: var(--tone-text-caption);
      color: var(--tone-ink-secondary);

      > svg {
        color: var(--tone-ink-muted);
      }
    }
  }

  button {
    cursor: pointer;
    background: none;
    border: none;
    border-radius: var(--tone-radius-sm);
    font-size: 18px;
    padding: 8px;
    color: var(--tone-ink-muted);
    display: flex;
    justify-content: center;
    align-items: center;
    margin: 0;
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

    &.refresh {
      font-size: 16px;
    }
  }
  .btn-groups {
    display: flex;
    align-items: center;
    flex-shrink: 0;
    gap: 10px;
  }
}

.compare-page-header .preview-leading {
  gap: 0;
  justify-content: flex-start;
}

.compare-page-header .preview-trailing {
  grid-column: 3;
  justify-self: end;
  gap: 0;
  justify-content: flex-end;
}

.compare-page-header .preview-leading button,
.compare-page-header .preview-trailing button {
  width: 32px;
  height: 32px;
  padding: 0;
  color: var(--tone-ink-secondary);
  display: inline-flex;
  align-items: center;
  justify-content: center;

  :deep(svg) {
    width: 14px;
    height: 14px;
    font-size: 14px;
  }
}

@media (pointer: coarse), (max-width: 767px) {
  .compare-page-header .preview-leading button,
  .compare-page-header .preview-trailing button {
    width: 44px;
    height: 44px;
  }
}

.compare-page-header .preview-popup-title {
  grid-column: 2;
  justify-self: center;
  display: block;
  flex: none;
  margin: 0;
  min-width: 20px;
  font-size: var(--tone-text-lg);
  line-height: 1;
  font-weight: 600;
  color: var(--tone-ink);
  text-align: center;
  overflow: hidden;
}

.compare-page-wrapper {
  --compare-header-height: 56px;
  --compare-header-offset: calc(var(--compare-header-height) + env(safe-area-inset-top));
  width: 100%;
  height: 100vh;
  z-index: var(--tone-z-modal);
  overflow-x: hidden;
  overflow-y: auto;
  -webkit-overflow-scrolling: touch;
  display: flex;
  flex-direction: column;
  align-items: center;
  background: var(--tone-bg);
  .cmviewRef {
    width: 100%;
  }
  @media screen and (min-width: 768px) {
    .compare-page-header,
    .cmviewRef {
      width: 85%;
      max-width: 800px;
    }
  }

  @media screen and (min-width: 900px) {
    .compare-page-header,
    .cmviewRef {
      width: 80%;
      max-width: 900px;
    }
  }

  @media screen and (min-width: 1200px) {
    .compare-page-header,
    .cmviewRef {
      width: 75%;
      max-width: 1000px;
    }
  }
}

.compare-page-wrapper-overlay {
  position: fixed;
  inset: 0;
  width: 100vw;
}

</style>
