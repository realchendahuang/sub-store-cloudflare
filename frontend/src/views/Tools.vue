<template>
  <div class="tools-page">
    <div
      class="tools-segmented"
      role="tablist"
      :aria-label="t('navBar.pagesTitle.tools')"
      @keydown="onTabKeydown"
    >
      <button
        v-for="tab in toolTabs"
        :id="`tools-tab-${tab.key}`"
        :key="tab.key"
        ref="tabButtonRefs"
        type="button"
        role="tab"
        class="tools-tab tone-focus"
        :class="{ 'is-active': activeTab === tab.key }"
        :aria-selected="activeTab === tab.key"
        :aria-controls="`tools-panel-${tab.key}`"
        :tabindex="activeTab === tab.key ? 0 : -1"
        @click="activeTab = tab.key"
      >
        <span class="tools-tab-label">{{ tab.label }}</span>
        <span v-if="tab.count > 0" class="tools-tab-count">{{ tab.count }}</span>
      </button>
    </div>

    <section
      v-if="activeTab === 'converter'"
      id="tools-panel-converter"
      class="tool-card"
      role="tabpanel"
      aria-labelledby="tools-tab-converter"
    >
      <div class="row">
        <select v-model="conversionKind" :aria-label="t('toolsPage.converter.kind')">
          <option value="proxy">{{ t('toolsPage.converter.proxy') }}</option>
          <option value="rule">{{ t('toolsPage.converter.rule') }}</option>
        </select>
        <select v-model="conversionTarget" :aria-label="t('toolsPage.converter.target')">
          <option v-for="target in conversionTargets" :key="target" :value="target">{{ getTargetLabel(target) }}</option>
        </select>
      </div>
      <textarea
        v-model="conversionInput"
        class="converter-input"
        :aria-label="t('toolsPage.converter.input')"
        :placeholder="t('toolsPage.converter.input')"
      />
      <div class="actions converter-actions">
        <nut-button
          type="primary"
          :loading="converting"
          :disabled="converting"
          @click="runConversion"
        >
          {{ t('toolsPage.converter.run') }}
        </nut-button>
      </div>

      <div v-if="hasConversionResult" class="converter-result">
        <div class="converter-result-head">
          <p v-if="conversionStats" class="stats">{{ conversionStats }}</p>
          <button
            v-if="conversionOutput"
            type="button"
            class="tool-btn tone-focus"
            @click="copyText(conversionOutput)"
          >
            <font-awesome-icon icon="fa-solid fa-clone" aria-hidden="true" />
            <span>{{ t('toolsPage.converter.copy') }}</span>
          </button>
        </div>
        <textarea
          v-model="conversionOutput"
          class="converter-output"
          readonly
          :aria-label="t('toolsPage.converter.output')"
          :placeholder="t('toolsPage.converter.output')"
        />
      </div>
    </section>

    <section
      v-else-if="activeTab === 'shares'"
      id="tools-panel-shares"
      class="tool-card"
      role="tabpanel"
      aria-labelledby="tools-tab-shares"
    >
      <form class="share-form" novalidate @submit.prevent="createShare">
        <label class="field">
          <span class="field-label">{{ t('toolsPage.shares.resourceType') }}</span>
          <select v-model="shareForm.resourceType">
            <option value="source">{{ t('toolsPage.resourceTypes.source') }}</option>
            <option value="collection">{{ t('toolsPage.resourceTypes.collection') }}</option>
          </select>
        </label>
        <label class="field">
          <span class="field-label">{{ t('toolsPage.shares.resource') }}</span>
          <select v-model="shareForm.resourceId" :disabled="resourceOptions.length === 0">
            <option v-if="resourceOptions.length === 0" value="">{{ t('toolsPage.shares.noResource') }}</option>
            <option v-for="option in resourceOptions" :key="option.id" :value="option.id">{{ option.label }}</option>
          </select>
        </label>
        <label class="field">
          <span class="field-label">{{ t('toolsPage.shares.target') }}</span>
          <select v-model="shareForm.target">
            <option value="">{{ t('toolsPage.shares.autoTarget') }}</option>
            <option v-for="option in DOWNLOAD_TARGET_OPTIONS" :key="option.value" :value="option.value">{{ option.label }}</option>
          </select>
        </label>
        <label class="field">
          <span class="field-label">{{ t('toolsPage.shares.expires') }}</span>
          <input
            v-model.trim="shareForm.expiresHours"
            class="numeric-input"
            :class="{ 'is-invalid': expiresInvalid }"
            type="number"
            inputmode="numeric"
            min="0"
            :max="MAX_SHARE_HOURS"
            step="1"
          />
          <span v-if="expiresInvalid" class="field-hint is-error">{{ t('toolsPage.shares.expiresError', { max: MAX_SHARE_HOURS }) }}</span>
        </label>
        <div class="form-actions">
          <nut-button
            type="primary"
            native-type="submit"
            :loading="shareCreating"
            :disabled="shareCreating || !shareForm.resourceId"
          >
            {{ t('toolsPage.shares.create') }}
          </nut-button>
        </div>
      </form>

      <div v-if="createdShareUrl" class="created-link">
        <div class="created-link-head">
          <strong>{{ t('toolsPage.shares.createdTitle') }}</strong>
          <span>{{ t('toolsPage.shares.createdHint') }}</span>
        </div>
        <div class="created-link-body">
          <code>{{ createdShareUrl }}</code>
          <button type="button" class="tool-btn tone-focus" @click="copyText(createdShareUrl)">
            <font-awesome-icon icon="fa-solid fa-clone" aria-hidden="true" />
            <span>{{ t('toolsPage.shares.copy') }}</span>
          </button>
        </div>
      </div>

      <p v-if="shares.length === 0" class="empty">{{ t('toolsPage.shares.empty') }}</p>
      <div v-else class="item-list">
        <div v-for="share in shares" :key="share.id" class="list-item">
          <div class="list-item-main">
            <strong>
              {{ resourceTypeLabel(share.resourceType) }} · {{ resourceName(share.resourceType, share.resourceId) }}
              <span class="badge" :class="share.enabled ? 'is-on' : 'is-off'">
                {{ share.enabled ? t('toolsPage.shares.enabled') : t('toolsPage.shares.disabled') }}
              </span>
            </strong>
            <small>
              {{ targetName(share.target) }} ·
              {{ share.expiresAt ? t('toolsPage.shares.expiresAt', { time: formatDateTime(share.expiresAt) }) : t('toolsPage.shares.never') }}
            </small>
          </div>
          <div class="actions">
            <button type="button" class="tool-btn tone-focus" @click="toggleShare(share)">
              {{ share.enabled ? t('toolsPage.shares.disable') : t('toolsPage.shares.enable') }}
            </button>
            <button type="button" class="tool-btn is-danger tone-focus" @click="removeShare(share.id)">
              {{ t('myPage.btn.delete') }}
            </button>
          </div>
        </div>
      </div>
    </section>

    <section
      v-else
      id="tools-panel-recycle"
      class="tool-card"
      role="tabpanel"
      aria-labelledby="tools-tab-recycle"
    >
      <p v-if="recycleEntries.length === 0" class="empty">{{ t('toolsPage.recycle.empty') }}</p>
      <div v-else class="item-list">
        <div v-for="entry in recycleEntries" :key="entry.id" class="list-item">
          <div class="list-item-main">
            <strong>{{ recycleTitle(entry) }}</strong>
            <small>{{ t('toolsPage.recycle.deletedAt', { time: formatDateTime(entry.deletedAt) }) }}</small>
          </div>
          <div class="actions">
            <button type="button" class="tool-btn tone-focus" @click="restoreEntry(entry.id)">
              {{ t('toolsPage.recycle.restore') }}
            </button>
            <button type="button" class="tool-btn is-danger tone-focus" @click="purgeEntry(entry)">
              {{ t('toolsPage.recycle.purge') }}
            </button>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script lang="ts" setup>
import { Dialog } from '@nutui/nutui';
import axios from 'axios';
import { storeToRefs } from 'pinia';
import { computed, onMounted, reactive, ref, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import { useCloudflareApi } from '@/api/app';
import { DOWNLOAD_TARGET_OPTIONS, getTargetLabel } from '@/constants/subscriptionTargets';
import { useAppNotifyStore } from '@/store/appNotify';
import { useSubsStore } from '@/store/subs';
import { formatDateTime } from '@/utils/formatDateTime';

type ToolsTab = 'converter' | 'shares' | 'recycle';
type ShareResourceType = 'source' | 'collection';
type RecycleResourceType = ShareResourceType | 'template' | 'share';

type Share = {
  id: string;
  resourceType: ShareResourceType;
  resourceId: string;
  target?: string;
  expiresAt?: number;
  enabled: boolean;
};

type RecycleEntry = {
  id: string;
  resourceType: RecycleResourceType;
  resourceId: string;
  snapshot: Record<string, unknown>;
  deletedAt: number;
};

// 与后端 /api/shares 的上限一致：365 天
const MAX_SHARE_HOURS = 365 * 24;

const { t } = useI18n();
const api = useCloudflareApi();
const { showNotify } = useAppNotifyStore();
const { subs, collections } = storeToRefs(useSubsStore());

const activeTab = ref<ToolsTab>('converter');
const tabButtonRefs = ref<HTMLButtonElement[]>([]);

const proxyTargets = DOWNLOAD_TARGET_OPTIONS.map((option) => option.value as string);
const ruleTargets = ['mihomo', 'surge', 'loon', 'qx'];
const conversionKind = ref<'proxy' | 'rule'>('proxy');
const conversionTarget = ref('mihomo');
const conversionInput = ref('');
const conversionOutput = ref('');
const conversionStats = ref('');
const conversionRan = ref(false);
const converting = ref(false);
const shares = ref<Share[]>([]);
const recycleEntries = ref<RecycleEntry[]>([]);
const shareCreating = ref(false);
const createdShareUrl = ref('');
const shareForm = reactive({ resourceType: 'source' as ShareResourceType, resourceId: '', target: '', expiresHours: '0' });
const conversionTargets = computed(() => conversionKind.value === 'proxy' ? proxyTargets : ruleTargets);
const hasConversionResult = computed(() => Boolean(conversionRan.value || conversionOutput.value || conversionStats.value));

const toolTabs = computed<Array<{ key: ToolsTab; label: string; count: number }>>(() => [
  { key: 'converter', label: t('toolsPage.converter.title'), count: 0 },
  { key: 'shares', label: t('toolsPage.shares.title'), count: shares.value.length },
  { key: 'recycle', label: t('toolsPage.recycle.title'), count: recycleEntries.value.length },
]);

const onTabKeydown = (event: KeyboardEvent) => {
  const keys = toolTabs.value.map((item) => item.key);
  const currentIndex = keys.indexOf(activeTab.value);
  let nextIndex = -1;
  if (event.key === 'ArrowRight') nextIndex = (currentIndex + 1) % keys.length;
  else if (event.key === 'ArrowLeft') nextIndex = (currentIndex - 1 + keys.length) % keys.length;
  else if (event.key === 'Home') nextIndex = 0;
  else if (event.key === 'End') nextIndex = keys.length - 1;
  if (nextIndex === -1) return;
  event.preventDefault();
  activeTab.value = keys[nextIndex];
  tabButtonRefs.value[nextIndex]?.focus();
};

// 订阅 store 里 name 是资源 ID，displayName 是展示名
const resourcesByType = computed(() => ({
  source: subs.value.map((item) => ({ id: item.name, label: item.displayName || item.name })),
  collection: collections.value.map((item) => ({ id: item.name, label: item.displayName || item.name })),
}));
const resourceOptions = computed(() => resourcesByType.value[shareForm.resourceType]);

// 类型切换或数据加载后，确保选中项属于当前类型
watch(resourceOptions, (options) => {
  if (!options.some((option) => option.id === shareForm.resourceId)) {
    shareForm.resourceId = options[0]?.id || '';
  }
}, { immediate: true });

const expiresHoursValue = computed(() => Number(shareForm.expiresHours === '' ? 0 : shareForm.expiresHours));
const expiresInvalid = computed(() => {
  const value = expiresHoursValue.value;
  return !Number.isInteger(value) || value < 0 || value > MAX_SHARE_HOURS;
});

const resourceTypeLabel = (type: string) => {
  return ['source', 'collection', 'template', 'share'].includes(type) ? t(`toolsPage.resourceTypes.${type}`) : type;
};
const resourceName = (type: string, id: string) => {
  const list = type === 'collection' ? resourcesByType.value.collection : type === 'source' ? resourcesByType.value.source : [];
  return list.find((item) => item.id === id)?.label || id;
};
const targetName = (target?: string) => target ? getTargetLabel(target) : t('toolsPage.shares.autoTarget');

const recycleTitle = (entry: RecycleEntry) => {
  const type = resourceTypeLabel(entry.resourceType);
  const snapshot = entry.snapshot || {};
  if (entry.resourceType === 'share') {
    const refType = String(snapshot.resourceType || '');
    const refId = String(snapshot.resourceId || '');
    const ref = refId ? `${resourceTypeLabel(refType)} · ${resourceName(refType, refId)}` : entry.resourceId;
    return `${type} · ${ref} · ${targetName(snapshot.target as string | undefined)}`;
  }
  const name = typeof snapshot.name === 'string' && snapshot.name ? snapshot.name : entry.resourceId;
  return `${type} · ${name}`;
};

// 请求错误已由 axios 拦截器提示，这里只提示其他异常
const notifyError = (error: unknown) => {
  if (axios.isAxiosError(error)) return;
  showNotify({ type: 'danger', title: t('toolsPage.notify.failed', { e: error instanceof Error ? error.message : String(error) }) });
};
const run = async (task: () => Promise<unknown>) => {
  try {
    await task();
  } catch (error) {
    notifyError(error);
  }
};

const runConversion = async () => {
  if (converting.value) return;
  converting.value = true;
  try {
    if (!conversionTargets.value.includes(conversionTarget.value)) conversionTarget.value = conversionTargets.value[0];
    const response = conversionKind.value === 'proxy'
      ? await api.convertProxies({ content: conversionInput.value, target: conversionTarget.value })
      : await api.convertRules({ content: conversionInput.value, target: conversionTarget.value });
    const data = (response?.data as any)?.data;
    conversionOutput.value = String(data?.content || data?.par_res || '');
    conversionStats.value = t('toolsPage.converter.stats', {
      parsed: data?.parsed || 0,
      emitted: data?.emitted || 0,
      skipped: data?.skipped || 0,
    });
    conversionRan.value = true;
    showNotify({ type: 'success', title: t('toolsPage.notify.converted') });
  } catch (error) {
    notifyError(error);
  } finally {
    converting.value = false;
  }
};

const loadShares = async () => {
  const response = await api.getShares();
  const data = (response?.data as any)?.data;
  shares.value = Array.isArray(data) ? data : [];
};
const loadRecycle = async () => {
  const response = await api.getRecycleBin();
  const data = (response?.data as any)?.data;
  recycleEntries.value = Array.isArray(data) ? data : [];
};
const createShare = async () => {
  if (shareCreating.value || !shareForm.resourceId || expiresInvalid.value) return;
  shareCreating.value = true;
  try {
    const response = await api.createShare({
      resourceType: shareForm.resourceType,
      resourceId: shareForm.resourceId,
      target: shareForm.target || undefined,
      expiresIn: expiresHoursValue.value * 3600,
    });
    createdShareUrl.value = String((response?.data as any)?.data?.url || '');
    await loadShares();
    showNotify({ type: 'success', title: t('toolsPage.notify.shareCreated') });
  } catch (error) {
    notifyError(error);
  } finally {
    shareCreating.value = false;
  }
};
const toggleShare = (share: Share) => run(async () => {
  await api.updateShare(share.id, { enabled: !share.enabled });
  await loadShares();
});
const removeShare = (id: string) => run(async () => {
  await api.deleteShare(id);
  await Promise.all([loadShares(), loadRecycle()]);
});
const restoreEntry = (id: string) => run(async () => {
  await api.restoreRecycleEntry(id);
  // 恢复的订阅源/组合/分享需要同步到列表
  await Promise.all([loadRecycle(), loadShares(), useSubsStore().fetchSubsData()]);
  showNotify({ type: 'success', title: t('toolsPage.notify.restored') });
});
const purgeEntry = (entry: RecycleEntry) => {
  Dialog({
    title: t('toolsPage.recycle.purgeTitle'),
    content: t('toolsPage.recycle.purgeContent', { name: recycleTitle(entry) }),
    popClass: 'auto-dialog',
    okText: t('toolsPage.recycle.purge'),
    cancelText: t('myPage.btn.cancel'),
    closeOnClickOverlay: true,
    onOk: () => run(async () => {
      await api.deleteRecycleEntry(entry.id);
      await loadRecycle();
    }),
  });
};
const copyText = (value: string) => run(async () => {
  await navigator.clipboard.writeText(value);
  showNotify({ type: 'success', title: t('toolsPage.notify.copied') });
});

onMounted(() => run(() => Promise.all([loadShares(), loadRecycle()])));
</script>

<style lang="scss" scoped>
.tools-page {
  min-height: 100%;
  padding: var(--safe-area-side);
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.tools-segmented {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 4px;
  border-radius: var(--tone-radius-md);
  background: var(--tone-bg-subtle);
  border: 1px solid var(--tone-border);
  align-self: flex-start;
  max-width: 100%;
  overflow-x: auto;
  scrollbar-width: none;

  &::-webkit-scrollbar {
    display: none;
  }
}

.tools-tab {
  min-height: 32px;
  padding: 0 12px;
  border: 0;
  border-radius: var(--tone-radius-sm);
  background: transparent;
  color: var(--tone-ink-muted);
  font-size: var(--tone-text-sm);
  font-weight: 500;
  white-space: nowrap;
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  cursor: pointer;

  &:hover {
    color: var(--tone-ink);
  }

  &:focus-visible {
    outline: none;
    box-shadow: var(--tone-shadow-focus);
  }

  &.is-active {
    background: var(--tone-bg-surface);
    color: var(--tone-ink);
    font-weight: 600;
    box-shadow: var(--tone-shadow-xs);
  }
}

.tools-tab-count {
  font-size: var(--tone-text-xs);
  font-variant-numeric: tabular-nums;
  color: var(--tone-ink-muted);
}

.tool-card {
  padding: 18px;
  border: 1px solid var(--tone-border);
  border-radius: var(--tone-radius-lg);
  background: var(--tone-bg-surface);
  color: var(--tone-ink-secondary);
}

.row {
  display: flex;
  gap: 8px;
  margin-bottom: 10px;
}

select,
input,
textarea {
  box-sizing: border-box;
  border: 1px solid var(--tone-border-control);
  border-radius: var(--tone-radius-md);
  background: var(--tone-bg-surface);
  color: var(--tone-ink);
  font-size: var(--tone-text-caption);
  box-shadow: var(--tone-input-trough);

  &:focus-visible {
    outline: none;
    border-color: var(--tone-primary);
    box-shadow: var(--tone-shadow-focus);
  }
}

select,
input {
  min-height: 36px;
  padding: 0 10px;
}

.numeric-input {
  font-variant-numeric: tabular-nums;
}

input.is-invalid {
  border-color: var(--tone-danger);
}

textarea {
  width: 100%;
  min-height: 140px;
  padding: 10px 12px;
  resize: vertical;
  font-family: var(--tone-font-mono);
  font-size: var(--tone-text-xs);
  line-height: 1.55;
}

.actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.converter-actions {
  margin-top: 12px;
}

.converter-result {
  margin-top: 16px;
  padding-top: 14px;
  border-top: 1px solid var(--tone-border);
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.converter-result-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
}

.converter-output {
  min-height: 160px;
}

.tool-btn {
  min-height: 32px;
  padding: 0 12px;
  border: 1px solid var(--tone-border-control);
  border-radius: var(--tone-radius-md);
  background: var(--tone-bg-surface);
  color: var(--tone-ink-secondary);
  font-size: var(--tone-text-xs);
  font-weight: 500;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  white-space: nowrap;
  cursor: pointer;
  transition: background-color var(--tone-dur-control) var(--tone-ease-out),
    border-color var(--tone-dur-control) var(--tone-ease-out),
    color var(--tone-dur-control) var(--tone-ease-out);

  svg {
    width: 13px;
    height: 13px;
  }

  &:hover {
    background: var(--tone-bg-subtle);
    color: var(--tone-ink);
  }

  &:focus-visible {
    outline: none;
    box-shadow: var(--tone-shadow-focus);
  }

  &.is-danger {
    color: var(--tone-danger-ink, var(--tone-danger));
    border-color: var(--tone-danger-border, var(--tone-border-control));

    &:hover {
      background: var(--tone-danger-soft);
      border-color: var(--tone-danger-border);
      color: var(--tone-danger-ink, var(--tone-danger));
    }
  }
}

.share-form {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px 16px;
  margin-bottom: 12px;
  text-align: left;
}

.field {
  min-width: 0;
  display: flex;
  flex-direction: column;
  align-items: stretch;
  gap: 6px;
  text-align: left;
}

.field select,
.field input {
  width: 100%;
}

.field-label {
  color: var(--tone-ink-secondary);
  font-size: var(--tone-text-sm);
  font-weight: 500;
  text-align: left;
}

.field-hint {
  font-size: var(--tone-text-xs);
  font-variant-numeric: tabular-nums;
  color: var(--tone-ink-muted);
  text-align: left;
}

.field-hint.is-error {
  color: var(--tone-danger);
}

.form-actions {
  grid-column: 1 / -1;
  display: flex;
  justify-content: flex-end;
}

.form-actions .nut-button {
  margin-right: 0;
}

.created-link {
  margin: 12px 0;
  padding: 12px 14px;
  border-radius: var(--tone-radius-md);
  border: 1px solid var(--tone-border);
  background: var(--tone-bg-subtle);
}

.created-link-head {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 4px 10px;
  margin-bottom: 8px;
}

.created-link-head strong {
  color: var(--tone-ink);
  font-size: var(--tone-text-caption);
  font-weight: 600;
}

.created-link-head span {
  color: var(--tone-ink-muted);
  font-size: var(--tone-text-xs);
}

.created-link-body {
  display: flex;
  align-items: center;
  gap: 10px;
}

.created-link-body code {
  flex: 1;
  min-width: 0;
  color: var(--tone-ink);
  font-family: var(--tone-font-mono);
  font-size: var(--tone-text-xs);
  overflow-wrap: anywhere;
  user-select: all;
}

.item-list {
  display: flex;
  flex-direction: column;
}

.list-item {
  min-height: 54px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  border-top: 1px solid var(--tone-border);
  padding: 10px 0;

  &:first-child {
    border-top: 0;
    padding-top: 4px;
  }
}

.share-form + .item-list .list-item:first-child,
.created-link + .item-list .list-item:first-child {
  border-top: 1px solid var(--tone-border);
  padding-top: 10px;
}

.list-item-main {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.list-item strong {
  color: var(--tone-ink);
  font-size: var(--tone-text-sm);
  font-weight: 600;
  overflow-wrap: anywhere;
}

.list-item small,
.stats,
.empty {
  margin: 0;
  color: var(--tone-ink-muted);
  font-size: var(--tone-text-xs);
  font-variant-numeric: tabular-nums;
}

.empty {
  padding: 12px 0 4px;
}

.badge {
  display: inline-block;
  margin-left: 6px;
  padding: 1px 8px;
  border-radius: var(--tone-radius-pill);
  font-size: var(--tone-text-xs);
  font-weight: 500;
  line-height: 18px;
  vertical-align: 1px;
}

.badge.is-on {
  color: var(--tone-ink);
  background: var(--tone-bg-subtle);
  border: 1px solid var(--tone-border-control);
}

.badge.is-off {
  color: var(--tone-ink-muted);
  border: 1px solid var(--tone-border);
}

@media (max-width: 767px) {
  .tools-segmented {
    width: 100%;
    box-sizing: border-box;
  }

  .tools-tab {
    flex: 1 0 auto;
    justify-content: center;
    min-height: 44px;
  }

  select,
  input {
    min-height: 44px;
  }

  .tool-btn {
    min-height: 44px;
    padding: 0 14px;
  }

  .converter-actions :deep(.nut-button),
  .form-actions :deep(.nut-button) {
    min-height: 44px;
  }
}

@media (max-width: 520px) {
  .row {
    flex-direction: column;
  }

  .share-form {
    grid-template-columns: minmax(0, 1fr);
  }

  .created-link-body {
    flex-direction: column;
    align-items: stretch;
  }

  .list-item {
    align-items: flex-start;
    flex-direction: column;
    padding: 12px 0;
  }

  .list-item .actions {
    width: 100%;
    justify-content: flex-end;
  }
}
</style>
