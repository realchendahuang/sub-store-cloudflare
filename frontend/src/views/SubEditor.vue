<template>
  <div v-if="isDis">
  <div class="page-wrapper" @click="handleEditGlobalClick">
    <div
      v-if="editorTabsEnabled"
      class="editor-section-tabs"
      :style="{ top: navBarHeight }"
    >
      <div class="editor-section-tab-list" role="tablist">
        <button
          v-for="tab in SUB_EDITOR_TABS"
          :key="tab"
          type="button"
          class="editor-section-tab"
          :class="{ current: activeEditorTab === tab }"
          role="tab"
          :aria-selected="activeEditorTab === tab"
          @click="activeEditorTab = tab"
        >
          {{ $t(`editorPage.subConfig.editorTabs.${tab}`) }}
        </button>
      </div>
      <EditorGroupingTips />
    </div>
    <!-- 基础表单 -->
    <div
      v-show="isSubFormTabActive"
      class="form-block-wrapper"
    >
      <div
        v-if="appearanceSetting.isShowIcon && hasCustomIcon && (!editorTabsEnabled || activeEditorTab === 'display')"
        class="sticky-title-icon-container"
      >
        <nut-image
          :class="{ 'sub-item-customer-icon': !form.isIconColor }"
          :src="subIcon"
          fit="cover"
          show-loading
        />
      </div>
      <!-- <div class="sticky-title-wrapper">
        <p>{{ $t(`editorPage.subConfig.basic.label`) }}</p>
      </div> -->
      <nut-form class="form" :model-value="form" ref="ruleForm">
        <div v-show="!editorTabsEnabled || activeEditorTab === 'display'" class="editor-tab-content">
        <!-- name -->
        <nut-form-item
          required
          :label="$t(`editorPage.subConfig.basic.name.label`)"
          prop="name"
          :rules="[
            {
              required: true,
              message: $t(`editorPage.subConfig.basic.name.isEmpty`),
            },
            {
              validator: nameValidator,
              message: $t(`editorPage.subConfig.basic.name.isInvalid`),
            },
          ]"
        >
          <input
            class="nut-input-text"
            data-1p-ignore
            @blur="customerBlurValidate('name')"
            v-model.trim="form.name"
            :placeholder="$t(`editorPage.subConfig.basic.name.placeholder`)"
            :disabled="isEditMode"
            maxlength="64"
            autocapitalize="none"
            spellcheck="false"
            type="text"
          />
        </nut-form-item>
        <!-- displayName -->
        <nut-form-item
          :label="$t(`editorPage.subConfig.basic.displayName.label`)"
          prop="displayName"
        >
          <input
            class="nut-input-text"
            data-1p-ignore
            v-model.trim="form.displayName"
            :placeholder="
              $t(`editorPage.subConfig.basic.displayName.placeholder`)
            "
            type="text"
          />
        </nut-form-item>
        <!-- remark -->
        <nut-form-item
          :label="$t(`editorPage.subConfig.basic.remark.label`)"
          prop="remark"
        >
          <nut-textarea
            class="nut-input-text"
            :border="false"
            v-model="form.remark"
            :placeholder="
              $t(`editorPage.subConfig.basic.remark.placeholder`)
            "
            type="text"
            input-align="right"
            rows="1"
            :autosize="{ maxHeight: 140 }"
            max-length="100"
          />
        </nut-form-item>
        <!-- tag -->
        <nut-form-item
          :label="$t(`editorPage.subConfig.basic.tag.label`)"
          prop="tag"
        >
          <nut-input
            class="nut-input-text"
            v-model.trim="form.tag"
            :border="false"
            :placeholder="$t(`editorPage.subConfig.basic.tag.placeholder`)"
            type="text"
            input-align="right"
            right-icon="rect-right"
            @click-right-icon="showTagPopup"
          >
          </nut-input>
        </nut-form-item>
        <!-- icon -->
        <nut-form-item
          :label="$t(`editorPage.subConfig.basic.icon.label`)"
          prop="icon"
        >
          <nut-input
              :border="false"
              class="nut-input-text"
              v-model.trim="form.icon"
              :placeholder="$t(`editorPage.subConfig.basic.icon.placeholder`)"
              type="text"
              input-align="right"
            />
        </nut-form-item>
        <!-- isIconColor -->
        <nut-form-item
          :label="$t(`editorPage.subConfig.basic.isIconColor.label`)"
          prop="isIconColor"
          class="ignore-failed-wrapper"
        >
          <div class="switch-wrapper">
            <nut-switch v-model="form.isIconColor" />
          </div>
        </nut-form-item>
        </div>
        <div v-show="!editorTabsEnabled || activeEditorTab === 'content'" class="editor-tab-content">
        <template v-if="editType === 'subs'">
          <!-- source -->
          <nut-form-item
            required
            :label="$t(`editorPage.subConfig.basic.source.label`)"
            prop="source"
          >
            <div class="radio-wrapper">
              <nut-radiogroup direction="horizontal" v-model="form.source">
                <nut-radio shape="button" label="remote">
                  {{ $t(`editorPage.subConfig.basic.source.remote`) }}
                </nut-radio>
                <nut-radio shape="button" label="local">
                  {{ $t(`editorPage.subConfig.basic.source.local`) }}
                </nut-radio>
              </nut-radiogroup>
            </div>
          </nut-form-item>
          <!-- url / content -->
          <!-- :label="$t(`editorPage.subConfig.basic.url.label`)" -->
          <nut-form-item
            required
            
            v-if="form.source === 'remote'"
            prop="url"
            :rules="[
              {
                required: true,
                message: $t(`editorPage.subConfig.basic.url.isEmpty`),
              },
              {
                validator: urlValidator,
                message: $t(`editorPage.subConfig.basic.url.isIllegal`),
              },
            ]"
          >
            <template v-slot:label>
              <button type="button" class="label-tips" @click="urlTips">
                <span>{{$t(`editorPage.subConfig.basic.url.label`)}}</span>
                <span class="tips">
                  <span>{{$t(`editorPage.subConfig.basic.url.tips.label`)}}</span>
                </span>
              </button>
            </template>
            <nut-textarea
              class="textarea-wrapper"
              @blur="customerBlurValidate('url')"
              @change="strTrim('url')"
              v-model="form.url"
              :autosize="{ maxHeight: 110, minHeight: 50 }"
              :placeholder="$t(`editorPage.subConfig.basic.url.placeholder`)"
              type="text"
            />
          </nut-form-item>
          <nut-form-item
            v-else-if="form.source === 'local'"
            :label="undefined"
            prop="content"
          >
            <!-- <nut-textarea
              class="textarea-wrapper"
              v-model="form.content"
              text-align="left"
              :autosize="{ maxHeight: 410, minHeight: 50 }"
              :placeholder="
                $t(`editorPage.subConfig.basic.content.placeholder`)
              "
              type="text"
            /> -->
            <button type="button" class="cimg-button tone-touch-target" @click="isDis = false">
              <font-awesome-icon icon="fa-solid fa-maximize" />
              {{ $t(`editorPage.subConfig.basic.url.tips.fullScreenEdit`) }}
            </button>
            <input type="file" ref="fileInput" @change="fileChange" style="display: none">
            <button type="button" class="cimg-button tone-touch-target" @click="upload">
              <font-awesome-icon icon="fa-solid fa-cloud-arrow-up" />
              {{ $t(`editorPage.subConfig.basic.url.tips.importFromFile`) }}
            </button>
            <button type="button" class="cimg-button tone-touch-target" :disabled="localPreviewLoading || !localContentText.trim()" @click="validateLocalContent()">
              <font-awesome-icon icon="fa-solid fa-check" />
              {{ localPreviewLoading ? $t(`editorPage.subConfig.basic.content.validation.checking`) : $t(`editorPage.subConfig.basic.content.validation.action`) }}
            </button>
            <button type="button" class="button-tips tone-touch-target" @click="contentTips">
                <span class="tips">
                  <span>{{$t(`editorPage.subConfig.basic.url.tips.label`)}}</span>
                </span>
              </button>
            <div
              v-if="localPreviewSummary"
              class="local-preview-summary"
              :class="`is-${localPreviewSummary.status}`"
            >
              <div class="summary-title">
                <font-awesome-icon :icon="localPreviewSummary.status === 'success' ? 'fa-solid fa-check' : 'fa-solid fa-circle-xmark'" />
                <span>{{ localPreviewSummary.title }}</span>
              </div>
              <div v-if="localPreviewSummary.detail" class="summary-detail">
                {{ localPreviewSummary.detail }}
              </div>
              <div v-if="localPreviewTypeBadges.length > 0" class="summary-types">
                <nut-tag v-for="item in localPreviewTypeBadges" :key="item">
                  {{ item }}
                </nut-tag>
              </div>
            </div>
            <div style="margin-left: -15px; margin-right: -15px;max-height: 60vh;overflow: auto;">
              <cmView :isReadOnly="false" id="SubEditer"/>
            </div>
          </nut-form-item>
          <!-- ua -->
          <nut-form-item
            :label="$t(`editorPage.subConfig.basic.passThroughUA.label`)"
            prop="passThroughUA"
            class="ignore-failed-wrapper"
            v-if="form.source === 'remote'"
          >
            <div class="switch-wrapper">
              <nut-switch v-model="form.passThroughUA" @change="handlePassThroughUAChange"/>
            </div>
          </nut-form-item>
          <nut-form-item
            :label="$t(`editorPage.subConfig.basic.ua.label`)"
            prop="ua"
            v-if="form.source === 'remote'"
          >
            <nut-input
              :border="false"
              class="nut-input-text"
              v-model.trim="form.ua"
              :placeholder="userAgentPlaceholder"
              type="text"
              input-align="right"
              left-icon="tips"
              :readonly="passThroughUAOn"
              @click-left-icon="uaTips"
            />
          </nut-form-item>

          <nut-form-item
            :label="$t(`editorPage.subConfig.basic.subUserinfo.label`)"
            prop="subUserinfo"
          >
            <nut-input
              :border="false"
              class="nut-input-text"
              v-model.trim="form.subUserinfo"
              :placeholder="
                $t(`editorPage.subConfig.basic.subUserinfo.placeholder`)
              "
              type="text"
              input-align="right"
              left-icon="tips"
              @click-left-icon="subUserinfoTips"
            />
          </nut-form-item>

        </template>

        <template v-else-if="editType === 'collections'">
          <nut-cell
            class="nut-form-item line template-trigger"
            tabindex="0"
            role="button"
            @click.stop="openTemplatePicker"
            @keydown.enter.prevent="openTemplatePicker"
            @keydown.space.prevent="openTemplatePicker"
          >
            <div class="nut-cell__title nut-form-item__label">
              {{ $t(`editorPage.subConfig.basic.template.label`) }}
            </div>
            <div class="nut-cell__value nut-form-item__body">
              <div class="nut-form-item__body__slots">
                <nut-input
                  :model-value="selectedTemplateLabel"
                  :border="false"
                  class="nut-input-text template-trigger-input"
                  readonly
                  input-align="right"
                  left-icon="tips"
                  right-icon="rect-right"
                  @click-left-icon.stop="templateTips"
                  @click-right-icon.stop="openTemplatePicker"
                />
              </div>
            </div>
          </nut-cell>
          <nut-cell
            class="nut-form-item line include-subs-trigger"
            tabindex="0"
            role="button"
            :aria-expanded="!manualSubscriptionsIsFold"
            @click.stop="toggleManualSubscriptionsFold"
            @keydown.enter.prevent="toggleManualSubscriptionsFold"
            @keydown.space.prevent="toggleManualSubscriptionsFold"
          >
            <div class="nut-cell__title nut-form-item__label">
              {{ $t(`editorPage.subConfig.basic.subscriptions.label`) }}
            </div>
            <div class="nut-cell__value nut-form-item__body">
              <div class="nut-form-item__body__slots">
                <nut-input
                  :model-value="selectedSubsDisplay"
                  :border="false"
                  class="nut-input-text include-subs-trigger-input"
                  readonly
                  input-align="right"
                  :right-icon="manualSubscriptionsIsFold ? 'rect-right' : 'rect-down'"
                />
              </div>
            </div>
          </nut-cell>
          <div v-show="!manualSubscriptionsIsFold" class="include-subs-wrapper">
            <div v-show="!manualSubscriptionsIsFold && tags && tags.length > 0" class="tag-check">
              <div class="radio-wrapper">
                <button
                  v-for="i in tags"
                  :key="i.value"
                  type="button"
                  :class="{ tag: true, 'tone-touch-target': true, current: i.value === tag }"
                  :aria-pressed="i.value === tag"
                  @click="setTag(i.value)"
                >
                  {{ i.label }}
                </button>
              </div>
              <nut-checkbox v-model="subCheckbox" :indeterminate="subCheckboxIndeterminate" @click="subCheckboxClick"></nut-checkbox>
            </div>
            <nut-checkboxgroup
              v-show="!manualSubscriptionsIsFold"
              v-model="visibleSelectedSubscriptions"
              :class="[
                'subs-checkbox-wrapper',
                {
                  'is-simple-mode': appearanceSetting.isSimpleMode,
                  'is-dragging': isDragging,
                },
              ]"
            >
              <draggable
                v-model="displayedSubsSelectList"
                item-key="0"
                animation="180"
                :scroll-sensitivity="200"
                :force-fallback="true"
                :scroll-speed="8"
                :scroll="true"
                handle=".drag-handle"
                @start="onStartDrag"
                @end="onEndDrag"
              >
                <template #item="{ element }">
                  <nut-checkbox
                    :key="element[0]"
                    :label="element[0]"
                    text-position="left"
                    class="subs-checkbox"
                  >
                    <div class="sub-img-wrapper">
                      <nut-avatar
                        :class="{ 'sub-item-customer-icon': !element[4], 'icon': true  }"
                        v-if="element[2]"
                        :size="chooserAvatarSize"
                        :url="element[2]"
                        bg-color=""
                      ></nut-avatar>
                      <span class="sub-item">
                        <span class="name">{{ element[1] }}</span>
                        <span class="tag" v-for="i in element[3]" :key="i">
                          <nut-tag>{{ i }}</nut-tag>
                        </span>
                      </span>
                      <font-awesome-icon icon="fa-solid fa-bars" class="drag-handle"/>
                    </div>
                  </nut-checkbox>
                </template>
              </draggable>
            </nut-checkboxgroup>
          </div>
            <nut-form-item
              :label="$t(`editorPage.subConfig.basic.subUserinfo.label`)"
              prop="subUserinfo"
            >
              <nut-input
                :border="false"
                class="nut-input-text"
                v-model.trim="form.subUserinfo"
                :placeholder="
                  $t(`editorPage.subConfig.basic.subUserinfo.placeholder`)
                "
                type="text"
                input-align="right"
                left-icon="tips"
                @click-left-icon="subUserinfoTips"
              />
            </nut-form-item>
        </template>

        <nut-form-item
          v-if="editType === 'collections'"
          :label="$t(`editorPage.subConfig.basic.ignoreFailedRemoteSub.label`)"
          class="failure-mode-trigger"
          prop="ignoreFailedRemoteSub"
        >
          <nut-input
            :model-value="subFailureModeLabel"
            :border="false"
            class="nut-input-text failure-mode-input"
            readonly
            input-align="right"
            right-icon="rect-right"
            @click="openSubFailureModePicker"
            @click-right-icon="openSubFailureModePicker"
          />
        </nut-form-item>
        </div>
      </nut-form>
    </div>

    <!-- 节点操作 -->
    <div
      v-show="!editorTabsEnabled || activeEditorTab === 'actions'"
      class="editor-tab-content editor-actions-content"
      :class="{ 'editor-tab-fixed-offset': editorTabsEnabled }"
    >
      <CommonBlock />
      <ActionBlock
        ref="actionBlockRef"
        :checked="actionsChecked"
        :list="actionsList"
        @updateCustomNameModeFlag="updateCustomNameModeFlag"
        @addAction="addAction"
        @deleteAction="deleteAction"
        @toggleAction="toggleAction"
      />
    </div>
  </div>

  <div class="bottom-btn-wrapper">
    <nut-button @click="compare" class="compare-btn btn" plain shape="square">
      <font-awesome-icon icon="fa-solid fa-eye" />
      {{ $t("editorPage.subConfig.btn.compare") }}
    </nut-button>
    <nut-button
      @click="submit"
      class="submit-btn btn"
      type="primary"
      shape="square"
    >
      <font-awesome-icon icon="fa-solid fa-floppy-disk" />
      {{ $t("editorPage.subConfig.btn.save") }}
    </nut-button>
  </div>
</div>
<div v-else style="width: 100%;max-height: 95vh;">
    <button type="button" class="cimg-button tone-touch-target" @click="isDis = true">
      <font-awesome-icon icon="fa-solid fa-minimize" />
      {{ $t(`editorPage.subConfig.basic.url.tips.fullScreenEditCancel`) }}
    </button>
    <cmView :isReadOnly="false" id="SubEditer" />
  </div>
  <CompareTable
    v-if="compareTableIsVisible"
    :name="configName"
    :compareData="compareData"
    :showRefresh="true"
    @closeCompare="closeCompare"
    @refresh="refreshCompare"
  />
  <DesktopPicker
    v-if="editType === 'collections'"
    v-model="selectedSubFailureMode"
    v-model:visible="showSubFailureModePicker"
    :columns="subFailureModeColumns"
    :title="$t(`editorPage.subConfig.basic.ignoreFailedRemoteSub.label`)"
    :cancel-text="$t(`editorPage.subConfig.sourceNamePicker.cancel`)"
    :ok-text="$t(`editorPage.subConfig.sourceNamePicker.confirm`)"
    @confirm="handleSubFailureModeConfirm"
  />
  <DesktopPicker
    v-model="selectedTemplateValue"
    v-model:visible="showTemplatePicker"
    :columns="templateColumns"
    :title="$t(`editorPage.subConfig.basic.template.pickerTitle`)"
    :cancel-text="$t(`editorPage.subConfig.sourceNamePicker.cancel`)"
    :ok-text="$t(`editorPage.subConfig.sourceNamePicker.confirm`)"
    @confirm="handleTemplateConfirm"
  />
  <tag-popup
    v-model:visible="tagPopupVisible"
    ref="tagPopupRef"
    :currentTag="currentTag"
    @setTag="setTagValue">
  </tag-popup>
</template>

<script lang="ts" setup>
import { useCloudflareApi } from "@/api/app";
import logoIcon from "@/assets/icons/logo.png";
import logoRedIcon from "@/assets/icons/logo-red.png";
import { usePopupRoute } from "@/hooks/usePopupRoute";
import { useAppNotifyStore } from "@/store/appNotify";
import { useGlobalStore } from "@/store/global";
import { useSettingsStore } from '@/store/settings';
import { useSubsStore } from "@/store/subs";
import { useSystemStore } from "@/store/system";
import { addItem, deleteItem, toggleItem } from "@/utils/actionsOperate";
import { actionsToProcess } from "@/utils/actionsToPorcess";
import {
  getEditorFoldState,
  getEditorIsFolded,
  getEditorRouteValue,
  setEditorFoldState,
  setEditorRouteValue,
} from "@/utils/editorFoldState";
import {
  getEditorActiveTab,
  setEditorActiveTab,
} from "@/utils/editorTabState";
import { getEditorTabForValidationErrors } from "@/utils/editorTabValidation";
import { initStores } from "@/utils/initApp";
import draggable from "vuedraggable";
import CompareTable from "@/views/CompareTable.vue";
import ActionBlock from "@/views/editor/ActionBlock.vue";
import ScriptAction from "@/views/editor/components/ScriptAction.vue";
import CommonBlock from "@/views/editor/CommonBlock.vue";
import ActionRadio from "@/views/editor/components/ActionRadio.vue";
import FilterSelect from "@/views/editor/components/FilterSelect.vue";
import HandleDuplicate from "@/views/editor/components/HandleDuplicate.vue";
import Regex from "@/views/editor/components/Regex.vue";
import Sort from "@/views/editor/components/Sort.vue";
import TagPopup from "@/components/TagPopup.vue";
import DesktopPicker from "@/components/DesktopPicker.vue";
import EditorGroupingTips from "@/components/EditorGroupingTips.vue";
import { Dialog, Toast } from "@nutui/nutui";
import { storeToRefs } from "pinia";
import {
  computed,
  provide,
  reactive,
  ref,
  shallowRef,
  toRaw,
  watchEffect,
  watch,
} from "vue";
import { useI18n } from "vue-i18n";
import { useRoute, useRouter } from "vue-router";
import cmView from "@/views/editCode/cmView.vue";
import { useCodeStore } from "@/store/codeStore";
const cmStore = useCodeStore();
const isDis = ref(true)
const { t, locale } = useI18n();
const route = useRoute();
const router = useRouter();
const SUB_EDITOR_TAB_STORAGE_KEY = "sub-editor-active-tab";
const MANUAL_SUBSCRIPTIONS_FOLD_STORAGE_KEY = "manual-subscriptions-fold";
const MANUAL_SUBSCRIPTIONS_GROUP_STORAGE_KEY = "manual-subscriptions-group";
const cloudflareApi = useCloudflareApi();
const editType = route.params.editType as string;
const configName = route.params.id as string;
const subsStore = useSubsStore();
const { showNotify } = useAppNotifyStore();

const globalStore = useGlobalStore();
const systemStore = useSystemStore();
const settingsStore = useSettingsStore();
const { appearanceSetting } = storeToRefs(settingsStore);
const { navBarHeight } = storeToRefs(systemStore);

const padding = "env(safe-area-inset-bottom)";
const routeConfigName = computed(() => route.params.id as string);
const isEditMode = computed(() => routeConfigName.value !== "UNTITLED");
const editorGroupingMode = computed<EditorGroupingMode>(() => appearanceSetting.value.editorGroupingMode || "edit-only");
const editorTabsEnabled = computed(() => {
  if (editorGroupingMode.value === "disabled") return false;
  return true;
});
const SUB_EDITOR_TABS = ["display", "content", "actions"] as const;
type SubEditorTab = (typeof SUB_EDITOR_TABS)[number];
const SUB_EDITOR_PROP_TO_TAB: Partial<Record<string, SubEditorTab>> = {
  name: "display",
  displayName: "display",
  remark: "display",
  tag: "display",
  icon: "display",
  isIconColor: "display",
  source: "content",
  url: "content",
  content: "content",
  passThroughUA: "content",
  ua: "content",
  subUserinfo: "content",
  ignoreFailedRemoteSub: "content",
};
const availableEditorTabs = computed(() => [...SUB_EDITOR_TABS]);
const getSubEditorActiveTab = (
  path: string,
  tabs: readonly (typeof SUB_EDITOR_TABS)[number][],
) => {
  const defaultTab = tabs[0] || "display";

  if (!isEditMode.value) {
    return defaultTab;
  }

  return getEditorActiveTab(
    SUB_EDITOR_TAB_STORAGE_KEY,
    path,
    tabs,
    defaultTab,
  );
};
const activeEditorTab = ref(getSubEditorActiveTab(route.path, availableEditorTabs.value));
const isSubFormTabActive = computed(() => {
  return !editorTabsEnabled.value || ["display", "content"].includes(activeEditorTab.value);
});
watch(
  [() => route.path, availableEditorTabs, isEditMode],
  ([path, tabs]) => {
    activeEditorTab.value = getSubEditorActiveTab(path, tabs);
  },
  { immediate: true },
);
watch(activeEditorTab, (tab) => {
  if (!isEditMode.value) return;

  setEditorActiveTab(SUB_EDITOR_TAB_STORAGE_KEY, route.path, tab);
});
const setActiveSubEditorTab = (tab: SubEditorTab) => {
  if (!editorTabsEnabled.value) return;

  activeEditorTab.value = tab;
};
const focusValidationErrorTab = (errors: unknown) => {
  const tab = getEditorTabForValidationErrors(errors, SUB_EDITOR_PROP_TO_TAB);
  if (tab) {
    setActiveSubEditorTab(tab);
  }
};
const manualSubscriptionsDefaultFolded = computed(() => {
  return (appearanceSetting.value.manualSubscriptionsDisplayMode || "collapsed") === "collapsed";
});
const manualSubscriptionsIsFold = ref(
  getEditorIsFolded(
    MANUAL_SUBSCRIPTIONS_FOLD_STORAGE_KEY,
    route.path,
    manualSubscriptionsDefaultFolded.value,
  ),
);
const toggleManualSubscriptionsFold = () => {
  manualSubscriptionsIsFold.value = !manualSubscriptionsIsFold.value;
  setEditorFoldState(
    MANUAL_SUBSCRIPTIONS_FOLD_STORAGE_KEY,
    route.path,
    manualSubscriptionsIsFold.value,
  );
};
watch(
  [() => route.path, manualSubscriptionsDefaultFolded],
  ([path, defaultFolded]) => {
    if (getEditorFoldState(MANUAL_SUBSCRIPTIONS_FOLD_STORAGE_KEY, path) === undefined) {
      manualSubscriptionsIsFold.value = defaultFolded;
      return;
    }

    manualSubscriptionsIsFold.value = getEditorIsFolded(
      MANUAL_SUBSCRIPTIONS_FOLD_STORAGE_KEY,
      path,
      defaultFolded,
    );
  },
);
const chooserAvatarSize = computed(() => {
  return appearanceSetting.value.isSimpleMode ? "28" : "32";
});

type SubSelectRow = [string, string, string | undefined, string[] | undefined, boolean];

  const sub = computed(() => subsStore.getOneSub(configName));
  const collection = computed(() => subsStore.getOneCollection(configName));

  
  const subsSelectList = computed<SubSelectRow[]>(() => {
    return subsStore.subs.map(item => {
      return [
        item.name,
        item.displayName || item['display-name'] || item.name,
        item.icon || (appearanceSetting.value.isDefaultIcon ? logoIcon : logoRedIcon),
        item.tag,
        item.isIconColor !== false
      ];
    });
  });
  const hasUntagged = ref(false);
  const tags = computed(() => {
    if(!subsStore.subs || subsStore.subs.length === 0) return []
    const set = new Set()
    subsStore.subs.forEach(sub => {
      if (Array.isArray(sub.tag) && sub.tag.length > 0) {
        sub.tag.forEach(i => {
          set.add(i)
        });
      } else {
        hasUntagged.value = true
      }
    })

    let tags: any[] = Array.from(set)
    // if(tags.length === 0) return []
    tags = tags.map(i => ({ label: i, value: i }));
    const result = [{ label: t("specificWord.all"), value: "all" }, ...tags]
    if(hasUntagged.value) result.push({ label: t("specificWord.untagged"), value: "untagged" })
    return result
  });
  const tag = ref('all');
  const manualSubscriptionsGroupInitialized = ref(false);
  const manualSubscriptionsGroupTouched = ref(false);
  const tagPopupVisible = ref(false);
  const tagPopupRef = ref(null);
  const currentTag = computed(() => form.tag)
  const showTagPopup = () => {
    tagPopupVisible.value = true
  };
  const setTagValue = (tag: any) => {
    form.tag = tag;
  };
const selectedSubs = computed(() => {
  const subscriptions = form.subscriptions || [];
  if(!Array.isArray(subscriptions) || subscriptions.length === 0) {
    if (!Array.isArray(subsSelectList.value) || subsSelectList.value.length === 0) return `: ${t(`editorPage.subConfig.basic.subscriptions.empty`)}`
    return `: ${t(`editorPage.subConfig.basic.subscriptions.allEnabled`)}`
  }
    return `: ${subscriptions.map((name) => {
      const sub = subsStore.getOneSub(name);
      if(!sub) form.subscriptions = form.subscriptions.filter((n) => n !== name);
      return sub?.displayName || sub?.["display-name"] || sub?.name || `${name}(🚫)`;
    }).join(', ')}`
  });
const selectedSubsDisplay = computed(() => selectedSubs.value.replace(/^:\s*/, ""));
  const subFailureModeOptions = computed(() => {
    const prefix = "editorPage.subConfig.basic.ignoreFailedRemoteSub";
    return [
      {
        value: "disabled",
        label: t(`${prefix}.disabled`),
        note: t(`${prefix}.disabledNote`),
      },
      {
        value: "skip",
        label: t(`${prefix}.skip`),
        note: t(`${prefix}.skipNote`),
      },
    ];
  });
  const formatFailureModePickerText = (label: string, note?: string) => {
    if (!note) return label;
    return locale.value.startsWith("zh")
      ? `${label}（${note}）`
      : `${label} (${note})`;
  };
  const subFailureModeValue = computed(() => {
    return form.ignoreFailedRemoteSub === false || form.ignoreFailedRemoteSub == null
      ? "disabled"
      : "skip";
  });
  const subFailureModeColumns = computed(() => {
    return subFailureModeOptions.value.map((option) => ({
      text: formatFailureModePickerText(option.label, option.note),
      value: option.value,
    }));
  });
  const subFailureModeLabel = computed(() => {
    return subFailureModeOptions.value.find(
      (option) => option.value === subFailureModeValue.value
    )?.label || "";
  });
  const showSubFailureModePicker = ref(false);
  const selectedSubFailureMode = ref<string[]>([]);
  const openSubFailureModePicker = () => {
    selectedSubFailureMode.value = [subFailureModeValue.value];
    showSubFailureModePicker.value = true;
  };
  const handleSubFailureModeConfirm = ({ selectedValue }) => {
    const nextValue =
      selectedValue[0] ?? subFailureModeColumns.value[0]?.value ?? "disabled";
    selectedSubFailureMode.value = [nextValue];
    form.ignoreFailedRemoteSub = nextValue;
    showSubFailureModePicker.value = false;
  };
  const compareTableIsVisible = ref(false);
  usePopupRoute(compareTableIsVisible);
  const compareData = ref();
  const templateOptions = ref<any[]>([]);
  const showTemplatePicker = ref(false);
  const selectedTemplateValue = ref<string[]>([]);
  const selectedTemplate = computed(() => {
    return templateOptions.value.find((template) => template.name === form.templateId);
  });
  const selectedTemplateLabel = computed(() => {
    const template = selectedTemplate.value;
    if (!template) return form.templateId || "ACL4SSR Mihomo";
    return template.displayName || template.name;
  });
  const templateColumns = computed(() => {
    return templateOptions.value.map((template) => {
      const label = template.displayName || template.name;
      const type = template.readonly
        ? t("editorPage.subConfig.basic.template.builtIn")
        : t("editorPage.subConfig.basic.template.custom");
      return {
        text: `${label}（${type} · ${template.target || "mihomo"}）`,
        value: template.name,
      };
    });
  });
  const openTemplatePicker = () => {
    selectedTemplateValue.value = [form.templateId || templateColumns.value[0]?.value || "acl4ssr-mihomo"];
    showTemplatePicker.value = true;
  };
  const handleTemplateConfirm = ({ selectedValue }) => {
    const nextValue = selectedValue[0] ?? templateColumns.value[0]?.value ?? "acl4ssr-mihomo";
    selectedTemplateValue.value = [nextValue];
    form.templateId = nextValue;
    showTemplatePicker.value = false;
  };

let scrollTop = 0;
const isInit = ref(false);
const ruleForm = ref<any>(null);
const actionsChecked = reactive([]);
const actionsList = reactive([]);
const isget = ref(false);
const fileInput = ref(null);
const localPreviewLoading = ref(false);
const localPreviewSummary = ref<{
  status: "success" | "danger";
  title: string;
  detail?: string;
  types?: Record<string, number>;
} | null>(null);
const form = reactive<any>({
  name: "",
  displayName: "",
  form: "",
  remark: "",
  ignoreFailedRemoteSub: false,
  passThroughUA: false,
  icon: "",
  isIconColor: true,
  process: [],
});
provide("form", form);

const ignoreList: string[] = ["Quick Setting Operator"];
const localContentText = computed(() => String(cmStore.EditCode['SubEditer'] || form.content || ""));
const localPreviewTypeBadges = computed(() => {
  const types = localPreviewSummary.value?.types || {};
  return Object.entries(types)
    .sort(([left], [right]) => left.localeCompare(right))
    .map(([type, count]) => `${type} × ${count}`);
});
watch(
  () => cmStore.EditCode['SubEditer'],
  (newCode) => {
    form.content = newCode;
    localPreviewSummary.value = null;
  }
);

watchEffect(() => {
  if (isInit.value) return;
  if (configName === "UNTITLED") {
    // 新建时，初始化表单
    switch (editType) {
      case "collections":
        form.subscriptions = [];
        form.templateId = "acl4ssr-mihomo";
        break;
      case "subs":
        form.source = "remote";
        form.url = "";
        form.content = "";
        form.ua = "";
        cmStore.setEditCode('SubEditer', "");
        break;
    }
    // 标记 加载完成
    isInit.value = true;
    return;
  }

  const sourceData: any = toRaw(sub.value) || toRaw(collection.value);
  if (!sourceData) {
    return;
  }
  if (!Array.isArray(sourceData.process)) {
    sourceData.process = [];
  }
  const newProcess = JSON.parse(JSON.stringify(sourceData.process));
  let ignoreFailedRemoteSub = sourceData.ignoreFailedRemoteSub;
  if (ignoreFailedRemoteSub === true || ignoreFailedRemoteSub === 'quiet' || ignoreFailedRemoteSub === 'enabled') {
    ignoreFailedRemoteSub = 'skip';
  } else if (ignoreFailedRemoteSub === false || ignoreFailedRemoteSub == null) {
    ignoreFailedRemoteSub = 'disabled';
  }
  form.ignoreFailedRemoteSub = ignoreFailedRemoteSub;
  form.passThroughUA = sourceData.passThroughUA;
  form.name = sourceData.name;
  form.displayName = sourceData.displayName || sourceData["display-name"];
  form.remark = sourceData.remark;
  form.icon = sourceData.icon;
  form.isIconColor = sourceData.isIconColor !== false;
  form.process = newProcess;
  form.subUserinfo = sourceData.subUserinfo;
  form.tag = Array.isArray(sourceData.tag)
    ? sourceData.tag.join(", ")
    : sourceData.tag;
  switch (editType) {
    case "collections":
      form.subscriptions = Array.isArray(sourceData.subscriptions)
        ? [...sourceData.subscriptions]
        : [];
      form.templateId = sourceData.templateId || "acl4ssr-mihomo";
      break;
    case "subs":
      form.source = sourceData.source;
      form.url = sourceData.url;
      form.content = sourceData.content;
      cmStore.setEditCode('SubEditer', sourceData.content);
      form.ua = sourceData.ua;
      form._savedUA = sourceData._savedUA;
      if(form.passThroughUA && form.ua){
        showNotify({
          type: "warning",
          title: t(`editorPage.subConfig.basic.passThroughUA.warning`),
          duration: 65535,
        });
      }
      break;
  }

  if (sourceData.process.length > 0) {
    form.process.forEach((item) => {
      const { type, id, customName, disabled } = item;

      if (!ignoreList.includes(type)) {
        actionsChecked.push([id, true]);
        const action = {
          type,
          id,
          customName,
          tipsDes: t(`editorPage.subConfig.nodeActions['${type}'].tipsDes`),
          component: null,
          enabled: !disabled,
        };
          switch (type) {
          case "Flag Operator":
          case "Resolve Domain Operator":
            action.component = shallowRef(ActionRadio);
            break;
          case "Sort Operator":
            action.component = shallowRef(Sort);
            break;
          case "Region Filter":
          case "Type Filter":
            action.component = shallowRef(FilterSelect);
            break;
          case "Regex Filter":
          case "Regex Sort Operator":
          case "Regex Delete Operator":
          case "Regex Rename Operator":
            action.component = shallowRef(Regex);
            break;
          case "Handle Duplicate Operator":
            action.component = shallowRef(HandleDuplicate);
            break;
          case "Script Filter":
          case "Script Operator":
            action.component = shallowRef(ScriptAction);
            break;
          default:
            break;
        }
        actionsList.push(action);
      }
    });
  }
  // 标记 加载完成
  isInit.value = true;
  return;
});

watchEffect(async () => {
  if (editType !== "collections" || templateOptions.value.length > 0) return;
  const res = await cloudflareApi.getTemplates();
  if (res?.data?.status === "success" && Array.isArray(res.data.data)) {
    templateOptions.value = res.data.data;
  }
});

const addAction = (val) => {
  addItem(form, actionsList, actionsChecked, val, t);
};

const deleteAction = (id) => {
  deleteItem(form, actionsList, actionsChecked, id);
};

const toggleAction = (id) => {
  toggleItem(actionsList, id);
};

const closeCompare = () => {
  document.querySelector("html").style["overflow-y"] = "";
  document.querySelector("html").style.height = "";
  document.body.style.height = "";
  document.body.style["overflow-y"] = "";
  (document.querySelector("#app") as HTMLElement).style["overflow-y"] = "";
  (document.querySelector("#app") as HTMLElement).style.height = "";

  compareTableIsVisible.value = false;

  window.scrollTo({
    top: scrollTop,
    behavior: "instant" as any,
  });

  router.back();
};
const upload = async() => {
  try {
    fileInput.value.click()
  } catch (e) {
    console.error(e);
  }
}

const readTextFile = (file: File) => new Promise<string>((resolve, reject) => {
  const reader = new FileReader();
  reader.onload = () => resolve(String(reader.result || ""));
  reader.onerror = () => reject(reader.error || new Error("Failed to read file"));
  reader.readAsText(file);
});

const summarizePreviewNodes = (nodes: any[]) => {
  return nodes.reduce<Record<string, number>>((result, node) => {
    const type = String(node?.type || t("specificWord.unknownType"));
    result[type] = (result[type] || 0) + 1;
    return result;
  }, {});
};

const formatPreviewSummary = (nodes: any[]) => {
  const types = summarizePreviewNodes(nodes);
  const typeText = Object.entries(types)
    .sort(([left], [right]) => left.localeCompare(right))
    .map(([type, count]) => `${type} × ${count}`)
    .join(", ");
  return {
    title: t("editorPage.subConfig.basic.content.validation.success", { count: nodes.length }),
    detail: typeText ? t("editorPage.subConfig.basic.content.validation.detail", { types: typeText }) : "",
    types,
  };
};

const validateLocalContent = async (content = localContentText.value, options?: { notify?: boolean }) => {
  if (form.source !== "local") return false;
  const raw = String(content || "");
  if (!raw.trim()) {
    localPreviewSummary.value = {
      status: "danger",
      title: t("editorPage.subConfig.basic.content.validation.empty"),
    };
    return false;
  }

  localPreviewLoading.value = true;
  try {
    const res = await cloudflareApi.previewItem("sub", {
      ...toRaw(form),
      source: "local",
      content: raw,
      process: actionsToProcess(form.process, actionsList, ignoreList),
    });
    const responsePayload: any = res?.data;
    const nodes = Array.isArray(responsePayload?.data?.original) ? responsePayload.data.original : [];
    if (responsePayload?.status !== "success" || nodes.length === 0) {
      throw new Error(responsePayload?.error?.message || t("editorPage.subConfig.basic.content.validation.noNodes"));
    }
    const summary = formatPreviewSummary(nodes);
    localPreviewSummary.value = { status: "success", ...summary };
    if (options?.notify) {
      showNotify({
        type: "success",
        title: summary.title,
        content: summary.detail,
      });
    }
    return true;
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    localPreviewSummary.value = {
      status: "danger",
      title: t("editorPage.subConfig.basic.content.validation.failed"),
      detail: message,
    };
    if (options?.notify) {
      showNotify({
        type: "danger",
        title: t("editorPage.subConfig.basic.content.validation.failed"),
        content: message,
      });
    }
    return false;
  } finally {
    localPreviewLoading.value = false;
  }
};

const fileChange = async (event) => {
  const file = event.target.files[0];
  if(!file) return
  try {
    const content = await readTextFile(file);
    cmStore.setEditCode("SubEditer", content);
    await validateLocalContent(content, { notify: true });
  } catch (e) {
    showNotify({
      type: "danger",
      title: t("editorPage.subConfig.basic.content.validation.importFailed"),
    });
    console.error(e);
  }
};
const fetchCompareData = async () => {
  Toast.loading(t("editorPage.subConfig.basic.content.validation.compareLoading"), {
    id: "compare",
    cover: true,
    duration: 1500,
  });
  try {
    const data: any = JSON.parse(JSON.stringify(toRaw(form)));
    data.process = actionsToProcess(data.process, actionsList, ignoreList);
    if (data.ignoreFailedRemoteSub === "disabled") {
      data.ignoreFailedRemoteSub = false;
    }
    delete data.firstSubFlow;
    delete data.proxy;
    delete data.mergeSources;
    data.tag = [
      ...new Set(
        (data.tag || "")
          .split(",")
          .map((item: string) => item.trim())
          .filter((item: string) => item.length)
      ),
    ];
    actionsChecked.forEach((item) => {
      if (!item[1]) {
        const index = data.process.findIndex((i) => i.id === item[0]);
        if (index > -1) {
          data.process.splice(index, 1);
        }
      }
    });
    // if (configName !== "UNTITLED") {
    //   await subsStore.fetchFlows(ref([data]).value);
    // }
    const type = editType === "collections" ? "collection" : "sub";
    const res = await cloudflareApi.previewItem(type, data);
    if (res?.data?.status === "success") {
      compareData.value = res.data.data;
    } else {
      compareData.value = null;
    }
  } catch (e) {
    console.error(e);
    compareData.value = null;
  }
  Toast.hide("compare");
};

const openComparePanel = () => {
  scrollTop = document.documentElement.scrollTop || document.body.scrollTop;
  globalStore.setSavedPositions(route.path, { left: 0, top: scrollTop });

  document.querySelector("html").style["overflow-y"] = "hidden";
  document.querySelector("html").style.height = "100%";
  document.body.style.height = "100%";
  document.body.style["overflow-y"] = "hidden";
  (document.querySelector("#app") as HTMLElement).style["overflow-y"] = "hidden";
  (document.querySelector("#app") as HTMLElement).style.height = "100%";

  compareTableIsVisible.value = true;
};

const compare = () => {
  ruleForm.value.validate().then(async ({ valid, errors }: any) => {
    if (!valid) {
      focusValidationErrorTab(errors);
      Dialog({
        title: t(`editorPage.subConfig.pop.errorTitle`),
        content: errors[0].message,
        popClass: "auto-dialog",
        noCancelBtn: true,
        okText: t(`editorPage.subConfig.pop.errorBtn`),
        // @ts-ignore
        closeOnClickOverlay: true,
      });
      return;
    }
    await fetchCompareData();
    openComparePanel();
  });
};

const refreshCompare = async () => {
  await fetchCompareData();
};

const passThroughUAOn = computed(() => {
  return form.source === "remote" && form.passThroughUA;
});

const userAgentPlaceholder = computed(() => {
  return passThroughUAOn.value
    ? t(`editorPage.subConfig.basic.ua.placeholderDisabled`)
    : t(`editorPage.subConfig.basic.ua.placeholder`);
});

const handlePassThroughUAChange = (val) => {
  if (val) {
    form._savedUA = form.ua;
    form.ua = "";
  } else {
    if (form._savedUA !== undefined) {
      form.ua = form._savedUA;
      form._savedUA = undefined;
    }
  }
};

const submit = () => {
  if (isget.value) {
    showNotify({
      type: "success",
      title: t("editorPage.subConfig.basic.content.validation.submitBusy"),
    });
    return;
  }
  ruleForm.value.validate().then(async ({ valid, errors }: any) => {
    isget.value = true;
    // 如果验证失败
    if (!valid) {
      isget.value = false;
      focusValidationErrorTab(errors);
      Dialog({
        title: t(`editorPage.subConfig.pop.errorTitle`),
        content: errors[0].message,
        popClass: "auto-dialog",
        noCancelBtn: true,
        okText: t(`editorPage.subConfig.pop.errorBtn`),
        // @ts-ignore
        closeOnClickOverlay: true,
      });
      return;
    }
    Toast.loading(t("editorPage.subConfig.basic.content.validation.submitLoading"), {
      id: "submits",
      cover: true,
      duration: 1500,
    });
    // 如果验证成功，开始保存/修改
    const data: any = JSON.parse(JSON.stringify(toRaw(form)));
    if (editType === "subs" && data.source === "local") {
      const isValidLocalContent = await validateLocalContent(localContentText.value, { notify: true });
      if (!isValidLocalContent) {
        isget.value = false;
        Toast.hide("submits");
        focusValidationErrorTab([{ prop: "content" }]);
        return;
      }
      data.content = localContentText.value;
    }
    delete data.proxy;
    delete data.mergeSources;
    data.tag = [
      ...new Set(
        (data.tag || "")
          .split(",")
          .map((item: string) => item.trim())
          .filter((item: string) => item.length)
      ),
    ];
    data["display-name"] = data.displayName;
    data.process = actionsToProcess(data.process, actionsList, ignoreList);
    if (data.ignoreFailedRemoteSub === "disabled"){
      data.ignoreFailedRemoteSub = false;
    }
    delete data.firstSubFlow;

    let res = null;

    if (configName === "UNTITLED") {
      res = await cloudflareApi.createItem(editType, data);
      await subsStore.fetchSubsData();
      if (data.source === "remote") await initStores(false, true, { forceFlows: true });
    } else {
      let apiType = "";
      if (editType === "subs") {
        apiType = "sub";
      } else if (editType === "collections") {
        apiType = "collection";
      }
      res = await cloudflareApi.editItem(apiType, configName, data);

      if (configName === data.name) {
        // @ts-ignore
        await subsStore.updateOneData(editType, configName);
      } else {
        await subsStore.fetchSubsData();
      }
    }

    if (res?.data?.status === "success") {
      router.replace("/").then(() => {
        if (res)
          showNotify({
            type: "success",
            title: t(`editorPage.subConfig.pop.succeedMsg`),
          });
      });
    }
    isget.value = false;
    Toast.hide("submits");
  });
};

// 名称验证器
const nameValidator = (val: string): Promise<boolean> => {
  return new Promise((resolve) => {
    if (!/^[a-z0-9_-]{1,64}$/.test(val) || val === "UNTITLED") return resolve(false);
    const nameList = [
      ...subsStore.subs.map((item) => item.name),
      ...subsStore.collections.map((item) => item.name),
    ];
    return resolve(!(nameList.includes(val) && configName !== val));
  });
};

// url 格式验证器
const urlValidator = (val: string): Promise<boolean> => {
  return new Promise((resolve) => {
    if (/\n/.test(val)) {
      resolve(
        val
          .split(/[\r\n]+/)
          .map((i) => i.trim())
          .filter((i) => i.length)
          .every((i) => /^(http|https):\/\/\S+$/.test(i))
      );
    } else {
      resolve(/^(http|https):\/\/\S+$/.test(val));
    }
  });
};

  // 失去焦点触发验证
  const customerBlurValidate = (prop: string) => {
    ruleForm.value.validate(prop);
  };
  // 去除空格
  const strTrim = (prop: string) => {
    if (typeof form[prop] === "string") {
      // 去除首尾空格
      form[prop] = form[prop].trim();
    }
  }
  // 图标
  const hasCustomIcon = computed(() => Boolean(String(form.icon || "").trim()));
  const subIcon = computed(() => {
    const customIcon = String(form.icon || "").trim();
    if (customIcon) {
      return customIcon;
    }
    return appearanceSetting.value.isDefaultIcon ? logoIcon : logoRedIcon;
  });
  const uaTips = () => {
    Dialog({
        title: t("editorPage.subConfig.basic.ua.tips.title"),
        content: t("editorPage.subConfig.basic.ua.tips.content"),
        popClass: 'auto-dialog',
        okText: 'OK',
        noCancelBtn: true,
        closeOnPopstate: true,
        lockScroll: false,
      });
  };
  const subUserinfoTips = () => {
    Dialog({
        title: t("editorPage.subConfig.basic.subUserinfo.tips.title"),
        content: t("editorPage.subConfig.basic.subUserinfo.tips.content"),
        popClass: 'auto-dialog',
        okText: 'OK',
        noCancelBtn: true,
        closeOnPopstate: true,
        lockScroll: false,
      });
  };
  const templateTips = () => {
    const template = selectedTemplate.value;
    Dialog({
        title: selectedTemplateLabel.value,
        content: t("editorPage.subConfig.basic.template.tips", {
          type: template?.readonly
            ? t("editorPage.subConfig.basic.template.builtIn")
            : t("editorPage.subConfig.basic.template.custom"),
          target: template?.target || "mihomo",
        }),
        popClass: 'auto-dialog',
        textAlign: 'left',
        okText: 'OK',
        noCancelBtn: true,
        closeOnPopstate: true,
        lockScroll: false,
      });
  };
  const urlTips = () => {
    Dialog({
        title: t('editorPage.subConfig.basic.url.tips.title'),
        content: t('editorPage.subConfig.basic.url.tips.content'),
        popClass: 'auto-dialog',
        textAlign: 'left',
        okText: 'OK',
        noCancelBtn: true,
        closeOnPopstate: true,
        lockScroll: false,
      });
  };
  const contentTips = () => {
    Dialog({
        title: t('editorPage.subConfig.basic.content.tips.title'),
        content: t('editorPage.subConfig.basic.content.tips.content'),
        popClass: 'auto-dialog',
        textAlign: 'left',
        okText: 'OK',
        noCancelBtn: true,
        closeOnPopstate: true,
        lockScroll: false,
      });
  };
  const normalizeTagList = (value: any): string[] => {
    const source = Array.isArray(value) ? value : String(value || "").split(",");
    return source
      .map((item) => String(item).trim())
      .filter((item) => item.length);
  };
  const getMatchingCollectionGroup = () => {
    const collectionTags = normalizeTagList(form.tag);
    if (collectionTags.length === 0) return "";

    const subTagSet = new Set<string>();
    subsSelectList.value.forEach(([, , , subTags]) => {
      normalizeTagList(subTags).forEach((item) => subTagSet.add(item));
    });

    return collectionTags.find((item) => subTagSet.has(item)) || "";
  };
  const isManualSubscriptionsGroupAvailable = (group: string) => {
    if (group === "all") return true;
    if (!Array.isArray(tags.value) || tags.value.length === 0) return false;

    return tags.value.some((item) => item.value === group);
  };
  const applyInitialManualSubscriptionsGroup = () => {
    if (editType !== "collections") return;
    if (!isInit.value) return;
    if (manualSubscriptionsGroupInitialized.value || manualSubscriptionsGroupTouched.value) return;
    if (tag.value !== "all") return;

    const rememberedGroup = getEditorRouteValue(
      MANUAL_SUBSCRIPTIONS_GROUP_STORAGE_KEY,
      route.path,
    );
    if (rememberedGroup && isManualSubscriptionsGroupAvailable(rememberedGroup)) {
      tag.value = rememberedGroup;
      manualSubscriptionsGroupInitialized.value = true;
      return;
    }
    if (rememberedGroup && subsSelectList.value.length === 0) return;

    const matchedGroup = getMatchingCollectionGroup();
    if (!matchedGroup) return;

    tag.value = matchedGroup;
    manualSubscriptionsGroupInitialized.value = true;
  };
  const setTag = (current) => {
    manualSubscriptionsGroupTouched.value = true;
    tag.value = current;
    setEditorRouteValue(
      MANUAL_SUBSCRIPTIONS_GROUP_STORAGE_KEY,
      route.path,
      current,
    );
  };
  const shouldShowElement = (element) => {
    if(tag.value === 'all') return true
    if(tag.value === 'untagged') return !Array.isArray(element) || element.length === 0
    return element.includes(tag.value)
  };
  const ensureSubscriptions = (): string[] => {
    if (!Array.isArray(form.subscriptions)) {
      form.subscriptions = [];
    }
    return form.subscriptions;
  };
  const hasSameSubscriptions = (left: string[], right: string[]) => {
    return left.length === right.length && left.every((name, index) => name === right[index]);
  };
  const skipNextDisplayedListSync = ref(false);
  const replaceSubscriptions = (
    nextSubscriptions: string[],
    options?: { preserveDisplayedOrder?: boolean },
  ) => {
    const subscriptions = ensureSubscriptions();

    if (hasSameSubscriptions(subscriptions, nextSubscriptions)) {
      return;
    }

    if (options?.preserveDisplayedOrder) {
      skipNextDisplayedListSync.value = true;
    }

    subscriptions.splice(0, subscriptions.length, ...nextSubscriptions);
  };
  const syncSubscriptionsFromRows = (rows: SubSelectRow[]) => {
    const selectedSet = new Set(ensureSubscriptions());
    const nextSubscriptions = rows
      .filter(([name]) => selectedSet.has(name))
      .map(([name]) => name);

    replaceSubscriptions(nextSubscriptions, { preserveDisplayedOrder: true });
  };
  const selectedSubscriptions = computed(() => {
    return Array.isArray(form.subscriptions) ? form.subscriptions : [];
  });
  const isRowVisibleByName = (name: string) => {
    const row = subsSelectList.value.find((item) => item[0] === name);
    return row ? shouldShowElement(row[3]) : false;
  };
  const orderedSubsSelectList = computed<SubSelectRow[]>(() => {
    const selectedRows = selectedSubscriptions.value
      .map(name => subsSelectList.value.find(item => item[0] === name))
      .filter((item): item is SubSelectRow => Boolean(item));
    const selectedSet = new Set(selectedRows.map(([name]) => name));

    return [
      ...selectedRows,
      ...subsSelectList.value.filter(([name]) => !selectedSet.has(name)),
    ];
  });
  const getCurrentVisibleRows = () => {
    if (displayedSubsSelectList.value.length > 0) {
      return displayedSubsSelectList.value;
    }

    return orderedSubsSelectList.value.filter((item) => shouldShowElement(item[3]));
  };
  const visibleSelectedSubscriptions = computed<string[]>({
    get: () => {
      return selectedSubscriptions.value.filter((name) => isRowVisibleByName(name));
    },
    set: (visibleSelectedNames) => {
      const subscriptions = ensureSubscriptions();
      const visibleRowOrder = getCurrentVisibleRows().map(([name]) => name);
      const visibleSet = new Set(visibleRowOrder);
      const visibleSelectedSet = new Set(visibleSelectedNames);
      const visibleSelectedRowOrder = visibleRowOrder.filter((name) => visibleSelectedSet.has(name));
      const nextSubscriptions = subscriptions.filter((name) => {
        return !visibleSet.has(name) || visibleSelectedSet.has(name);
      });
      const findExistingIndex = (name: string) => nextSubscriptions.indexOf(name);

      visibleSelectedRowOrder.forEach((name, index) => {
        if (findExistingIndex(name) > -1) return;

        const nextVisibleAnchor = visibleSelectedRowOrder
          .slice(index + 1)
          .find((candidate) => findExistingIndex(candidate) > -1);

        if (nextVisibleAnchor) {
          nextSubscriptions.splice(findExistingIndex(nextVisibleAnchor), 0, name);
          return;
        }

        const previousVisibleAnchor = visibleSelectedRowOrder
          .slice(0, index)
          .reverse()
          .find((candidate) => findExistingIndex(candidate) > -1);

        if (previousVisibleAnchor) {
          nextSubscriptions.splice(findExistingIndex(previousVisibleAnchor) + 1, 0, name);
          return;
        }

        nextSubscriptions.push(name);
      });

      replaceSubscriptions(nextSubscriptions, { preserveDisplayedOrder: true });
    },
  });
  const mergeVisibleOrder = <T>(
    source: T[],
    reorderedVisibleItems: T[],
    shouldInclude: (item: T) => boolean,
  ) => {
    let visibleIndex = 0;

    return source.map((item) => {
      if (!shouldInclude(item)) {
        return item;
      }

      const reorderedItem = reorderedVisibleItems[visibleIndex];
      visibleIndex += 1;
      return reorderedItem ?? item;
    });
  };
  const subCheckboxIndeterminate = ref(true);
  const subCheckbox = ref(true);
  const subCheckboxClick = () => {
    const group = getCurrentVisibleRows().map(([name]) => name);
    if (subCheckboxIndeterminate.value) {
      visibleSelectedSubscriptions.value = group;
    } else if (!subCheckbox.value) {
      visibleSelectedSubscriptions.value = [];
      // subCheckbox.value = !subCheckbox.value
    } else {
      visibleSelectedSubscriptions.value = group;
      // subCheckbox.value = !subCheckbox.value
    }
    subCheckboxIndeterminate.value = false
  };
  const displayedSubsSelectList = ref<SubSelectRow[]>([]);
  const isDragging = ref(false);
  const syncDisplayedSubsSelectList = () => {
    displayedSubsSelectList.value = orderedSubsSelectList.value.filter((item) => shouldShowElement(item[3]));
  };

  const onStartDrag = () => {
    isDragging.value = true;
  };

  const onEndDrag = () => {
    const mergedRows = mergeVisibleOrder(
      orderedSubsSelectList.value,
      displayedSubsSelectList.value,
      (item) => shouldShowElement(item[3]),
    );
    isDragging.value = false;
    syncSubscriptionsFromRows(mergedRows);
    syncDisplayedSubsSelectList();
  };
  watch([() => form.tag, subsSelectList, tags, isInit], () => {
    applyInitialManualSubscriptionsGroup();
  }, { immediate: true, deep: true });
  watch([tag, subsSelectList], () => {
    if (isDragging.value) return;
    syncDisplayedSubsSelectList();
  }, { immediate: true });
  watch(selectedSubscriptions, () => {
    if (isDragging.value) return;
    if (skipNextDisplayedListSync.value) {
      skipNextDisplayedListSync.value = false;
      return;
    }
    syncDisplayedSubsSelectList();
  }, { deep: true });
  watch([tag, selectedSubscriptions, subsSelectList], () => {
    const selected = toRaw(selectedSubscriptions.value) || []
    const group = subsSelectList.value.filter(item => shouldShowElement(item[3])).map(item => item[0]) || []
    // 1. group 中不包含 selected 中的任何元素, subCheckbox 为 false, subCheckboxIndeterminate 为 false
    // 2. group 中包含 selected 中的任意元素, subCheckbox 为 true, subCheckboxIndeterminate 为 true
    // 3. group 中包含 selected 中的所有元素, subCheckbox 为 true, subCheckboxIndeterminate 为 false
    if (group.every(item => selected.includes(item))) {
      subCheckbox.value = true
      subCheckboxIndeterminate.value = false
    } else if (group.some(item => selected.includes(item))) {
      subCheckbox.value = true
      subCheckboxIndeterminate.value = true
    } else {
      subCheckbox.value = false
      subCheckboxIndeterminate.value = false
    }
  }, { immediate: true, deep: true });
  // const subCheckboxIndeterminate = computed(() => {
  //   const selected = toRaw(form.subscriptions)
  //   const currentGroup = subsSelectList.value.filter(item => shouldShowElement(item[3])).map(item => item[0])
  //   return true
  // });

const actionBlockRef = ref(null)
const customNameModeFlag = ref(false)
const updateCustomNameModeFlag = (flag) => customNameModeFlag.value = flag
const handleEditGlobalClick = () => {
  if (actionBlockRef.value) {
    if (customNameModeFlag.value) {
      // exit
      actionBlockRef.value.exitAllEditName();
    }
  }
}
</script>

<style lang="scss" scoped>
.page-wrapper {
  padding: 0 var(--safe-area-side) calc(v-bind("padding") + 72px)
    var(--safe-area-side);

  :deep(.nut-cell-group__warp) {
    border-radius: var(--tone-radius-lg);
    background: var(--tone-bg-surface);
    border: 1px solid var(--tone-border);
  }
  :deep(.nut-icon-tips:before), :deep(.nut-icon-shop:before) {
    cursor: pointer;
  }
}
.tag-check {
  display: flex;
  justify-content: space-between;
  :deep(.nut-checkbox__label) {
    margin-left: 0;
    margin-right: 0;
  }
}
.radio-wrapper {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;

  :deep(.nut-radio__button.false) {
    background: var(--tone-bg-subtle);
    border-color: var(--tone-border);
    color: var(--tone-ink-secondary);
  }
  :deep(.nut-radio__button) {
    padding: 5px 10px;
    border-radius: var(--tone-radius-pill);
  }
}

.form-block-wrapper {
  position: relative;
  .sticky-title-icon-container {
    display: flex;
    justify-content: center;
    padding: 8px 0 4px;
    .nut-image {
      width: 64px;
      height: 64px;
      border-radius: var(--tone-radius-md);
      border: 1px solid var(--tone-border);
      overflow: hidden;
      background: var(--tone-bg-surface);
      padding: 8px;
      :deep(img) {
        width: 100%;
        height: 100%;
        border-radius: var(--tone-radius-sm);
      }
    }
    .sub-item-customer-icon {
      :deep(img) {
        filter: grayscale(1) brightness(var(--img-brightness));
      }
    }
  }
  .button-tips {
    border: 0;
    background: transparent;
    padding: 2px 4px;
    border-radius: var(--tone-radius-sm);
    color: var(--tone-ink);
    cursor: pointer;
    font: inherit;
    font-size: var(--tone-text-xs);
    text-decoration: underline;
    text-underline-offset: 2px;
    margin-left: 6px;

    &:focus-visible {
      outline: none;
      box-shadow: var(--tone-shadow-focus);
    }
  }
  .label-tips {
    display: inline-flex;
    flex-direction: column;
    align-items: flex-start;
    padding: 0;
    border: 0;
    border-radius: var(--tone-radius-sm);
    background: transparent;
    color: inherit;
    font: inherit;
    text-align: left;
    cursor: pointer;

    &:focus-visible {
      outline: none;
      box-shadow: var(--tone-shadow-focus);
    }

    .tips {
      display: inline-flex;
      align-items: center;
      span {
        color: var(--tone-ink);
        text-decoration: underline;
        text-underline-offset: 2px;
        font-size: var(--tone-text-xs);
      }
    }
  }
  .label-with-tip {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    cursor: pointer;

    :deep(.nut-icon) {
      color: inherit;
    }

    :deep(.nut-icon-tips) {
      display: inline-flex;
      width: 20px;
      height: 20px;
      flex: 0 0 auto;
      align-items: center;
      justify-content: center;
      font-size: 14px;
      line-height: 20px;
    }
  }

  .local-preview-summary {
    margin: 10px -15px 12px;
    padding: 10px 12px;
    border-radius: var(--tone-radius-md);
    border: 1px solid var(--tone-border);
    background: var(--tone-bg-subtle);
    color: var(--tone-ink-secondary);
    font-size: var(--tone-text-xs);
    font-variant-numeric: tabular-nums;

    &.is-success {
      border-color: var(--tone-border-control);

      .summary-title {
        color: var(--tone-success);
      }
    }

    &.is-danger {
      border-color: var(--tone-danger);

      .summary-title {
        color: var(--tone-danger);
      }
    }

    .summary-title {
      display: flex;
      align-items: center;
      gap: 6px;
      font-weight: 600;
    }

    .summary-detail {
      margin-top: 6px;
      overflow-wrap: anywhere;
    }

    .summary-types {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      margin-top: 8px;
    }
  }

  :deep(.nut-form-item__label) {
    width: auto;
    color: var(--tone-ink-secondary);
  }
  :deep(input.nut-input-text) {
    width: 100%;
    min-height: 36px;
    padding: 6px 10px;
    border: 1px solid var(--tone-border-control-soft, var(--tone-border));
    border-radius: var(--tone-radius-md);
    background: var(--tone-bg-subtle);
    color: var(--tone-ink);
    font-size: var(--tone-text-sm);
    box-sizing: border-box;
    transition: border-color var(--tone-dur-control) var(--tone-ease-out),
      background-color var(--tone-dur-control) var(--tone-ease-out),
      box-shadow var(--tone-dur-control) var(--tone-ease-out);

    &::placeholder {
      color: var(--tone-ink-muted);
    }

    &:focus,
    &:focus-visible {
      outline: none;
      border-color: var(--tone-primary);
      background: var(--tone-bg-surface);
      box-shadow: var(--tone-shadow-focus);
    }

    &:disabled {
      color: var(--tone-ink-disabled);
      border-color: var(--tone-border);
      background: var(--tone-bg-disabled, var(--tone-bg-subtle));
      cursor: not-allowed;
    }
  }
  :deep(.nut-input.nut-input-text) {
    min-height: 36px;
    padding: 6px 10px;
    border: 1px solid var(--tone-border-control-soft, var(--tone-border));
    border-radius: var(--tone-radius-md);
    background: var(--tone-bg-subtle);
    color: var(--tone-ink);
    box-sizing: border-box;
    transition: border-color var(--tone-dur-control) var(--tone-ease-out),
      background-color var(--tone-dur-control) var(--tone-ease-out),
      box-shadow var(--tone-dur-control) var(--tone-ease-out);

    &:focus-within {
      border-color: var(--tone-primary);
      background: var(--tone-bg-surface);
      box-shadow: var(--tone-shadow-focus);
    }

    .nut-input-inner {
      .nut-input-right-icon {
        margin-left: 8px;
      }
    }

    input {
      color: var(--tone-ink);
      &::placeholder {
        color: var(--tone-ink-muted);
      }
    }
  }
  :deep(.nut-textarea.nut-input-text),
  :deep(.nut-textarea.textarea-wrapper) {
    padding: 8px 10px;
    border: 1px solid var(--tone-border-control-soft, var(--tone-border));
    border-radius: var(--tone-radius-md);
    background: var(--tone-bg-subtle);
    color: var(--tone-ink);
    box-sizing: border-box;
    transition: border-color var(--tone-dur-control) var(--tone-ease-out),
      background-color var(--tone-dur-control) var(--tone-ease-out),
      box-shadow var(--tone-dur-control) var(--tone-ease-out);

    &:focus-within {
      border-color: var(--tone-primary);
      background: var(--tone-bg-surface);
      box-shadow: var(--tone-shadow-focus);
    }

    textarea {
      color: var(--tone-ink);
      &::placeholder {
        color: var(--tone-ink-muted);
      }
    }
  }
  @media (max-width: 767px) {
    :deep(input.nut-input-text),
    :deep(.nut-input.nut-input-text input),
    :deep(.nut-textarea textarea) {
      font-size: 16px;
    }
  }
}

.bottom-btn-wrapper {
  position: fixed;
  display: flex;
  justify-content: space-between;
  bottom: 0;
  left: 0;
  width: 100%;
  padding: 8px var(--safe-area-side) calc(v-bind("padding") + 8px)
    var(--safe-area-side);
  z-index: var(--tone-z-dock);
  background: var(--tone-glass-bar-bg);
  backdrop-filter: blur(var(--tone-glass-bar-blur)) saturate(var(--tone-glass-bar-saturate));
  -webkit-backdrop-filter: blur(var(--tone-glass-bar-blur)) saturate(var(--tone-glass-bar-saturate));
  border-top: 1px solid var(--tone-glass-bar-border, var(--tone-border));
  box-shadow: var(--tone-glass-bar-shadow);
  @include centered-fixed-container;

  .btn {
    border-radius: var(--tone-radius-md);
    min-height: 40px;
    padding: 4px 12px;
    font-size: var(--tone-text-caption);
    font-weight: 500;
    display: flex;
    justify-content: center;
    align-items: center;
    svg {
      margin-right: 4px;
    }
  }

  @media (pointer: coarse), (max-width: 767px) {
    .btn {
      min-height: 44px;
    }
  }

  .compare-btn {
    background: transparent;
    width: 36%;
  }

  .submit-btn {
    width: 62%;
  }
}

.ignore-failed-wrapper {
  flex-direction: row;
  justify-content: space-between;
  align-items: center;
  :deep(.nut-form-item__label) {
    width: auto;
  }
  .switch-wrapper {
    display: flex;
    justify-content: flex-end;
    align-items: center;

    :deep(.nut-switch) {
      background: var(--tone-primary);
      border: 1px solid var(--tone-primary);
      box-sizing: border-box;
      transition: background-color var(--tone-dur-control) var(--tone-ease-out),
        border-color var(--tone-dur-control) var(--tone-ease-out);

      .switch-button {
        background: var(--tone-switch-thumb-checked);
        box-shadow: var(--tone-switch-thumb-checked-shadow);
        transition: transform var(--tone-dur-control) var(--tone-ease-out),
          background-color var(--tone-dur-control) var(--tone-ease-out);
      }

      &.switch-close {
        background: var(--tone-switch-track);
        border-color: var(--tone-border-control);

        .switch-button {
          background: var(--tone-ink-secondary);
          box-shadow: var(--tone-shadow-xs);
        }

        .close-line {
          background: var(--tone-bg-surface);
        }
      }

      &:focus-visible {
        outline: none;
        box-shadow: var(--tone-shadow-focus);
      }
    }
  }
}

.failure-mode-input {
  cursor: pointer;

  :deep(.nut-input),
  :deep(.nut-input-value),
  :deep(.nut-input-inner),
  :deep(.nut-input-box),
  :deep(.input-text),
  :deep(.nut-input__text--readonly),
  :deep(.nut-input-right-icon) {
    cursor: pointer;
  }
}

.failure-mode-trigger {
  :deep(.nut-form-item__body),
  :deep(.nut-cell__value) {
    cursor: pointer;
  }
}

.include-subs-trigger {
  cursor: pointer;

  :deep(.nut-form-item__label),
  :deep(.nut-form-item__body),
  :deep(.nut-cell__title),
  :deep(.nut-cell__value),
  :deep(.nut-input),
  :deep(.nut-input-value),
  :deep(.nut-input-inner),
  :deep(.nut-input-right-icon),
  :deep(input) {
    cursor: pointer;
  }

  :deep(.include-subs-trigger-input .nut-input-inner .nut-input-right-icon) {
    margin-left: 14px;
  }
}

.age-key-field {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  gap: 8px;
  align-items: center;
  width: 100%;
}

.include-subs-wrapper {
  display: flex;
  flex-direction: column;
  padding: 0 24px 12px;

  .tag-check {
    flex: 1;
    min-width: 0;
  }

  .radio-wrapper {
    display: flex;
    justify-content: flex-start;
    gap: 4px;

    .tag {
      border: 1px solid var(--tone-border);
      background: transparent;
      font: inherit;
      font-size: var(--tone-text-xs);
      font-weight: 500;
      color: var(--tone-ink-muted);
      padding: 4px 10px;
      border-radius: var(--tone-radius-pill);
      cursor: pointer;
      -webkit-user-select: none;
      user-select: none;
      transition: background-color var(--tone-dur-control) var(--tone-ease-out),
        border-color var(--tone-dur-control) var(--tone-ease-out),
        color var(--tone-dur-control) var(--tone-ease-out);

      &:focus-visible {
        outline: none;
        box-shadow: var(--tone-shadow-focus);
      }
    }
    .current {
      border-color: var(--tone-primary);
      background: var(--tone-primary);
      color: var(--tone-ink-on-primary);
      font-weight: 600;
    }
  }

  :deep(.nut-form-item__label) {
    width: 100%;
    font-size: var(--tone-text-xs);
  }

  .subs-checkbox-wrapper {
    flex-direction: row-reverse;

    &.is-dragging {
      .subs-checkbox,
      .sub-img-wrapper,
      .sub-img-wrapper * {
        -webkit-user-select: none;
        user-select: none;
      }
    }

    &.is-simple-mode {
      .subs-checkbox {
        padding: 10px 0 0 0;

        &:not(:last-child) {
          padding: 10px 0;
        }

        .sub-img-wrapper {
          font-size: var(--tone-text-sm);

          .icon {
            margin-right: 6px;
          }

          .sub-item {
            margin: -3px 0 0 -3px;

            .name {
              margin: 3px 0 0 3px;
            }

            .tag {
              margin: 3px 0 0 3px;
            }
          }

          .sub-item-customer-icon {
            margin-right: 8px;
          }

          .drag-handle {
            font-size: 14px;
            padding: 6px;
          }
        }
      }
    }

    .subs-checkbox {
      justify-content: space-between;
      padding: 16px 0 0 0;

      &:not(:last-child) {
        padding: 16px 0 16px 0;
        border-bottom: 1px solid var(--tone-border);
      }

      .sub-img-wrapper {
        max-width: 100%;
        display: flex;
        align-items: center;
        font-size: var(--tone-text-caption);
        color: var(--tone-ink-secondary);
        position: relative;
        .icon {
          margin-right: 8px;
        }
        span {
          max-width: 56vw;
          display: -webkit-box;
          -webkit-box-orient: vertical;
          -webkit-line-clamp: 1;
          word-wrap: break-word;
          word-break: break-all;
          overflow: hidden;
        }

        .sub-item {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          margin: -4px 0 0 -4px;
          .name {
            margin: 4px 0 0 4px;
          }
          .tag {
            margin: 4px 0 0 4px;
          }
        }

        .sub-item-customer-icon {
          margin-right: 12px;

          :deep(img) {
            object-fit: contain;

            &:not(.nut-icon__img) {
              filter: brightness(var(--img-brightness));
            }
          }
        }
        .drag-handle {
          position: absolute;
          right: 0;
          top: 50%;
          transform: translateY(-50%);
          color: var(--tone-ink-faint);
          font-size: 16px;
          padding: 10px;
        }
      }
    }
  }
}
</style>
