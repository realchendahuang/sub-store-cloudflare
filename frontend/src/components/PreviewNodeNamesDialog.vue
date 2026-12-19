<template>
  <nut-dialog
    v-model:visible="dialogVisible"
    teleport="#app"
    pop-class="preview-node-names-dialog auto-dialog"
    :title="title"
    text-align="left"
    close-on-popstate
    @closed="handleClosed"
  >
    <div class="preview-node-names-content tone-tabular">
      <p class="preview-node-names-desc">
        {{ t('comparePage.nodeNames.descriptionBefore') }}
        {{ t('comparePage.nodeNames.aiLink') }}
      </p>
      <textarea
        ref="textareaRef"
        class="preview-node-names-textarea"
        :value="nodeNamesText"
        readonly
      />
    </div>
    <template #footer>
      <nut-button
        size="small"
        plain
        type="primary"
        class="preview-node-names-footer-button"
        @click="copyNodeNames"
      >
        {{ t('comparePage.nodeNames.copyAll') }}
      </nut-button>
      <nut-button
        size="small"
        type="primary"
        class="preview-node-names-footer-button"
        @click="copyPrompt"
      >
        {{ t('comparePage.nodeNames.copyPrompt') }}
      </nut-button>
    </template>
  </nut-dialog>
</template>

<script lang="ts" setup>
import { Toast } from '@nutui/nutui';
import { useClipboard } from '@vueuse/core';
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue';
import useV3Clipboard from 'vue-clipboard3';
import { useI18n } from 'vue-i18n';
import {
  formatPreviewNodeInfoPrompt,
  formatPreviewNodeNames,
  PreviewNodeInfo,
  PreviewNodeNameSide,
} from '@/utils/previewNodeNames';

const props = defineProps<{
  side: PreviewNodeNameSide;
  nodeInfos: PreviewNodeInfo[];
}>();

const emit = defineEmits(['close']);

const dialogVisible = ref(true);
const textareaRef = ref<HTMLTextAreaElement | null>(null);
let previouslyFocusedEl: HTMLElement | null = null;
let closedEmitted = false;

const handleClosed = () => {
  if (closedEmitted) return;
  closedEmitted = true;
  emit('close');
};

const handleKeydown = (event: KeyboardEvent) => {
  if (event.key === 'Escape' && dialogVisible.value) {
    event.preventDefault();
    dialogVisible.value = false;
    handleClosed();
  }
};

onMounted(() => {
  previouslyFocusedEl = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  window.addEventListener('keydown', handleKeydown);
  nextTick(() => {
    textareaRef.value?.focus();
  });
});

onBeforeUnmount(() => {
  window.removeEventListener('keydown', handleKeydown);
  previouslyFocusedEl?.focus?.();
});

const { t } = useI18n();
const { copy, isSupported } = useClipboard();
const { toClipboard: copyFallback } = useV3Clipboard();

const sideLabel = computed(() => {
  return props.side === 'after'
    ? t('comparePage.remain.afterIndicator')
    : t('comparePage.remain.beforeIndicator');
});

const title = computed(() => {
  return t('comparePage.nodeNames.title', { side: sideLabel.value });
});

const nodeNamesText = computed(() => {
  return formatPreviewNodeNames(props.nodeInfos);
});

const promptText = computed(() => {
  return formatPreviewNodeInfoPrompt(props.nodeInfos);
});

const copyText = async (text: string, successText: string) => {
  try {
    if (isSupported) {
      await copy(text);
    } else {
      await copyFallback(text);
    }
    Toast.text(successText);
  } catch (e) {
    Toast.fail(t('comparePage.nodeNames.copyFailed', { e: e?.message ?? e }));
  }
};

const copyNodeNames = async () => {
  await copyText(nodeNamesText.value, t('comparePage.nodeNames.copyAllSucceed'));
};

const copyPrompt = async () => {
  await copyText(promptText.value, t('comparePage.nodeNames.copyPromptSucceed'));
};
</script>

<style lang="scss" scoped>
.preview-node-names-content {
  display: flex;
  flex-direction: column;
  gap: 12px;
  width: min(72vw, 520px);
  max-width: 100%;
  color: var(--tone-ink-secondary);
}

.preview-node-names-desc {
  margin: 0;
  color: var(--tone-ink-muted);
  font-size: var(--tone-text-sm);
  line-height: var(--tone-leading-normal);
  text-align: left;

  a {
    color: var(--tone-ink);
    text-decoration: underline;
    text-underline-offset: 2px;
  }
}

.preview-node-names-textarea {
  width: 100%;
  height: 220px;
  padding: 10px 12px;
  resize: none;
  border: 1px solid var(--tone-border-control);
  border-radius: var(--tone-radius-md);
  color: var(--tone-ink);
  background: var(--tone-bg-subtle);
  font-family: var(--tone-font-mono);
  font-size: var(--tone-text-xs);
  font-variant-numeric: tabular-nums;
  line-height: 1.5;
  white-space: pre;
  overflow: auto;

  &:focus-visible {
    outline: none;
    border-color: var(--tone-primary);
    box-shadow: var(--tone-shadow-focus);
  }
}

.preview-node-names-footer-button {
  min-width: 96px;
}

@media (pointer: coarse), (max-width: 767px) {
  .preview-node-names-footer-button {
    min-height: 44px;
  }
}

@media screen and (max-width: 520px) {
  .preview-node-names-content {
    width: 76vw;
  }

  .preview-node-names-textarea {
    height: 180px;
  }
}
</style>
