<template>
  <Teleport to="#app">
    <div
      class="compare-page-wrapper"
      role="dialog"
      aria-modal="true"
      :aria-label="$t('comparePage.title')"
    >
      <header class="compare-page-header preview-popup-header">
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
      </header>
      <div class="compare-page-body">
        <div class="block-wrapper">
          <!--块标题-->
          <div class="sticky-title-wrapperse compare-title tone-tabular">
            <p>
              <span>{{ $t(`comparePage.remain.title`) }}({{ remainDesc }})</span>
              <button
                v-if="filteredOriginalData.length > 0"
                type="button"
                class="filter-jump-btn tone-tabular"
                @click="goToFilterRef"
              >
                {{ $t(`comparePage.filter.title`) }}({{ filterDesc }})
              </button>
            </p>
          </div>

          <!--指示器说明-->
          <div class="compare-des">      
            <span class="indicator-group">
              <button
                type="button"
                :aria-disabled="!hasOriginalData"
                :aria-pressed="isOriginalVisible"
                :title="
                  !hasOriginalData
                    ? $t('comparePage.remain.indicatorDisabledTips', {
                        side: $t('comparePage.remain.beforeIndicator'),
                      })
                    : ''
                "
                :class="[
                  'original-item',
                  'indicator',
                  !hasOriginalData && 'is-disabled',
                  isOriginalVisible ? 'is-active' : 'is-inactive',
                ]"
                @click="toggleOriginalVisible"
              >
                {{ $t(`comparePage.remain.beforeIndicator`) }}
              </button>
              <button
                type="button"
                :aria-disabled="!hasOriginalData"
                :class="['node-names-action', !hasOriginalData && 'is-disabled']"
                :title="
                  !hasOriginalData
                    ? $t('comparePage.remain.indicatorDisabledTips', {
                        side: $t('comparePage.remain.beforeIndicator'),
                      })
                    : $t('comparePage.nodeNames.entry')
                "
                @click.stop="openNodeNamesDialog('before')"
              >
                <font-awesome-icon icon="fa-solid fa-clone" />
                {{ $t('comparePage.nodeNames.entry') }}
              </button>
            </span>

            <span class="indicator-group">
              <button
                type="button"
                :aria-disabled="!hasProcessedData"
                :aria-pressed="isProcessedVisible"
                :title="
                  !hasProcessedData
                    ? $t('comparePage.remain.indicatorDisabledTips', {
                        side: $t('comparePage.remain.afterIndicator'),
                      })
                    : ''
                "
                :class="[
                  'processed-item',
                  'indicator',
                  !hasProcessedData && 'is-disabled',
                  isProcessedVisible ? 'is-active' : 'is-inactive',
                ]"
                @click="toggleProcessedVisible"
              >
                {{ $t(`comparePage.remain.afterIndicator`) }}
              </button>
              <button
                type="button"
                :aria-disabled="!hasProcessedData"
                :class="['node-names-action', !hasProcessedData && 'is-disabled']"
                :title="
                  !hasProcessedData
                    ? $t('comparePage.remain.indicatorDisabledTips', {
                        side: $t('comparePage.remain.afterIndicator'),
                      })
                    : $t('comparePage.nodeNames.entry')
                "
                @click.stop="openNodeNamesDialog('after')"
              >
                <font-awesome-icon icon="fa-solid fa-clone" />
                {{ $t('comparePage.nodeNames.entry') }}
              </button>
            </span>
          </div>

          <!--表格内容-->
          <table
            class="tone-table compare-table-body"
            :class="{
              'compare-table-body--paired':
                isProcessedVisible && isOriginalVisible,
            }"
          >
            <thead class="compare-table-head">
              <tr class="compare-table-head-row">
                <th v-for="title in titleList" :key="title" scope="col">
                  {{ $t(`comparePage.tableHead.${title}`) }}
                </th>
              </tr>
            </thead>
            <tbody>
              <template v-for="[processed = {}, original] in data" :key="processed.id">
                <tr
                  v-if="isProcessedVisible"
                  class="compare-table-row processed-tr"
                  :class="{ 'processed-tr--unpaired': !hasNodeDisplayInfo(original) }"
                  tabindex="0"
                  role="button"
                  @click="openNodeInfoPanel(processed)"
                  @keydown.enter.prevent="openNodeInfoPanel(processed)"
                  @keydown.space.prevent="openNodeInfoPanel(processed)"
                >
                  <td class="processed-item">
                    <div class="name-wrapper">
                      <div>
                        <nut-tag class="type-tag">{{ processed.type }}</nut-tag
                        >{{ processed.name }}
                      </div>
                      <div v-if="formatNodeEndpoint(processed)" class="endpoint-text tone-tabular">{{ formatNodeEndpoint(processed) }}</div>
                    </div>
                  </td>
                  <td>
                    <span :class="processed.udp ? 'item-true' : 'item-false'">
                      <font-awesome-icon
                        v-if="processed.udp"
                        icon="fa-solid fa-check"
                        aria-hidden="true"
                      />
                    </span>
                  </td>
                  <td>
                    <span :class="(processed.tfo || processed['fast-open']) ? 'item-true' : 'item-false'">
                      <font-awesome-icon
                        v-if="(processed.tfo || processed['fast-open'])"
                        icon="fa-solid fa-check"
                        aria-hidden="true"
                      />
                    </span>
                  </td>
                  <td>
                    <span
                      :class="
                        processed['skip-cert-verify'] ? 'item-true' : 'item-false'
                      "
                      ><font-awesome-icon
                        v-if="processed['skip-cert-verify']"
                        icon="fa-solid fa-check"
                        aria-hidden="true"
                    /></span>
                  </td>
                  <td>
                    <span :class="processed.aead ? 'item-true' : 'item-false'"
                      ><font-awesome-icon
                        v-if="processed.aead"
                        icon="fa-solid fa-check"
                        aria-hidden="true"
                    /></span>
                  </td>
                </tr>
                <tr
                  v-if="isOriginalVisible && hasNodeDisplayInfo(original)"
                  class="compare-table-row original-tr"
                  tabindex="0"
                  role="button"
                  @click="openNodeInfoPanel(original)"
                  @keydown.enter.prevent="openNodeInfoPanel(original)"
                  @keydown.space.prevent="openNodeInfoPanel(original)"
                >
                  <td class="original-item">
                    <div class="name-wrapper">
                      <div>
                        {{ original.name }}
                      </div>
                      <div v-if="formatNodeEndpoint(original)" class="endpoint-text tone-tabular">{{ formatNodeEndpoint(original) }}</div>
                    </div>
                  </td>
                  <td>
                    <span :class="original.udp ? 'item-true' : 'item-false'">
                      <font-awesome-icon
                        v-if="original.udp"
                        icon="fa-solid fa-check"
                        aria-hidden="true"
                      />
                    </span>
                  </td>
                  <td>
                    <span :class="(original.tfo || original['fast-open']) ? 'item-true' : 'item-false'">
                      <font-awesome-icon
                        v-if="(original.tfo || original['fast-open'])"
                        icon="fa-solid fa-check"
                        aria-hidden="true"
                      />
                    </span>
                  </td>
                  <td>
                    <span
                      :class="
                        original['skip-cert-verify'] ? 'item-true' : 'item-false'
                      "
                      ><font-awesome-icon
                        v-if="original['skip-cert-verify']"
                        icon="fa-solid fa-check"
                        aria-hidden="true"
                    /></span>
                  </td>
                  <td>
                    <span :class="original.aead ? 'item-true' : 'item-false'"
                      ><font-awesome-icon
                        v-if="original.aead"
                        icon="fa-solid fa-check"
                        aria-hidden="true"
                    /></span>
                  </td>
                </tr>
              </template>
            </tbody>
          </table>
        </div>

        <nut-divider
          v-if="filteredOriginalData.length > 0"
          class="divider"
          dashed
          hairline
          :style="{
            padding: '0 16px',
          }"
          >{{ $t(`comparePage.divider`) }}
        </nut-divider>

        <div ref="filterRef" class="block-wrapper" v-if="filteredOriginalData.length > 0">
          <!--块标题-->
          <div class="sticky-title-wrapperse compare-title tone-tabular">
            <p>{{ $t(`comparePage.filter.title`) }}({{ filterDesc }})</p>
          </div>

          <!--表格内容-->
          <table class="tone-table compare-table-body">
            <thead class="compare-table-head filter-table-head">
              <tr class="compare-table-head-row">
                <th v-for="title in titleList" :key="title" scope="col">
                  {{ $t(`comparePage.tableHead.${title}`) }}
                </th>
              </tr>
            </thead>
            <tbody>
              <template v-for="node in filteredOriginalData" :key="node.id">
                <tr
                  class="compare-table-row original-tr"
                  tabindex="0"
                  role="button"
                  @click="openNodeInfoPanel(node)"
                  @keydown.enter.prevent="openNodeInfoPanel(node)"
                  @keydown.space.prevent="openNodeInfoPanel(node)"
                >
                  <td class="original-item">
                    <div class="name-wrapper">
                      <div>
                        <nut-tag class="type-tag">{{ node.type }} </nut-tag
                        >{{ node.name }}
                      </div>
                      <div v-if="formatNodeEndpoint(node)" class="endpoint-text tone-tabular">{{ formatNodeEndpoint(node) }}</div>
                    </div>
                  </td>
                  <td>
                    <span :class="node.udp ? 'item-true' : 'item-false'">
                      <font-awesome-icon
                        v-if="node.udp"
                        icon="fa-solid fa-check"
                        aria-hidden="true"
                      />
                    </span>
                  </td>
                  <td>
                    <span :class="(node.tfo || node['fast-open']) ? 'item-true' : 'item-false'">
                      <font-awesome-icon
                        v-if="(node.tfo || node['fast-open'])"
                        icon="fa-solid fa-check"
                        aria-hidden="true"
                      />
                    </span>
                  </td>
                  <td>
                    <span
                      :class="
                        node['skip-cert-verify'] ? 'item-true' : 'item-false'
                      "
                      ><font-awesome-icon
                        v-if="node['skip-cert-verify']"
                        icon="fa-solid fa-check"
                        aria-hidden="true"
                    /></span>
                  </td>
                  <td>
                    <span :class="node.aead ? 'item-true' : 'item-false'"
                      ><font-awesome-icon
                        v-if="node.aead"
                        icon="fa-solid fa-check"
                        aria-hidden="true"
                    /></span>
                  </td>
                </tr>
              </template>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <NodeInfoPanel
      :key="nodeInfoPanelKey"
      :nodeInfo="nodeInfo"
      v-if="nodeInfoIsVisible"
      @close="closeNodeInfoPanel"
    />
    <PreviewNodeNamesDialog
      v-if="nodeNamesDialogVisible"
      :side="nodeNamesDialogSide"
      :node-infos="activeNodeInfos"
      @close="closeNodeNamesDialog"
    />
  </Teleport>
</template>

<script lang="ts" setup>
  import NodeInfoPanel from '@/components/NodeInfoPanel.vue';
  import PreviewNodeNamesDialog from '@/components/PreviewNodeNamesDialog.vue';
  import { useSubsStore } from '@/store/subs';
  import { extractPreviewNodeInfos, PreviewNodeNameSide } from '@/utils/previewNodeNames';
  import { computed, nextTick, onBeforeUnmount, onMounted, ref, toRaw, watch } from 'vue';

  const subsStore = useSubsStore();
  const props = defineProps<{
    compareData: any;
    name: string;
    showRefresh?: boolean;
  }>();

  const showRefresh = computed(() => props.showRefresh !== false);

  const titleList = ['name', 'udp', 'tfo', 'skip-cert-verify', 'aead'];

  const emit = defineEmits(['closeCompare', 'refresh']);

  const filterRef = ref(null);
  const closeBtnRef = ref<HTMLButtonElement | null>(null);
  let previouslyFocusedEl: HTMLElement | null = null;
  const isOriginalVisible = ref(false);
  const isProcessedVisible = ref(true);

  const nodeInfoIsVisible = ref(false);
  const nodeInfoPanelKey = ref(0);
  const nodeInfo = ref<NodeInfo>(null);
  const nodeNamesDialogVisible = ref(false);
  const nodeNamesDialogSide = ref<PreviewNodeNameSide>('after');

  const displayName = computed(() => {
    const sub = subsStore.getOneSub(props.name) || subsStore.getOneCollection(props.name);
    return sub?.displayName || sub?.['display-name'] || props.name;
  });

  const toggleVisibility = (
    currentVisible: { value: boolean },
    otherVisible: { value: boolean },
    hasData: boolean,
  ) => {
    if (currentVisible.value) {
      if (!otherVisible.value) {
        return;
      }

      currentVisible.value = false;
      return;
    }

    if (!hasData) {
      return;
    }

    currentVisible.value = true;
  };

  const toggleProcessedVisible = () => {
    toggleVisibility(
      isProcessedVisible,
      isOriginalVisible,
      processedData.value.length > 0,
    );
  };

  const toggleOriginalVisible = () => {
    toggleVisibility(
      isOriginalVisible,
      isProcessedVisible,
      originalData.value.length > 0,
    );
  };

  const processedData = computed(() => props.compareData?.processed || []);
  const originalData = computed(() => props.compareData?.original || []);
  const hasProcessedData = computed(() => processedData.value.length > 0);
  const hasOriginalData = computed(() => originalData.value.length > 0);

  watch(
    () => props.compareData,
    () => {
      isOriginalVisible.value = hasOriginalData.value;
      isProcessedVisible.value = hasProcessedData.value;
    },
    { immediate: true },
  );

  const processedNodeInfos = computed(() => extractPreviewNodeInfos(processedData.value));
  const originalNodeInfos = computed(() => extractPreviewNodeInfos(originalData.value));
  const hasNodeNamesData = (side: PreviewNodeNameSide) => {
    return side === 'after' ? hasProcessedData.value : hasOriginalData.value;
  };
  const activeNodeInfos = computed(() => {
    return nodeNamesDialogSide.value === 'after'
      ? processedNodeInfos.value
      : originalNodeInfos.value;
  });
  const data = computed(() => {
    const original = originalData.value;
    const result = [];
    for (let i = 0; i < processedData.value.length; i++) {
      const item = [];
      item.push(processedData.value[i]);
      const id = processedData.value[i].id;
      const originalItem = original.find(item => item.id === id);
      item.push(originalItem);
      result.push(item);
    }
    return result;
  });

  const normalizeEndpointPart = (value: unknown) => {
    if (value == null) {
      return '';
    }

    if (Array.isArray(value)) {
      return value
        .map(item => normalizeEndpointPart(item))
        .filter(Boolean)
        .join(',');
    }

    return String(value).trim();
  };

  const formatNodeEndpoint = (node: Record<string, any> | null | undefined) => {
    const host = normalizeEndpointPart(node?.server)
      || normalizeEndpointPart(node?.addresses);
    const port = normalizeEndpointPart(node?.port ?? node?.['local-port']);

    if (host && port) {
      return `${host}:${port}`;
    }

    return host || port;
  };

  const hasNodeDisplayInfo = (node: Record<string, any> | null | undefined) => {
    return Boolean(node?.name || node?.type || formatNodeEndpoint(node));
  };

  // 被过滤掉的节点：original 中未被 processed 匹配到的
  const filteredOriginalData = computed(() => {
    const original = originalData.value;
    const processedIds = new Set(processedData.value.map(item => item.id));
    return original.filter(item => !processedIds.has(item.id));
  });

  const remainDesc = computed(() => {
    const remainSize = processedData.value?.length || 0
    const filterSize = filteredOriginalData.value?.length || 0
    const totalSize = remainSize + filterSize
    if (!remainSize) {
      return 0
    }
    return filterSize > 0 ? `${remainSize}/${totalSize}` : remainSize
  });
  const filterDesc = computed(() => {
    const remainSize = processedData.value?.length || 0
    const filterSize = filteredOriginalData.value?.length || 0
    const totalSize = remainSize + filterSize
    if (!filterSize) {
      return 0
    }
    return remainSize > 0 ? `${filterSize}/${totalSize}` : filterSize
  });

  const goToFilterRef = () => {
    filterRef.value?.scrollIntoView()
  }

  const clickClose = () => {
    emit('closeCompare');
  };

  const openNodeNamesDialog = (side: PreviewNodeNameSide) => {
    if (!hasNodeNamesData(side)) {
      return;
    }

    nodeNamesDialogSide.value = side;
    nodeNamesDialogVisible.value = true;
  };

  const closeNodeNamesDialog = () => {
    nodeNamesDialogVisible.value = false;
  };

  const closeNodeInfoPanel = () => {
    nodeInfoIsVisible.value = false;
    nodeInfo.value = null;
  };

  const openNodeInfoPanel = (val: NodeInfo) => {
    const nodeData = toRaw(val);
    nodeInfo.value = nodeData;
    nodeInfoIsVisible.value = true;
    nodeInfoPanelKey.value += 1;
  };

  const handleKeydown = (event: KeyboardEvent) => {
    if (
      event.key === 'Escape' &&
      !event.defaultPrevented &&
      !nodeInfoIsVisible.value &&
      !nodeNamesDialogVisible.value
    ) {
      event.preventDefault();
      clickClose();
    }
  };

  onMounted(() => {
    previouslyFocusedEl = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    window.addEventListener('keydown', handleKeydown);
    nextTick(() => {
      closeBtnRef.value?.focus();
    });
  });

  onBeforeUnmount(() => {
    window.removeEventListener('keydown', handleKeydown);
    previouslyFocusedEl?.focus?.();
  });
</script>

<style lang="scss" scoped>
  .type-tag {
    padding: 2px 6px;
    border-radius: var(--tone-radius-sm);
    line-height: 1;
    margin-right: 4px;
    font-size: var(--tone-text-xs);
    font-weight: 500;
    color: var(--tone-ink-secondary);
    background: var(--tone-bg-subtle);
  }

  .item-true {
    color: var(--tone-ink);
  }

  .item-false {
    width: 8px;
    height: 1px;
    border-radius: 2px;
    background: var(--tone-ink-faint);
  }

  .name-wrapper {
    display: flex;
    flex-direction: column;
    flex: 1;
    width: 100%;
    min-width: 0;

    > div {
      width: 100%;
      min-width: 0;
      max-width: 100%;
      white-space: normal;
      overflow-wrap: anywhere;
      word-break: break-all;
    }
  }

  .compare-table-body {
    display: block;
    width: 100%;

    thead,
    tbody {
      display: block;
      width: 100%;
    }

    th,
    td {
      border-bottom: none;
      padding: 0;
    }

    tbody tr:hover td {
      background-color: transparent;
    }

    .compare-table-row {
      padding-top: 14px;
      padding-bottom: 14px;
      border-bottom: 1px solid var(--tone-border-subtle);
      transition: background-color var(--tone-dur-control) var(--tone-ease-out);

      &:hover {
        background: var(--tone-bg-hover, var(--tone-bg-subtle));
      }

      &:focus-visible {
        outline: none;
        box-shadow: inset 0 0 0 2px var(--tone-accent, var(--tone-primary));
        background: var(--tone-bg-hover, var(--tone-bg-subtle));
      }
    }

    &--paired {
      .processed-tr {
        padding-bottom: 0;
        border-bottom: none;
      }

      .processed-tr--unpaired {
        padding-bottom: 14px;
        border-bottom: 1px solid var(--tone-border-subtle);
      }

      .original-tr {
        padding-top: 10px;
      }
    }
  }

  .compare-table-row {
    padding: 0 var(--safe-area-side);
    width: 100%;
    cursor: pointer;
    box-sizing: border-box;
  }

  .compare-table-head-row {
    padding: 10px var(--safe-area-side);
    width: 100%;
    box-sizing: border-box;
  }

  .compare-table-head-row,
  .compare-table-row {
    margin: 0;
    display: grid;
    grid-template-columns: 46% 1fr 1fr 1fr 1fr;

    th,
    td {
      display: flex;
      justify-content: center;
      align-items: center;
      min-width: 0;
      background: transparent;
    }

    th:first-child,
    td:first-child {
      justify-content: start;
    }
  }

  .compare-table-head {
    position: sticky;
    z-index: 7;
    top: calc(var(--compare-header-offset) + 62px);
    border-bottom: 1px solid var(--tone-border);
    font-weight: 600;
    background: var(--tone-bg-subtle);
    color: var(--tone-ink-secondary);

    &.filter-table-head {
      top: calc(var(--compare-header-offset) + 28px);
    }
  }

  .endpoint-text {
    color: var(--tone-ink-muted);
  }

  .processed-item,
  .original-item {
    display: flex;
    align-items: center;
    width: 100%;
    min-width: 0;

    &::before {
      content: '';
      display: block;
      width: 2px;
      height: 14px;
      border-radius: 1px;
      margin-right: 10px;
      background: var(--tone-ink-muted);
      flex-shrink: 0;
    }
  }

  .indicator-group {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    margin-right: 24px;
    min-width: 0;

    .processed-item,
    .original-item {
      width: auto;
    }
  }

  .indicator {
    display: inline-flex;
    align-items: center;
    width: auto;
    padding: 5px 10px;
    border: 1px solid transparent;
    border-radius: var(--tone-radius-pill);
    background: transparent;
    color: var(--tone-ink-muted);
    font: inherit;
    line-height: 1;
    cursor: pointer;
    flex-shrink: 0;
    transition: background-color var(--tone-dur-control) var(--tone-ease-out),
      border-color var(--tone-dur-control) var(--tone-ease-out),
      color var(--tone-dur-control) var(--tone-ease-out);

    &.is-active {
      background: var(--tone-bg-subtle);
      border-color: var(--tone-border-control);
    }

    &.is-inactive {
      color: var(--tone-ink-muted);
      background: transparent;
      border-color: var(--tone-border);

      &::before {
        background: var(--tone-border-control);
      }
    }

    &.is-disabled {
      color: var(--tone-ink-disabled);
      background: var(--tone-bg-disabled, transparent);
      border-color: var(--tone-border-subtle);
      cursor: not-allowed;
      box-shadow: none;

      &::before {
        background: var(--tone-ink-disabled);
      }
    }

    &.original-item.is-active {
      color: var(--tone-ink);

      &::before {
        background: var(--tone-ink);
      }
    }

    &.processed-item.is-active {
      color: var(--tone-success);
    }

    &:focus-visible {
      outline: none;
      box-shadow: var(--tone-shadow-focus);
    }
  }

  .node-names-action {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    min-width: 0;
    padding: 4px 8px;
    border: none;
    border-radius: var(--tone-radius-sm);
    background: none;
    color: var(--tone-ink-muted);
    cursor: pointer;
    font: inherit;
    font-size: var(--tone-text-xs);
    line-height: 1;
    white-space: nowrap;
    transition: background-color var(--tone-dur-control) var(--tone-ease-out),
      color var(--tone-dur-control) var(--tone-ease-out);

    &:hover:not(.is-disabled) {
      color: var(--tone-ink);
      background: var(--tone-bg-subtle);
    }

    &:focus-visible {
      outline: none;
      box-shadow: var(--tone-shadow-focus);
    }

    &.is-disabled {
      color: var(--tone-ink-disabled);
      cursor: not-allowed;
    }

    :deep(svg) {
      width: 12px;
      height: 12px;
      color: currentColor;
      flex-shrink: 0;
    }
  }

  .processed-item::before {
    background: var(--tone-success);
  }

  .block-wrapper {
    position: relative;
    background: var(--tone-bg-surface);

    .compare-title {
      padding: 0 var(--safe-area-side);
      z-index: 9;
      margin-top: 0;
      top: var(--compare-header-offset);
      background: var(--tone-bg);
      p {
        display: flex;
        align-items: center;
        gap: 8px;
        flex-wrap: wrap;
      }
      .filter-jump-btn {
        border: 0;
        padding: 2px 4px;
        border-radius: var(--tone-radius-sm);
        background: transparent;
        color: var(--tone-ink-secondary);
        font: inherit;
        font-size: var(--tone-text-xs);
        cursor: pointer;
        text-decoration: underline;
        text-underline-offset: 2px;

        &:hover {
          color: var(--tone-ink);
        }

        &:focus-visible {
          outline: none;
          box-shadow: var(--tone-shadow-focus);
        }
      }
    }

    .compare-des {
      padding: 6px var(--safe-area-side);
      z-index: 8;
      display: flex;
      flex-wrap: wrap;
      gap: 8px 0;
      position: sticky;
      top: calc(var(--compare-header-offset) + 32px);
      background: var(--tone-bg);
      color: var(--tone-ink-muted);
    }
  }

  .compare-page-body {
    font-size: var(--tone-text-xs);
    background: inherit;
    color: var(--tone-ink-secondary);
    width: 100%;
    flex: 1;
  }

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

    .title {
      white-space: nowrap;
      flex-shrink: 0;
    }
    .displayName {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      min-width: 0;
      overflow: hidden;
      flex: 0 1 40vw;

      @media screen and (min-width: 768px) {
        flex-basis: 300px;
      }

      @media screen and (min-width: 1024px) {
        flex-basis: 400px;
      }

      > svg {
        flex-shrink: 0;
      }

      .displayNameText {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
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
    .btn-groups {
      display: flex;
      align-items: center;
      flex-shrink: 0;
      gap: 10px;
    }
    button {
      cursor: pointer;
      background: none;
      border: none;
      border-radius: var(--tone-radius-sm);
      font-size: 18px;
      padding: 8px;
      color: var(--tone-ink-muted);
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
    position: fixed;
    inset: 0;
    width: 100%;
    height: 100vh;
    z-index: var(--tone-z-modal);
    overflow-x: hidden;
    overflow-y: auto;
    -webkit-overflow-scrolling: touch;
    background: var(--tone-bg);
    display: flex;
    flex-direction: column;
    align-items: center;

    @media screen and (min-width: 768px) {
      .compare-page-header,
      .compare-page-body {
        width: 85%;
        max-width: 800px;
      }
    }

    @media screen and (min-width: 900px) {
      .compare-page-header,
      .compare-page-body {
        width: 80%;
        max-width: 900px;
      }
    }

    @media screen and (min-width: 1200px) {
      .compare-page-header,
      .compare-page-body {
        width: 75%;
        max-width: 1000px;
      }
    }
  }

  .divider,
  .divider::before,
  .divider::after {
    color: var(--tone-ink-faint);
    border-color: var(--tone-border);
  }
</style>
