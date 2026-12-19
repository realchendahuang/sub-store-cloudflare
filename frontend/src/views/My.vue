<template>
  <div class="my-page-wrapper">
    <section class="profile-block">
      <div class="profile-header">
        <div class="avatar-wrapper">
          <nut-avatar
            size="52"
            bg-color="var(--card-color)"
            :url="logoIcon"
          />
          <div class="name">
            <h2 class="title">{{ appName }}</h2>
            <p class="des">{{ env.storage || "D1" }} · v{{ env.version || "-" }}</p>
          </div>
        </div>
        <div class="storage-language-switch">
          <LanguageSwitcherButton />
        </div>
      </div>
    </section>

    <section class="config-card">
      <div class="title-wrapper">
        <h2>{{ t("myPage.backup.title") }}</h2>
        <div class="card-header-actions">
          <input ref="fileInput" type="file" accept="application/json,.json" class="sr-only-input" @change="restoreFromFile" />
          <button
            type="button"
            class="settings-btn tone-focus"
            :disabled="restoreIsLoading"
            @click="selectBackupFile"
          >
            <font-awesome-icon icon="fa-solid fa-cloud-arrow-up" aria-hidden="true" />
            <span>{{ t("myPage.backup.restore") }}</span>
          </button>
          <button
            type="button"
            class="settings-btn tone-focus"
            :disabled="exportIsLoading"
            @click="exportBackup"
          >
            <font-awesome-icon icon="fa-solid fa-cloud-arrow-down" aria-hidden="true" />
            <span>{{ t("myPage.backup.export") }}</span>
          </button>
        </div>
      </div>
    </section>

    <section class="config-card">
      <div class="title-wrapper">
        <h2>{{ t("myPage.session.title") }}</h2>
        <div class="card-header-actions">
          <button
            type="button"
            class="settings-btn is-danger tone-focus"
            @click="confirmLogout"
          >
            <font-awesome-icon icon="fa-solid fa-right-from-bracket" aria-hidden="true" />
            <span>{{ t("myPage.session.logout") }}</span>
          </button>
        </div>
      </div>
    </section>

    <section class="config-card">
      <div class="title-wrapper">
        <h2>{{ t("myPage.templates.title") }}</h2>
        <div class="card-header-actions">
          <input
            ref="templateFileInput"
            type="file"
            accept="application/json,.json,.yaml,.yml,text/yaml"
            class="sr-only-input"
            @change="importTemplateFromFile"
          />
          <button
            type="button"
            class="settings-btn tone-focus"
            :disabled="templateImporting"
            @click="selectTemplateFile"
          >
            <font-awesome-icon icon="fa-solid fa-file-import" aria-hidden="true" />
            <span>{{ t("myPage.templates.importFile") }}</span>
          </button>
          <button
            type="button"
            class="settings-btn tone-focus"
            :disabled="templateImporting"
            @click="openTemplateImport"
          >
            <font-awesome-icon icon="fa-solid fa-plus" aria-hidden="true" />
            <span>{{ t("myPage.templates.create") }}</span>
          </button>
        </div>
      </div>
      <div class="template-list">
        <div v-for="template in templates" :key="template.name" class="template-item">
          <div class="template-text">
            <span class="template-title">{{ template.displayName || template.name }}</span>
            <span class="template-meta">
              {{ template.readonly ? t("myPage.templates.builtIn") : t("myPage.templates.custom") }}
              · {{ getTargetLabel(template.target || "mihomo") }}
            </span>
          </div>
          <div v-if="!template.readonly" class="template-actions">
            <button
              type="button"
              class="settings-btn is-compact tone-focus"
              @click="openTemplateEdit(template)"
            >
              {{ t("myPage.btn.edit") }}
            </button>
            <button
              type="button"
              class="settings-btn is-compact is-danger tone-focus"
              @click="deleteCustomTemplate(template.name)"
            >
              {{ t("myPage.btn.delete") }}
            </button>
          </div>
        </div>
      </div>
    </section>

    <section class="config-card">
      <div class="title-wrapper">
        <h2>{{ t("myPage.request.title") }}</h2>
      </div>
      <form class="request-form" novalidate @submit.prevent="saveRequestSettings">
        <label v-for="field in numberFields" :key="field.key" class="field">
          <span class="field-label">{{ t(`myPage.request.${field.key}`) }}</span>
          <input
            v-model.trim="requestForm[field.key]"
            class="field-input is-numeric"
            :class="{ 'is-invalid': requestErrors[field.key] }"
            type="number"
            inputmode="numeric"
            :min="field.min"
            :max="field.max"
            step="1"
            :placeholder="field.optional ? t('myPage.request.unlimited') : ''"
          />
          <span class="field-hint" :class="{ 'is-error': requestErrors[field.key] }">
            {{ requestErrors[field.key] || fieldHint(field) }}
          </span>
        </label>
        <label v-for="field in textFields" :key="field.key" class="field">
          <span class="field-label">{{ t(`myPage.request.${field.key}`) }}</span>
          <input
            v-model.trim="requestForm[field.key]"
            class="field-input"
            :class="{ 'is-invalid': requestErrors[field.key] }"
            type="text"
            autocomplete="off"
            spellcheck="false"
          />
          <span v-if="requestErrors[field.key]" class="field-hint is-error">{{ requestErrors[field.key] }}</span>
        </label>
        <div class="field switch-field">
          <span class="field-label">{{ t("myPage.request.remoteCacheStaleOnError") }}</span>
          <nut-switch v-model="requestForm.remoteCacheStaleOnError" />
        </div>
        <div class="form-actions">
          <button
            type="button"
            class="settings-btn tone-focus"
            :disabled="requestSaving"
            @click="syncRequestForm"
          >
            <font-awesome-icon icon="fa-solid fa-ban" aria-hidden="true" />
            <span>{{ t("myPage.btn.reset") }}</span>
          </button>
          <nut-button
            type="primary"
            size="small"
            :loading="requestSaving"
            :disabled="requestSaving"
            native-type="submit"
          >
            <font-awesome-icon v-if="!requestSaving" icon="fa-solid fa-floppy-disk" aria-hidden="true" />
            {{ t("myPage.btn.save") }}
          </nut-button>
        </div>
      </form>
    </section>

    <!-- 规则模板编辑/导入弹层（原生 Tone 模态，支持 Esc、焦点管理与无截断退场） -->
    <Teleport to="body">
      <div
        v-if="templateModalMounted"
        ref="templateBackdropRef"
        class="template-modal-backdrop"
        :data-state="templateModalOpen ? 'open' : 'closed'"
        @click="closeTemplateModal"
      >
        <div
          ref="templatePanelRef"
          class="template-import-panel"
          role="dialog"
          aria-modal="true"
          aria-labelledby="template-modal-title"
          tabindex="-1"
          :data-state="templateModalOpen ? 'open' : 'closed'"
          @click.stop
          @keydown="onTemplateModalKeydown"
        >
          <div class="template-modal-header">
            <h2 id="template-modal-title">
              {{ templateEditingId ? t("myPage.templates.editTitle") : t("myPage.templates.importTitle") }}
            </h2>
            <button
              type="button"
              class="template-modal-close tone-focus"
              :aria-label="t('specificWord.close')"
              :title="t('specificWord.close')"
              @click="closeTemplateModal"
            >
              <font-awesome-icon icon="fa-solid fa-xmark" aria-hidden="true" />
            </button>
          </div>
          <input
            v-model.trim="templateForm.id"
            class="field-input"
            type="text"
            :aria-label="t('myPage.templates.idPlaceholder')"
            :placeholder="t('myPage.templates.idPlaceholder')"
            :disabled="Boolean(templateEditingId)"
            autocomplete="off"
            spellcheck="false"
          />
          <input
            v-model.trim="templateForm.name"
            class="field-input"
            type="text"
            :aria-label="t('myPage.templates.namePlaceholder')"
            :placeholder="t('myPage.templates.namePlaceholder')"
            autocomplete="off"
            spellcheck="false"
          />
          <button
            type="button"
            class="template-target-trigger tone-focus"
            @click="openTemplateTargetPicker"
          >
            <span class="template-target-label">{{ t("myPage.templates.target") }}</span>
            <span class="template-target-value">
              <span>{{ templateTargetLabel }}</span>
              <font-awesome-icon icon="fa-solid fa-angle-right" aria-hidden="true" />
            </span>
          </button>
          <div class="template-content-editor">
            <CmView v-if="templateModalMounted" :is-read-only="false" id="TemplateEditor" />
          </div>
          <nut-button
            block
            type="primary"
            :loading="templateImporting"
            :disabled="templateImporting"
            @click="saveTemplate"
          >
            {{ t("myPage.templates.save") }}
          </nut-button>
        </div>
      </div>
    </Teleport>

    <DesktopPicker
      v-model="selectedTemplateTargetValue"
      v-model:visible="templateTargetPickerVisible"
      :columns="templateTargetColumns"
      :title="t('myPage.templates.targetPickerTitle')"
      :cancel-text="t('myPage.btn.cancel')"
      :ok-text="t('specificWord.confirm')"
      @confirm="handleTemplateTargetConfirm"
    />
  </div>
</template>

<script lang="ts" setup>
import { useEventListener } from "@vueuse/core";
import { storeToRefs } from "pinia";
import { computed, defineAsyncComponent, nextTick, onBeforeUnmount, onMounted, reactive, ref, watch } from "vue";
import { Dialog } from "@nutui/nutui";
import { useI18n } from "vue-i18n";
import { useRouter } from "vue-router";

import { useCloudflareApi } from "@/api/app";
import LanguageSwitcherButton from "@/components/LanguageSwitcherButton.vue";
import DesktopPicker from "@/components/DesktopPicker.vue";
import { useSettingsApi } from "@/api/settings";
import logoIcon from "@/assets/icons/logo.svg?url";
import { useAppNotifyStore } from "@/store/appNotify";
import { useCodeStore } from "@/store/codeStore";
import { useGlobalStore } from "@/store/global";
import { useSettingsStore } from "@/store/settings";
import { resetToTokenEntry } from "@/utils/session";
import { TEMPLATE_TARGET_OPTIONS, getTargetLabel } from "@/constants/subscriptionTargets";

const CmView = defineAsyncComponent(() => import("@/views/editCode/cmView.vue"));

const settingsStore = useSettingsStore();
const settingsApi = useSettingsApi();
const cloudflareApi = useCloudflareApi();
const cmStore = useCodeStore();
const { showNotify } = useAppNotifyStore();
const { t } = useI18n();
const router = useRouter();
const { env } = storeToRefs(useGlobalStore());
const TEMPLATE_EDITOR_ID = "TemplateEditor";

const fileInput = ref<HTMLInputElement | null>(null);
const templateFileInput = ref<HTMLInputElement | null>(null);
const restoreIsLoading = ref(false);
const exportIsLoading = ref(false);
const requestSaving = ref(false);
const templateImporting = ref(false);
const templateImportVisible = ref(false);
const templateModalMounted = ref(false);
const templateModalOpen = ref(false);
const templateBackdropRef = ref<HTMLElement | null>(null);
const templatePanelRef = ref<HTMLElement | null>(null);
const templateEditingId = ref("");
const templateTargetPickerVisible = ref(false);
const templates = ref<any[]>([]);

let templateModalSeq = 0;
let templateModalPrevFocus: HTMLElement | null = null;
let bodyOverflowBeforeLock: string | null = null;

const lockBodyScroll = () => {
  if (bodyOverflowBeforeLock !== null) return;
  bodyOverflowBeforeLock = document.body.style.overflow;
  document.body.style.overflow = "hidden";
};

const unlockBodyScroll = () => {
  if (bodyOverflowBeforeLock === null) return;
  document.body.style.overflow = bodyOverflowBeforeLock;
  bodyOverflowBeforeLock = null;
};

const closeTemplateModal = () => {
  templateTargetPickerVisible.value = false;
  templateImportVisible.value = false;
};

const getTemplateModalFocusables = (): HTMLElement[] => {
  const panel = templatePanelRef.value;
  if (!panel) return [];
  return Array.from(
    panel.querySelectorAll<HTMLElement>(
      'a[href], button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])',
    ),
  ).filter((el) => el.offsetParent !== null);
};

const onTemplateModalKeydown = (event: KeyboardEvent) => {
  if (event.key === "Escape" && !event.isComposing) {
    event.preventDefault();
    event.stopPropagation();
    if (templateTargetPickerVisible.value) {
      templateTargetPickerVisible.value = false;
    } else {
      closeTemplateModal();
    }
    return;
  }
  if (event.key !== "Tab" || templateTargetPickerVisible.value) return;
  const focusables = getTemplateModalFocusables();
  if (focusables.length === 0) {
    event.preventDefault();
    templatePanelRef.value?.focus();
    return;
  }
  const first = focusables[0];
  const last = focusables[focusables.length - 1];
  const active = document.activeElement as HTMLElement | null;
  if (event.shiftKey) {
    if (!active || active === first || active === templatePanelRef.value) {
      event.preventDefault();
      last.focus();
    }
  } else if (active === last) {
    event.preventDefault();
    first.focus();
  }
};

watch(templateImportVisible, async (visible) => {
  const seq = ++templateModalSeq;

  if (visible) {
    if (!templateModalMounted.value) {
      templateModalPrevFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    }
    templateModalMounted.value = true;
    templateModalOpen.value = false;
    lockBodyScroll();
    await nextTick();
    if (seq !== templateModalSeq) return;
    templatePanelRef.value?.getBoundingClientRect();
    templateModalOpen.value = true;
    const firstInput = templatePanelRef.value?.querySelector<HTMLElement>("input:not(:disabled)");
    (firstInput ?? getTemplateModalFocusables()[0] ?? templatePanelRef.value)?.focus();
    return;
  }

  if (!templateModalMounted.value) {
    unlockBodyScroll();
    return;
  }

  templateModalOpen.value = false;
  await nextTick();
  templatePanelRef.value?.getBoundingClientRect();
  const anims = [
    ...(templateBackdropRef.value?.getAnimations?.() ?? []),
    ...(templatePanelRef.value?.getAnimations?.() ?? []),
  ];
  if (anims.length > 0) {
    await Promise.allSettled(anims.map((animation) => animation.finished));
  }
  if (seq !== templateModalSeq || templateImportVisible.value) return;
  templateModalMounted.value = false;
  unlockBodyScroll();
  if (templateModalPrevFocus?.isConnected) {
    templateModalPrevFocus.focus();
  }
  templateModalPrevFocus = null;
});

useEventListener(window, "keydown", (event: KeyboardEvent) => {
  if (event.key !== "Escape" || event.isComposing) return;
  if (templateTargetPickerVisible.value) {
    event.preventDefault();
    templateTargetPickerVisible.value = false;
  } else if (templateImportVisible.value) {
    event.preventDefault();
    templateImportVisible.value = false;
  }
});

onBeforeUnmount(() => {
  unlockBodyScroll();
});

type RequestNumberKey =
  | "backendRequestConcurrency"
  | "backendRequestConcurrencyWaitTime"
  | "defaultTimeout"
  | "remoteCacheTtl"
  | "subrequestLimit";
type RequestTextKey = "defaultUserAgent" | "defaultFlowUserAgent" | "nodeInfoApiUrl";
type RequestNumberField = { key: RequestNumberKey; min: number; max: number; optional?: boolean };

// 范围与后端 /api/settings 及请求逻辑的校验保持一致
const numberFields: RequestNumberField[] = [
  { key: "backendRequestConcurrency", min: 1, max: 6 },
  { key: "defaultTimeout", min: 1000, max: 120000 },
  { key: "remoteCacheTtl", min: 0, max: 3600 },
  { key: "subrequestLimit", min: 10, max: 1000, optional: true },
  { key: "backendRequestConcurrencyWaitTime", min: 0, max: 5000 },
];
const textFields: { key: RequestTextKey }[] = [
  { key: "defaultUserAgent" },
  { key: "defaultFlowUserAgent" },
  { key: "nodeInfoApiUrl" },
];

const requestForm = reactive({
  defaultUserAgent: "",
  defaultFlowUserAgent: "",
  defaultTimeout: "",
  backendRequestConcurrency: "",
  backendRequestConcurrencyWaitTime: "",
  remoteCacheTtl: "",
  remoteCacheStaleOnError: true,
  subrequestLimit: "",
  nodeInfoApiUrl: "",
});
const requestErrors = reactive<Partial<Record<RequestNumberKey | RequestTextKey, string>>>({});
const templateForm = reactive({
  id: "",
  name: "",
  target: "mihomo",
});
const selectedTemplateTargetValue = ref<string[]>([]);
const templateTargetColumns = computed(() => {
  return TEMPLATE_TARGET_OPTIONS.map((option) => ({
    text: option.label,
    value: option.value,
  }));
});
const templateTargetLabel = computed(() => {
  return getTargetLabel(templateForm.target);
});
const appName = computed(() => env.value?.app || "Sub-Store Cloudflare");
const fieldHint = (field: RequestNumberField) => {
  return t("myPage.request.rangeHint", { min: field.min, max: field.max });
};

const syncRequestForm = () => {
  requestForm.defaultUserAgent = settingsStore.defaultUserAgent || "";
  requestForm.defaultFlowUserAgent = settingsStore.defaultFlowUserAgent || "";
  requestForm.defaultTimeout = settingsStore.defaultTimeout || "30000";
  requestForm.backendRequestConcurrency = settingsStore.backendRequestConcurrency || "3";
  requestForm.backendRequestConcurrencyWaitTime = settingsStore.backendRequestConcurrencyWaitTime || "0";
  requestForm.remoteCacheTtl = settingsStore.remoteCacheTtl || "300";
  requestForm.remoteCacheStaleOnError = settingsStore.remoteCacheStaleOnError !== false;
  requestForm.subrequestLimit = settingsStore.subrequestLimit || "";
  requestForm.nodeInfoApiUrl = settingsStore.nodeInfoApiUrl || "https://ipwho.is/{ip}";
  Object.keys(requestErrors).forEach((key) => delete requestErrors[key]);
};

const validateRequestForm = () => {
  Object.keys(requestErrors).forEach((key) => delete requestErrors[key]);

  for (const field of numberFields) {
    const raw = String(requestForm[field.key] ?? "").trim();
    if (field.optional && raw === "") continue;
    const value = Number(raw);
    if (raw === "" || !Number.isInteger(value) || value < field.min || value > field.max) {
      requestErrors[field.key] = t("myPage.request.rangeError", { min: field.min, max: field.max });
    }
  }

  const nodeInfoApiUrl = requestForm.nodeInfoApiUrl.trim();
  if (!nodeInfoApiUrl.startsWith("https://") || !nodeInfoApiUrl.includes("{ip}")) {
    requestErrors.nodeInfoApiUrl = t("myPage.request.nodeInfoApiUrlError");
  }
  if (!requestForm.defaultUserAgent.trim()) {
    requestErrors.defaultUserAgent = t("myPage.request.required");
  }
  if (!requestForm.defaultFlowUserAgent.trim()) {
    requestErrors.defaultFlowUserAgent = t("myPage.request.required");
  }

  return Object.keys(requestErrors).length === 0;
};

const saveRequestSettings = async () => {
  if (requestSaving.value) return;
  if (!validateRequestForm()) {
    showNotify({ type: "danger", title: t("myPage.request.invalid") });
    return;
  }

  requestSaving.value = true;
  try {
    const saved = await settingsStore.changeSettings({
      ...requestForm,
      // 空字符串表示不限制子请求数量
      subrequestLimit: String(requestForm.subrequestLimit).trim(),
    });
    // 保存失败时保留用户已填内容
    if (saved) syncRequestForm();
  } catch {
    // 请求错误已由 axios 拦截器提示
  } finally {
    requestSaving.value = false;
  }
};

const confirmLogout = () => {
  Dialog({
    title: t("myPage.session.confirmTitle"),
    content: t("myPage.session.confirmContent"),
    popClass: "auto-dialog",
    okText: t("myPage.session.logout"),
    cancelText: t("myPage.btn.cancel"),
    closeOnClickOverlay: true,
    onOk: async () => {
      await resetToTokenEntry(router);
    },
  });
};

const selectBackupFile = () => {
  fileInput.value?.click();
};

const exportBackup = async () => {
  if (exportIsLoading.value) return;
  exportIsLoading.value = true;
  try {
    const response = await settingsApi.downloadBackup();
    const objectUrl = URL.createObjectURL(response.data);
    const anchor = document.createElement("a");
    anchor.href = objectUrl;
    anchor.download = `sub-store-cloudflare-backup-${new Date().toISOString().slice(0, 10)}.json`;
    anchor.click();
    URL.revokeObjectURL(objectUrl);
  } catch (error) {
    showNotify({ type: "danger", title: t("myPage.notify.backup.failedWithError", { e: errorMessage(error) }) });
  } finally {
    exportIsLoading.value = false;
  }
};

const fetchTemplates = async () => {
  const res = await cloudflareApi.getTemplates();
  if (res?.data?.status === "success" && Array.isArray(res.data.data)) {
    templates.value = res.data.data;
  }
};

const selectTemplateFile = () => {
  templateFileInput.value?.click();
};

const openTemplateImport = () => {
  templateEditingId.value = "";
  templateForm.id = "";
  templateForm.name = "";
  templateForm.target = "mihomo";
  cmStore.setEditCode(TEMPLATE_EDITOR_ID, "");
  templateImportVisible.value = true;
};

const openTemplateEdit = (template: any) => {
  templateEditingId.value = template.name;
  templateForm.id = template.name;
  templateForm.name = template.displayName || template.name;
  templateForm.target = template.target || "mihomo";
  cmStore.setEditCode(TEMPLATE_EDITOR_ID, JSON.stringify(template.config || {}, null, 2));
  templateImportVisible.value = true;
};

const importTemplateFromFile = async (event: Event) => {
  const target = event.target as HTMLInputElement;
  const file = target.files?.[0];
  target.value = "";
  if (!file) return;

  templateEditingId.value = "";
  templateForm.id = file.name.replace(/\.(json|ya?ml)$/i, "").toLowerCase().replace(/[^a-z0-9_-]+/g, "-").replace(/^-+|-+$/g, "");
  templateForm.name = file.name.replace(/\.(json|ya?ml)$/i, "");
  templateForm.target = "mihomo";
  cmStore.setEditCode(TEMPLATE_EDITOR_ID, await file.text());
  templateImportVisible.value = true;
};

const openTemplateTargetPicker = () => {
  selectedTemplateTargetValue.value = [templateForm.target || "mihomo"];
  templateTargetPickerVisible.value = true;
};

const handleTemplateTargetConfirm = ({ selectedValue }) => {
  templateForm.target = selectedValue?.[0] || "mihomo";
  selectedTemplateTargetValue.value = [templateForm.target];
  templateTargetPickerVisible.value = false;
};

const saveTemplate = async () => {
  if (templateImporting.value) return;
  const content = String(cmStore.EditCode[TEMPLATE_EDITOR_ID] || "");
  if (!templateForm.id || !content.trim()) {
    showNotify({ type: "danger", title: t("myPage.templates.validationRequired") });
    return;
  }

  templateImporting.value = true;
  try {
    const payload = {
      id: templateForm.id,
      name: templateForm.name || templateForm.id,
      target: templateForm.target,
      content,
    };
    const res = templateEditingId.value
      ? await cloudflareApi.updateTemplate(templateEditingId.value, payload)
      : await cloudflareApi.createTemplate(payload);
    if (res?.data?.status !== "success") throw new Error("import failed");
    await fetchTemplates();
    templateImportVisible.value = false;
    templateEditingId.value = "";
    showNotify({ type: "success", title: t("myPage.templates.saveSucceed") });
  } catch (error) {
    showNotify({ type: "danger", title: t("myPage.templates.saveFailed", { e: errorMessage(error) }) });
  } finally {
    templateImporting.value = false;
  }
};

const deleteCustomTemplate = (name: string) => {
  Dialog({
    title: t("myPage.templates.deleteTitle"),
    content: t("myPage.templates.deleteContent", { name }),
    popClass: "auto-dialog",
    okText: t("myPage.btn.delete"),
    cancelText: t("myPage.btn.cancel"),
    closeOnClickOverlay: true,
    onOk: async () => {
      const res = await cloudflareApi.deleteTemplate(name);
      if (res?.data?.status === "success") {
        await fetchTemplates();
        showNotify({ type: "success", title: t("myPage.templates.deleteSucceed") });
      }
    },
  });
};

const restoreFromFile = async (event: Event) => {
  const target = event.target as HTMLInputElement;
  const file = target.files?.[0];
  target.value = "";
  if (!file) return;

  Dialog({
    title: t("myPage.backup.restoreTitle"),
    content: t("myPage.backup.restoreContent"),
    popClass: "auto-dialog",
    okText: t("myPage.backup.restore"),
    cancelText: t("myPage.btn.cancel"),
    closeOnClickOverlay: true,
    onOk: async () => {
      restoreIsLoading.value = true;
      try {
        const content = await file.text();
        const res = await settingsApi.restoreSettings({ content });
        if (res?.data?.status !== "success") throw new Error("restore failed");
        await settingsStore.fetchSettings();
        showNotify({ type: "success", title: t("myPage.notify.restore.succeed") });
      } catch (error) {
        showNotify({ type: "danger", title: t("myPage.notify.restore.failedWithError", { e: errorMessage(error) }) });
      } finally {
        restoreIsLoading.value = false;
      }
    },
  });
};

const errorMessage = (error: unknown) => error instanceof Error ? error.message : String(error);

// 直接打开设置页时，设置可能还没加载完，加载完成后再填充表单
watch(() => settingsStore.hasFetchedSettings, syncRequestForm);

onMounted(() => {
  syncRequestForm();
  fetchTemplates();
});
</script>

<style lang="scss" scoped>
.sr-only-input {
  display: none;
}

.my-page-wrapper {
  min-height: 100%;
  padding: var(--safe-area-side);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 14px;
}

.profile-block {
  width: 100%;

  .profile-header {
    width: 100%;
    padding: 4px 0 6px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
  }

  .storage-language-switch {
    flex-shrink: 0;
  }

  .avatar-wrapper {
    min-width: 0;
    flex: 1;
    display: flex;
    align-items: center;
    gap: 12px;

    :deep(.nut-avatar) {
      flex-shrink: 0;
      background: var(--tone-bg-subtle);
      border: 1px solid var(--tone-border);
      border-radius: var(--tone-radius-md);

      img {
        filter: brightness(0.72) contrast(1.15);
      }
    }
  }

  :global(.dark) .avatar-wrapper :deep(.nut-avatar img) {
    filter: none;
  }

  .name {
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 2px;
  }

  .title {
    margin: 0;
    overflow: hidden;
    color: var(--tone-ink);
    font-size: var(--tone-text-lg);
    font-weight: 600;
    letter-spacing: var(--tone-tracking-heading);
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .des {
    margin: 0;
    color: var(--tone-ink-muted);
    font-size: var(--tone-text-xs);
    font-weight: 400;
    font-variant-numeric: tabular-nums;
    line-height: 1.45;
  }
}

.config-card {
  width: 100%;
  border: 1px solid var(--tone-border);
  border-radius: var(--tone-radius-lg);
  background: var(--tone-bg-surface);
  color: var(--tone-ink-secondary);
  overflow: hidden;
}

.title-wrapper {
  min-height: 52px;
  padding: 10px 16px;
  box-sizing: border-box;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;

  h2 {
    margin: 0;
    font-size: var(--tone-text-base);
    font-weight: 600;
    color: var(--tone-ink);
  }
}

.config-card > .title-wrapper + .template-list,
.config-card > .title-wrapper + .request-form {
  border-top: 1px solid var(--tone-border);
}

.card-header-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
}

.settings-btn {
  min-height: 34px;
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

  &.is-compact {
    min-height: 30px;
    padding: 0 10px;
  }

  &:hover:not(:disabled) {
    background: var(--tone-bg-subtle);
    color: var(--tone-ink);
  }

  &:disabled {
    cursor: not-allowed;
    color: var(--tone-ink-muted);
  }

  &:focus-visible {
    outline: none;
    box-shadow: var(--tone-shadow-focus);
  }

  &.is-danger {
    color: var(--tone-danger-ink, var(--tone-danger));
    border-color: var(--tone-danger-border, var(--tone-border-control));

    &:hover:not(:disabled) {
      background: var(--tone-danger-soft);
      border-color: var(--tone-danger-border);
      color: var(--tone-danger-ink, var(--tone-danger));
    }
  }
}

.template-list {
  display: flex;
  flex-direction: column;
}

.template-item {
  min-height: 54px;
  padding: 10px 16px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  border-bottom: 1px solid var(--tone-border);

  &:last-child {
    border-bottom: 0;
  }
}

.template-text {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.template-title,
.template-meta {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.template-title {
  font-size: var(--tone-text-caption);
  font-weight: 500;
  color: var(--tone-ink);
}

.template-meta {
  font-size: var(--tone-text-xs);
  color: var(--tone-ink-muted);
}

.template-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
}

.field-input {
  box-sizing: border-box;
  width: 100%;
  min-height: 36px;
  padding: 0 10px;
  border: 1px solid var(--tone-border-control);
  border-radius: var(--tone-radius-md);
  background: var(--tone-bg-surface);
  color: var(--tone-ink);
  font-size: var(--tone-text-caption);
  box-shadow: var(--tone-input-trough);

  &.is-numeric {
    font-variant-numeric: tabular-nums;
  }

  &:focus-visible {
    outline: none;
    border-color: var(--tone-primary);
    box-shadow: var(--tone-shadow-focus);
  }

  &:disabled {
    background: var(--tone-bg-subtle);
    color: var(--tone-ink-muted);
    cursor: not-allowed;
  }

  &.is-invalid {
    border-color: var(--tone-danger);
  }
}

.request-form {
  padding: 16px;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px 16px;

  .field {
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  .field-label {
    color: var(--tone-ink-secondary);
    font-size: var(--tone-text-sm);
    font-weight: 500;
  }

  .field-hint {
    color: var(--tone-ink-muted);
    font-size: var(--tone-text-xs);
    font-variant-numeric: tabular-nums;
    line-height: 1.45;

    &.is-error {
      color: var(--tone-danger);
    }
  }

  .switch-field {
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
  }

  .form-actions {
    grid-column: 1 / -1;
    display: flex;
    justify-content: flex-end;
    align-items: center;
    gap: 8px;

    :deep(.nut-button) {
      margin-right: 0;
    }

    svg {
      margin-right: 4px;
    }
  }
}

.template-modal-backdrop {
  position: fixed;
  inset: 0;
  z-index: var(--tone-z-modal);
  background: var(--tone-scrim);
  display: flex;
  align-items: flex-end;
  justify-content: center;
  opacity: 0;
  transition: opacity var(--tone-dur-page-exit, 120ms) var(--tone-ease-exit);

  &[data-state="open"] {
    opacity: 1;
    transition: opacity var(--tone-dur-page-enter, 180ms) var(--tone-ease-out);
  }
}

.template-import-panel {
  width: min(100%, 720px);
  height: 82vh;
  max-height: 82vh;
  box-sizing: border-box;
  padding: 18px 16px calc(18px + env(safe-area-inset-bottom));
  border-radius: var(--tone-radius-xl) var(--tone-radius-xl) 0 0;
  border: 1px solid var(--tone-border);
  border-bottom: 0;
  background: var(--tone-bg-surface);
  box-shadow: var(--tone-shadow-popover);
  display: flex;
  flex-direction: column;
  gap: 10px;
  color: var(--tone-ink-secondary);
  opacity: 0;
  transform: translateY(16px);
  transition: opacity var(--tone-dur-page-exit, 120ms) var(--tone-ease-exit),
    transform var(--tone-dur-page-exit, 120ms) var(--tone-ease-exit);

  &[data-state="open"] {
    opacity: 1;
    transform: translateY(0);
    transition: opacity var(--tone-dur-page-enter, 180ms) var(--tone-ease-dialog-spring),
      transform var(--tone-dur-page-enter, 180ms) var(--tone-ease-dialog-spring);
  }

  &:focus {
    outline: none;
  }

  &:focus-visible {
    outline: none;
    box-shadow: var(--tone-shadow-popover), var(--tone-shadow-focus);
  }
}

.template-modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;

  h2 {
    margin: 0;
    font-size: var(--tone-text-lg);
    font-weight: 600;
    color: var(--tone-ink);
  }
}

.template-modal-close {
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
  flex-shrink: 0;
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

  svg {
    width: 15px;
    height: 15px;
  }
}

.template-target-trigger {
  width: 100%;
  min-height: 40px;
  padding: 0 12px;
  box-sizing: border-box;
  border: 1px solid var(--tone-border-control);
  border-radius: var(--tone-radius-md);
  background: var(--tone-bg-subtle);
  color: var(--tone-ink);
  font-size: var(--tone-text-caption);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  cursor: pointer;
  transition: background-color var(--tone-dur-control) var(--tone-ease-out),
    border-color var(--tone-dur-control) var(--tone-ease-out);

  &:hover {
    border-color: var(--tone-primary);
  }

  &:focus-visible {
    outline: none;
    box-shadow: var(--tone-shadow-focus);
  }
}

.template-target-label {
  color: var(--tone-ink-secondary);
  font-weight: 500;
}

.template-target-value {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: var(--tone-ink);
  font-weight: 500;

  svg {
    width: 12px;
    height: 12px;
    color: var(--tone-ink-muted);
  }
}

.template-content-editor {
  flex: 1;
  min-height: 220px;
  border: 1px solid var(--tone-border);
  border-radius: var(--tone-radius-md);
  background: var(--tone-bg-subtle);
  overflow: auto;

  :deep(.cmviewRef) {
    min-height: 220px;
  }

  :deep(.cm-editor) {
    min-height: 220px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .template-modal-backdrop,
  .template-import-panel,
  .template-modal-backdrop[data-state="open"],
  .template-import-panel[data-state="open"] {
    transform: none;
    transition: opacity 120ms linear;
  }
}

:global([data-tone-motion="instant"]) .template-modal-backdrop,
:global([data-tone-motion="instant"]) .template-import-panel {
  transition: none;
  transform: none;
}

@media (max-width: 767px) {
  .settings-btn,
  .settings-btn.is-compact {
    min-height: 44px;
    padding: 0 14px;
  }

  .field-input,
  .template-target-trigger {
    min-height: 44px;
  }

  .template-modal-close {
    width: 44px;
    height: 44px;
  }

  .request-form .form-actions :deep(.nut-button),
  .template-import-panel :deep(.nut-button) {
    min-height: 44px;
  }
}

@media screen and (max-width: 520px) {
  .title-wrapper {
    align-items: flex-start;
    flex-direction: column;
    padding: 14px 16px;
  }

  .card-header-actions {
    flex-wrap: wrap;
  }

  .request-form {
    grid-template-columns: minmax(0, 1fr);
  }

  .template-item {
    align-items: flex-start;
    flex-direction: column;
  }

  .template-actions {
    width: 100%;
    justify-content: flex-end;
  }
}
</style>
