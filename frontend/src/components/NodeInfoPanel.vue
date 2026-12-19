<template>
  <div
    ref="panelRef"
    class="tab-panel-wrapper node-info-panel"
    role="dialog"
    aria-modal="true"
    tabindex="-1"
    :aria-label="$t('comparePage.nodeInfo.node.title')"
  >
    <button
      ref="closeBtnRef"
      type="button"
      class="panel-close-btn tone-touch-target"
      :aria-label="$t('comparePage.actions.close')"
      :title="$t('comparePage.actions.close')"
      @click="closePanel"
    >
      <font-awesome-icon icon="fa-solid fa-xmark" aria-hidden="true" />
    </button>
    <nut-tabs v-model="currentTab" type="smile" class="auto-tab-panel">
      <nut-tabpane :title="$t('comparePage.nodeInfo.node.title')">
        <ul class="info-ul tone-tabular">
          <li class="info-header-row">
            <strong class="node-name">
              <nut-tag class="type-tag">{{ props.nodeInfo.type }} </nut-tag
              >{{ props.nodeInfo.name }}</strong
            >
          </li>
          <li v-for="(value, key) in displayNodeInfo" :key="key" class="info-row">
            <span class="info-key">{{ key }}</span>
            <span class="info-sep" aria-hidden="true">:</span>
            <span class="info-value">{{ value }}</span>
          </li>
        </ul>
      </nut-tabpane>
      <nut-tabpane title="JSON">
        <div class="input-wrapper">
          <nut-textarea :model-value="JSON.stringify(props.nodeInfo, null, 2)" :rows="15" readonly/>
        </div>
      </nut-tabpane>
      <nut-tabpane :title="$t('comparePage.nodeInfo.ipApi.title')">
        <div v-if="ipLoading" class="ip-api-state ip-api-loading">{{ $t('comparePage.nodeInfo.ipApi.loading') }}</div>
        <div v-else-if="ipError" class="ip-api-state">
          <span class="state-title">{{ $t('comparePage.nodeInfo.ipApi.loadFailed') }}</span>
          <nut-button class="ip-api-retry-btn" plain type="primary" size="small" @click="loadIpInfo">{{ $t('comparePage.nodeInfo.ipApi.retry') }}</nut-button>
        </div>
        <ul v-else class="info-ul tone-tabular">
          <li v-for="(value, key) in ipInfo" :key="key" class="info-row">
            <span class="info-key">{{ key }}</span>
            <span class="info-sep" aria-hidden="true">:</span>
            <span class="info-value">{{ typeof value === 'object' ? JSON.stringify(value) : value }}</span>
          </li>
        </ul>
      </nut-tabpane>
    </nut-tabs>
  </div>
  <!-- lock-scroll -->
  <nut-overlay
    v-model:visible="overlayVisible"
    :z-index="1001"
    @click="closePanel"
  ></nut-overlay>
</template>

<script lang="ts" setup>
  import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue';
  import { useCloudflareApi } from '@/api/app';

  const emit = defineEmits(['close']);
  const props = defineProps<{
    nodeInfo: NodeInfo;
  }>();

  const overlayVisible = ref(true);
  const currentTab = ref(0);
  const ipLoading = ref(false);
  const ipError = ref(false);
  const ipInfo = ref<Record<string, unknown>>({});
  const panelRef = ref<HTMLElement | null>(null);
  const closeBtnRef = ref<HTMLButtonElement | null>(null);
  let previouslyFocusedEl: HTMLElement | null = null;
  const api = useCloudflareApi();

  const loadIpInfo = async () => {
    ipLoading.value = true;
    ipError.value = false;
    try {
      const response = await api.getNodeInfo({ server: props.nodeInfo.server });
      ipInfo.value = (response?.data as any)?.data || {};
    } catch {
      ipError.value = true;
    } finally {
      ipLoading.value = false;
    }
  };

  const displayNodeInfo = computed(() => {
    const result = {};
    Object.keys(props.nodeInfo).forEach(key => {
      switch (key) {
        case 'id':
        case 'type':
        case 'name':
          break;
        default:
          result[key] = props.nodeInfo[key];
          break;
      }
    });
    return result;
  });

  const closePanel = () => {
    emit('close');
  };

  const handleKeydown = (event: KeyboardEvent) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      closePanel();
    }
  };

  onMounted(() => {
    previouslyFocusedEl = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    window.addEventListener('keydown', handleKeydown);
    nextTick(() => {
      closeBtnRef.value?.focus() ?? panelRef.value?.focus();
    });
    loadIpInfo();
  });

  onBeforeUnmount(() => {
    window.removeEventListener('keydown', handleKeydown);
    previouslyFocusedEl?.focus?.();
  });
</script>

<style lang="scss" scoped>
  .node-info-panel {
    height: min(560px, calc(100vh - 120px));
    max-height: calc(100vh - 120px);
    display: flex;
    flex-direction: column;
    overflow: hidden;
    padding-bottom: 0;
  }

  .panel-close-btn {
    position: absolute;
    top: 8px;
    right: 8px;
    z-index: 2;
    width: 32px;
    height: 32px;
    padding: 0;
    border: 0;
    border-radius: var(--tone-radius-sm);
    background: transparent;
    color: var(--tone-ink-muted);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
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

    :deep(svg) {
      width: 14px;
      height: 14px;
    }
  }

  .auto-tab-panel {
    display: flex;
    flex-direction: column;
    height: 100%;
    min-height: 0;

    :deep(.nut-tabs__titles) {
      flex-shrink: 0;
      padding-right: 44px;
    }

    :deep(.nut-tabs__content) {
      flex: 1;
      min-height: 0;
      overflow: hidden;
    }

    :deep(.nut-tabpane) {
      height: 100%;
      overflow-y: auto;
      padding: 16px 20px 20px;
      box-sizing: border-box;
      text-align: left;
    }
  }

  .type-tag {
    color: var(--tone-ink) !important;
    border: 1px solid var(--tone-border-control) !important;
    background: var(--tone-bg-subtle) !important;
    border-radius: var(--tone-radius-sm) !important;
    margin-right: 6px;
  }

  .node-name {
    font-size: var(--tone-text-caption);
    font-weight: 500;
    color: var(--tone-ink);
    overflow: hidden;
    text-overflow: ellipsis;
    display: -webkit-box;
    -webkit-line-clamp: 3;
    -webkit-box-orient: vertical;
  }

  .info-ul {
    margin: 0;
    padding: 0;
    list-style: none;
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    justify-content: flex-start;
    width: 100%;
    font-size: var(--tone-text-xs);

    .info-header-row {
      width: 100%;
      margin-bottom: 12px;
      padding-bottom: 10px;
      border-bottom: 1px solid var(--tone-border);
    }

    .info-row {
      width: 100%;
      display: flex;
      align-items: baseline;
      gap: 6px;
      padding: 6px 0;
      border-bottom: 1px solid var(--tone-border-subtle);
      color: var(--tone-ink-secondary);
      overflow-wrap: anywhere;
    }

    .info-key {
      color: var(--tone-ink-muted);
      font-weight: 500;
      flex-shrink: 0;
    }

    .info-sep {
      color: var(--tone-ink-faint);
      flex-shrink: 0;
    }

    .info-value {
      color: var(--tone-ink);
      min-width: 0;
      overflow-wrap: anywhere;
    }
  }

  .ip-api-state {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: flex-start;
    padding: 40px 20px;
    text-align: center;
  }

  .ip-api-loading {
    color: var(--tone-ink-muted);
  }

  .state-title {
    color: var(--tone-ink-muted);
  }

  .ip-api-retry-btn {
    margin-top: 12px;
  }

  .input-wrapper {
    display: flex;
    align-items: flex-start;
    height: 100%;

    :deep(.nut-textarea) {
      width: 100%;
      background: var(--tone-bg-subtle);
      border-radius: var(--tone-radius-md);
      padding: 10px 12px;
      color: var(--tone-ink);
      border: 1px solid var(--tone-border-control-soft, var(--tone-border));
      box-sizing: border-box;

      textarea {
        color: inherit;
        font-family: var(--tone-font-mono);
        font-variant-numeric: tabular-nums;
      }
    }
  }

  @media (pointer: coarse), (max-width: 767px) {
    .panel-close-btn {
      width: 44px;
      height: 44px;
      top: 4px;
      right: 4px;
    }

    .auto-tab-panel :deep(.nut-tabs__titles) {
      padding-right: 52px;
    }
  }
</style>
