<template>
  <nut-swipe
    ref="swipe"
    class="sub-item-swipe"
    :class="{ 'is-dual-column': props.isDualColumn }"
    :disabled="props.disabled"
    @close="setIsMoveClose()"
    @open="setIsMoveOpen()"
  >
    <div
      class="sub-item-wrapper"
      :class="{ 'is-dual-column': props.isDualColumn }"
      :style="{ padding: itemPadding }"
      tabindex="0"
      @click="handleContentClick"
      @keydown.enter.self="handleContentClick"
    >
      <div
        v-if="
          appearanceSetting.subProgressStyle === 'background' &&
          typeof flow === 'object' &&
          flow.progress
        "
        class="progress"
        :style="{ width: `${flow.progress * 100}%` }"
      ></div>
      <!-- compareSub -->
      <div
        class="sub-img-wrappers"
        :style="{ 'margin-top': imageMarginTop }"
        :role="appearanceSetting.isShowIcon ? 'button' : undefined"
        :tabindex="appearanceSetting.isShowIcon ? 0 : undefined"
        :aria-label="appearanceSetting.isShowIcon ? t('subPage.actions.preview') : undefined"
        @click.stop="compareSub"
        @keydown.enter.self.stop="compareSub"
      >
        <!-- icon visible -->
        <div v-if="appearanceSetting.isShowIcon">
          <template v-if="props[props.type].icon">
            <div v-if="isIconColor">
              <nut-avatar
                :size="avatarSize"
                :url="props[props.type].icon"
                bg-color=""
              />
            </div>
            <div v-else>
              <nut-avatar
                class="sub-item-customer-icon"
                :size="avatarSize"
                :url="props[props.type].icon"
                bg-color=""
              />
            </div>
          </template>
          <div
            v-else
            class="sub-item-type-avatar"
            :style="{ width: `${avatarSize}px`, height: `${avatarSize}px` }"
          >
            <font-awesome-icon :icon="defaultTypeIcon" />
          </div>
        </div>
      </div>
      <div class="sub-item-content">
        <div class="sub-item-title-wrapper">
          <h3
            v-if="!appearanceSetting.isSimpleMode"
            class="sub-item-title"
            :title="displayName"
          >
            <span class="sub-item-name">{{ displayName }}</span>
            <!-- <span v-if="appOpenBtnVisible" class="app-url" @click.stop="openAppUrl" :title="typeof flow === 'object' ? flow.appUrl : ''">
              <font-awesome-icon icon="fa-solid fa-square-arrow-up-right" />
            </span> -->
            <span v-for="i in tag" :key="i" class="tag">
              <nut-tag>{{ i }}</nut-tag>
            </span>
          </h3>
          <h3
            v-else
            class="sub-item-title"
            style="color: var(--primary-text-color); font-size: 16px"
            :title="displayName"
          >
            <span class="sub-item-name">{{ displayName }}</span>
            <!-- <span v-if="appOpenBtnVisible" class="app-url" @click.stop="openAppUrl" :title="typeof flow === 'object' ? flow.appUrl : ''">
              <font-awesome-icon icon="fa-solid fa-square-arrow-up-right" />
            </span> -->
            <span v-for="i in tag" :key="i" class="tag">
              <nut-tag>{{ i }}</nut-tag>
            </span>
          </h3>

          <!-- onClickCopyLink 拷贝 -->
          <div
            class="sub-item-menu"
            :class="{ 'simple-mode': appearanceSetting.isSimpleMode }"
          >
            <!-- 更多 -->
            <button
              v-if="appearanceSetting.isSubItemMenuFold"
              class="compare-sub-link"
              :aria-label="itemMenuVisible ? t('subPage.actions.closeMenu') : t('subPage.actions.openMenu')"
              :title="itemMenuVisible ? t('subPage.actions.closeMenu') : t('subPage.actions.openMenu')"
              @click.stop="switchItemMenuVisible"
            >
              <font-awesome-icon
                :icon="
                  itemMenuVisible
                    ? 'fa-solid fa-angle-right'
                    : 'fa-solid fa-angle-left'
                "
              />
            </button>
            <template
              v-if="itemMenuVisible || !appearanceSetting.isSubItemMenuFold"
            >
              <!-- 官网 -->
              <button
                v-if="appOpenBtnVisible"
                class="compare-sub-link"
                :aria-label="t('subPage.actions.openApp')"
                :title="t('subPage.actions.openApp')"
                @click.stop="openAppUrl"
              >
                <font-awesome-icon icon="fa-solid fa-square-arrow-up-right" />
              </button>
              <!-- 预览 -->
              <button
                v-if="!appearanceSetting.isShowIcon"
                class="compare-sub-link"
                :aria-label="t('subPage.actions.preview')"
                :title="t('subPage.actions.preview')"
                @click.stop="compareSub"
              >
                <font-awesome-icon icon="fa-solid fa-eye" />
              </button>
              <button
                class="copy-sub-link"
                :aria-label="t('subPage.actions.copyLink')"
                :title="t('subPage.actions.copyLink')"
                @click.stop="onClickCopyLink"
              >
                <font-awesome-icon icon="fa-solid fa-clone" />
              </button>
            </template>
            <!-- 刷新 -->
            <button
              v-if="
                props.type === 'sub' &&
                (!appearanceSetting.isSimpleMode ||
                  appearanceSetting.isSimpleReicon)
              "
              class="refresh-sub-flow"
              :aria-label="t('subPage.actions.refresh')"
              :title="t('subPage.actions.refresh')"
              @click.stop="onClickRefresh"
            >
              <font-awesome-icon icon="fa-solid fa-arrow-rotate-right" />
            </button>
            <!-- 编辑 -->
            <button
              v-if="!appearanceSetting.isSimpleMode"
              class="copy-sub-link"
              :aria-label="t('subPage.actions.edit')"
              :title="t('subPage.actions.edit')"
              @click.stop="onClickEdit"
            >
              <font-awesome-icon icon="fa-solid fa-pen-nib" />
            </button>
            <button
              v-else
              class="refresh-sub-flow"
              :aria-label="t('subPage.actions.edit')"
              :title="t('subPage.actions.edit')"
              @click.stop="onClickEdit"
            >
              <font-awesome-icon icon="fa-solid fa-pen-nib" />
            </button>
            <!-- 更多操作：所有设备都用弹出菜单；触屏设备另外保留左滑手势 -->
            <button
              ref="moreAction"
              class="copy-sub-link"
              aria-haspopup="menu"
              :aria-expanded="moreMenuVisible"
              :aria-label="t('subPage.actions.moreActions')"
              :title="t('subPage.actions.moreActions')"
              @click.stop="toggleMoreMenu"
            >
              <font-awesome-icon icon="fa-solid fa-ellipsis-vertical" />
            </button>
          </div>
        </div>
        <template v-if="!appearanceSetting.isSimpleMode">
          <template v-if="isDualNonSimpleMode">
            <p class="sub-item-detail">
              <span :title="nonSimpleLineTitle">
                {{ nonSimplePrimaryLine }}
              </span>
            </p>
            <p class="sub-item-remark dual-non-simple-second-line">
              <span :title="nonSimpleLineTitle">
                {{ nonSimpleSecondLine }}
              </span>
            </p>
          </template>
          <template v-else>
            <p v-if="type === 'sub'" class="sub-item-detail">
              <template v-if="typeof flow === 'string'">
                <span>
                  {{ flow }}
                </span>
              </template>
              <template v-else-if="typeof flow === 'object'">
                <span :title="flow.planName">
                  {{ flow.firstLine }}
                </span>
                <span :title="flow.planName">{{ flow.secondLine }}</span>
              </template>
            </p>
            <p v-else-if="type === 'collection'" class="sub-item-detail">
              {{ collectionDetail }}
            </p>
            <p v-if="remark" class="sub-item-remark">
              <span>{{ remarkText }}</span>
            </p>
          </template>
        </template>

        <template v-else>
          <p v-if="type === 'sub'" class="sub-item-detail-isSimple">
            <template v-if="typeof flow === 'string'">
              <span style="font-weight: normal">
                {{ simpleSubDetailLine }}
              </span>
            </template>
            <template v-else-if="typeof flow === 'object'">
              <span
                v-if="simpleSubDetailLine"
                style="font-weight: normal"
                :title="flow.planName"
              >
                {{ simpleSubDetailLine }}
              </span>
            </template>
          </p>
          <p v-else-if="type === 'collection'" class="sub-item-detail-isSimple">
            {{ simpleCollectionDetailLine }}
          </p>
          <p
            v-if="remark && appearanceSetting.isSimpleShowRemark && !shouldInlineRemarkInSecondLine"
            class="sub-item-remark"
          >
            <span>{{ remarkText }}</span>
          </p>
        </template>
      </div>
    </div>
    <!-- 加入判断 开启拖动不显示 -->
    <template v-if="appearanceSetting.isLeftRight" #left>
      <!-- Copy -->
      <div class="sub-item-swipe-btn-wrapper">
        <nut-button
          shape="square"
          type="primary"
          class="sub-item-swipe-btn"
          :aria-label="t('subPage.actions.cloneConfig')"
          :title="t('subPage.actions.cloneConfig')"
          @click="onClickCopyConfig"
        >
          <font-awesome-icon icon="fa-solid fa-paste" />
        </nut-button>
      </div>
      <div class="sub-item-swipe-btn-wrapper">
        <nut-button
          shape="square"
          type="success"
          class="sub-item-swipe-btn"
          :aria-label="t('subPage.actions.openDownload')"
          :title="t('subPage.actions.openDownload')"
          @click.stop="onClickOpenDownload"
        >
          <font-awesome-icon icon="fa-solid fa-file-export" />
        </nut-button>
      </div>
      <!-- preview -->
      <!-- <div class="sub-item-swipe-btn-wrapper">
        <nut-button shape="square" type="success" class="sub-item-swipe-btn" @click="onClickPreview">
          <font-awesome-icon icon="fa-solid fa-eye" />
        </nut-button>
      </div> -->
      <!-- del -->
      <div class="sub-item-swipe-btn-wrapper">
        <nut-button
          shape="square"
          type="danger"
          class="sub-item-swipe-btn"
          :aria-label="t('subPage.actions.delete')"
          :title="t('subPage.actions.delete')"
          @click="onClickDelete"
        >
          <font-awesome-icon icon="fa-solid fa-trash-can" />
        </nut-button>
      </div>
    </template>

    <template v-else #right>
      <div class="sub-item-swipe-btn-wrapper">
        <nut-button
          shape="square"
          type="primary"
          class="sub-item-swipe-btn"
          :aria-label="t('subPage.actions.cloneConfig')"
          :title="t('subPage.actions.cloneConfig')"
          @click.stop="onClickCopyConfig"
        >
          <font-awesome-icon icon="fa-solid fa-paste" />
        </nut-button>
      </div>
      <div class="sub-item-swipe-btn-wrapper">
        <nut-button
          shape="square"
          type="success"
          class="sub-item-swipe-btn"
          :aria-label="t('subPage.actions.openDownload')"
          :title="t('subPage.actions.openDownload')"
          @click.stop="onClickOpenDownload"
        >
          <font-awesome-icon icon="fa-solid fa-file-export" />
        </nut-button>
      </div>
      <div class="sub-item-swipe-btn-wrapper">
        <nut-button
          shape="square"
          type="danger"
          class="sub-item-swipe-btn"
          :aria-label="t('subPage.actions.delete')"
          :title="t('subPage.actions.delete')"
          @click.stop="onClickDelete"
        >
          <font-awesome-icon icon="fa-solid fa-trash-can" />
        </nut-button>
      </div>
    </template>
  </nut-swipe>

  <!-- 弹出菜单挂到 body：卡片自身 overflow:hidden，不能在卡片内渲染 -->
  <Teleport to="body">
    <div
      v-if="moreMenuVisible"
      ref="moreMenu"
      class="sub-item-more-menu"
      role="menu"
      :style="moreMenuStyle"
      @click.stop
    >
      <button
        v-for="action in moreMenuActions"
        :key="action.key"
        class="more-menu-item"
        :class="{ 'is-danger': action.danger }"
        role="menuitem"
        @click="action.handler"
      >
        <font-awesome-icon :icon="action.icon" />
        <span>{{ action.label }}</span>
      </button>
    </div>
  </Teleport>

  <CompareTable
    v-if="compareTableIsVisible"
    :name="name"
    :compare-data="compareData"
    :show-refresh="true"
    @closeCompare="closeCompare"
    @refresh="refreshCompare"
  />
  <nut-dialog
    v-model:visible="previewPanelVisible"
    pop-class="auto-dialog"
    :title="t('subPage.previewTitle')"
    close-on-popstate
    close-on-click-overlay
    :lock-scroll="false"
    no-ok-btn
    no-cancel-btn
    @opened="swipe?.close()"
  >
    <PreviewPanel
      v-if="previewPanelVisible"
      :name="name"
      :display-name="displayName"
      :type="props.type"
      :general="t('subPage.panel.general')"
      :notify="t('subPage.copyNotify.succeed')"
      :desc="t('subPage.panel.tips.desc')"
    />
  </nut-dialog>
</template>

<script lang="ts" setup>
import { Dialog, Toast } from "@nutui/nutui";
import { useClipboard } from "@vueuse/core";
import axios from "axios";
import dayjs from "dayjs";
import { storeToRefs } from "pinia";
import { computed, nextTick, onBeforeUnmount, ref, toRaw } from "vue";
import useV3Clipboard from "vue-clipboard3";
import { useI18n } from "vue-i18n";
import { useRoute, useRouter } from "vue-router";

import { useCloudflareApi } from "@/api/app";
import PreviewPanel from "@/components/PreviewPanel.vue";
import { usePopupRoute } from "@/hooks/usePopupRoute";
import { useAppNotifyStore } from "@/store/appNotify";
import { useGlobalStore } from "@/store/global";
import { useSettingsStore } from "@/store/settings";
import { useSubsStore } from "@/store/subs";
import { getDownloadLink } from "@/utils/downloadLink";
import { getString } from "@/utils/flowTransfer";
import CompareTable from "@/views/CompareTable.vue";

const props = defineProps<{
  type: "sub" | "collection";
  sub?: Sub;
  collection?: Collection;
  disabled?: boolean;
  isDualColumn?: boolean;
}>();
const { copy, isSupported } = useClipboard();
const { toClipboard: copyFallback } = useV3Clipboard();

const { t } = useI18n();

let scrollTop = 0;

const compareTableIsVisible = ref(false);
usePopupRoute(compareTableIsVisible);
const previewPanelVisible = ref(false);

const moreAction = ref();
const swipe = ref();
const swipeIsOpen = ref(false);
const compareData = ref();
const router = useRouter();
const route = useRoute();
const globalStore = useGlobalStore();
const subsStore = useSubsStore();
const cloudflareApi = useCloudflareApi();
const settingsStore = useSettingsStore();
const { appearanceSetting } = storeToRefs(settingsStore);

const {
  isFlowFetching,
  // isSimpleMode,
  // isLeftRight,
  // isIconColor,
  // isSimpleReicon,
  // isDefaultIcon,
  // subProgressStyle,
} = storeToRefs(globalStore);
const { showNotify } = useAppNotifyStore();

const displayName =
  props[props.type].displayName || props[props.type]["display-name"] || props[props.type].name;

const name = props[props.type].name;
const tag = props[props.type].tag;
const remark = props[props.type].remark;
const remarkText = computed(() => {
  if (remark) {
    return remark;
  } else {
    return "";
  }
});
const shouldInlineRemarkInSecondLine = computed(() => {
  return Boolean(
    props.isDualColumn
    && appearanceSetting.value.isSimpleMode
    && remarkText.value
    && appearanceSetting.value.isSimpleShowRemark
  );
});
const isDualNonSimpleMode = computed(() => {
  return Boolean(
    props.isDualColumn
    && !appearanceSetting.value.isSimpleMode,
  );
});
const { flows } = storeToRefs(subsStore);

const defaultTypeIcon = computed(() => {
  if (props.type === "collection") return "fa-solid fa-layer-group";
  if (props.sub?.source === "local") return "fa-solid fa-code";
  return "fa-solid fa-link";
});
const avatarSize = computed(() => {
  if (appearanceSetting.value.isSimpleMode) return "36";
  return props.isDualColumn ? "40" : "48";
});
const itemPadding = computed(() => {
  if (appearanceSetting.value.isSimpleMode) return "9px";
  return props.isDualColumn ? "12px" : "16px";
});
const imageMarginTop = computed(() => {
  if (appearanceSetting.value.isSimpleMode) return "5px";
  return props.isDualColumn ? "2px" : "0";
});

const isIconColor = computed(() => {
  return props[props.type].isIconColor !== false;
});

const collectionDetail = computed(() => {
  const nameList = props?.collection.subscriptions || [];
  if (nameList.length === 0) {
    return t("subPage.collectionItem.noSub");
  }
  const displayNameList = nameList.map((name) => {
    const sub = subsStore.getOneSub(name);
    return sub?.displayName || sub?.["display-name"] || sub?.name || `${name}(🚫)`;
  });
  return `${t("subPage.collectionItem.contain")}: ${displayNameList.join(", ")}`;
});
const appendRemarkToSimpleDetailLine = (value: string) => {
  if (!shouldInlineRemarkInSecondLine.value) {
    return value;
  }

  return [value, remarkText.value].filter(Boolean).join(" · ");
};
const simpleCollectionDetailLine = computed(() => {
  return appendRemarkToSimpleDetailLine(collectionDetail.value);
});

const flow = computed(() => {
  if (props.type === "sub") {
    const urlList = Object.keys(flows.value);
    if (props.sub.source === "local" && !props.sub.subUserinfo) return t("subPage.subItem.local");
    if (isFlowFetching.value && !urlList.includes(props.sub.url))
      return t("subPage.subItem.loading");

    const target = toRaw(
      flows.value[props.sub.url] || flows.value[props.sub.name],
    );
    if (!target) {
      return {
        firstLine: t("subPage.subItem.noRecord"),
        secondLine: ``,
      };
    }
    if (!target?.status) {
      return {
        firstLine: t("subPage.subItem.flowError"),
        secondLine: ``,
      };
    }

    if (target.status === "noFlow") {
      return {
        firstLine: t("subPage.subItem.noFlow"),
        secondLine: ``,
      };
    } else if (target.status === "success" && target.data?.usage) {
      let {
        planName,
        appUrl,
        remainingDays,
        expires,
        total,
        usage: { upload, download },
      } = target.data;
      if (target.hideExpire) expires = undefined;
      let progress = 0;
      try {
        progress = 1 - (upload + download) / total;
        progress = Number.parseFloat(progress.toFixed(2));
      } catch (e) {}
      if (!(progress > 0)) {
        progress = 0;
      }
      let secondLine: string;
      if (appearanceSetting.value.isSimpleMode) {
        secondLine = remainingDays
          ? `${remainingDays}${t("subPage.subItem.remainingDaysUnit")}`
          : "";
        const expiresInfo = !expires
          ? ""
          : `${dayjs.unix(expires).format("YYYY-MM-DD HH:mm")}`;
        if (expiresInfo) {
          secondLine = secondLine
            ? `${secondLine} | ${expiresInfo}`
            : expiresInfo;
        }
        return {
          planName,
          appUrl,
          firstLine: `${getString(
            target.showRemaining
              ? total - upload - download
              : upload + download,
            total,
            "B",
          )}`,
          secondLine,
          progress,
        };
      } else {
        secondLine = remainingDays
          ? `${t("subPage.subItem.remainingDays")}: ${remainingDays}${t(
              "subPage.subItem.remainingDaysUnit",
            )}`
          : "";
        let expiresInfo = !expires
          ? t("subPage.subItem.noExpiresInfo")
          : `${t("subPage.subItem.expires")}: ${dayjs
              .unix(expires)
              .format("YYYY-MM-DD HH:mm")}`;
        if (target.hideExpire) {
          expiresInfo = "";
        }
        if (expiresInfo) {
          secondLine = secondLine
            ? `${secondLine} | ${expiresInfo}`
            : expiresInfo;
        }
        return {
          planName,
          appUrl,
          firstLine: `${t(
            target.showRemaining
              ? "subPage.subItem.showRemainingFlow"
              : "subPage.subItem.flow",
          )}: ${getString(
            target.showRemaining
              ? total - upload - download
              : upload + download,
            total,
            "B",
          )}`,
          secondLine,
          progress,
        };
      }
    } else if (target?.status === "failed") {
      if (target.error.code === "NO_FLOW_INFO") {
        return {
          firstLine: t("subPage.subItem.noFlowInfo"),
          secondLine: ``,
        };
      } else {
        return {
          firstLine: `⚠️ ${target.error?.type}`,
          secondLine: `${target.error?.message}`,
        };
      }
    }
    return {
      firstLine: t("subPage.subItem.noFlowInfo"),
      secondLine: ``,
    };
  }
});
const simpleSubDetailLine = computed(() => {
  if (props.type !== "sub") {
    return "";
  }

  if (typeof flow.value === "string") {
    return appendRemarkToSimpleDetailLine(flow.value);
  }

  const baseLine = flow.value.secondLine
    ? `${flow.value.firstLine} · ${flow.value.secondLine}`
    : flow.value.firstLine;

  return appendRemarkToSimpleDetailLine(baseLine);
});
const nonSimpleLineTitle = computed(() => {
  return props.type === "sub" && typeof flow.value === "object"
    ? flow.value.planName
    : undefined;
});
const nonSimplePrimaryLine = computed(() => {
  if (props.type === "collection") {
    return collectionDetail.value;
  }

  if (typeof flow.value === "string") {
    return flow.value;
  }

  return flow.value.firstLine;
});
const nonSimpleSecondLine = computed(() => {
  if (props.type === "collection") {
    return remarkText.value;
  }

  if (typeof flow.value === "string") {
    return remarkText.value;
  }

  return [flow.value.secondLine, remarkText.value].filter(Boolean).join(" · ");
});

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

const appOpenBtnVisible = computed(() => {
  return (
    props.type === "sub" && typeof flow.value === "object" && flow.value?.appUrl
  );
});

const itemMenuVisible = ref(false);

const switchItemMenuVisible = () => {
  itemMenuVisible.value = !itemMenuVisible.value;
};

const openAppUrl = () => {
  if (typeof flow.value === "object" && flow.value?.appUrl) {
    window.open(flow.value.appUrl);
  }
};

const fetchCompareData = async (data?: any) => {
  Toast.loading(t("comparePage.loading"), {
    id: "compare",
    cover: true,
    duration: 1500,
  });
  try {
    const res = await cloudflareApi.previewItem(
      props.type,
      data ?? props.sub ?? props.collection,
    );
    if (res?.data?.status === "success") {
      compareData.value = res.data.data;
    } else {
      compareData.value = null;
    }
  } catch (e) {
    console.error(e);
    compareData.value = null;
  }
  await refreshSubFlowsIfNeeded()
  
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

const compareSub = async () => {
  await fetchCompareData();
  openComparePanel();
};

const refreshCompare = async () => {
  try {
    // 重新获取最新订阅/组合订阅信息
    const type = props.type === 'collection' ? 'collection' : 'sub';
    const infoRes = await cloudflareApi.getOne(type, name);
    const latestData = (infoRes?.data?.status === 'success' ? infoRes.data.data : null) ?? (props.sub ?? props.collection);
    await fetchCompareData(latestData);
    // 同步更新 store，使进入编辑器时数据一致
    subsStore.setOneData(props.type === 'collection' ? 'collections' : 'subs', name, latestData);
  } catch (e) {
    console.error(e);
    compareData.value = null;
    Toast.hide("compare");
  }
};
// 更多操作弹出菜单：nut-swipe 只响应 touch 事件，鼠标与触屏笔记本无法左滑，
// 因此所有设备都提供菜单入口，触屏设备仍可左滑
const moreMenuVisible = ref(false);
const moreMenu = ref<HTMLElement>();
const moreMenuStyle = ref<Record<string, string>>({});
const MORE_MENU_GAP = 6;
const MORE_MENU_EDGE = 8;

const placeMoreMenu = async () => {
  await nextTick();
  const trigger = moreAction.value as HTMLElement | undefined;
  const menu = moreMenu.value;
  if (!trigger || !menu) return;

  const triggerRect = trigger.getBoundingClientRect();
  const { width, height } = menu.getBoundingClientRect();
  // 右对齐触发按钮；空间不足时向上展开，并保证不超出视口
  const left = Math.min(
    Math.max(triggerRect.right - width, MORE_MENU_EDGE),
    window.innerWidth - width - MORE_MENU_EDGE,
  );
  const fitsBelow = triggerRect.bottom + MORE_MENU_GAP + height <= window.innerHeight - MORE_MENU_EDGE;
  const top = fitsBelow
    ? triggerRect.bottom + MORE_MENU_GAP
    : Math.max(triggerRect.top - MORE_MENU_GAP - height, MORE_MENU_EDGE);
  moreMenuStyle.value = { left: `${left}px`, top: `${top}px` };
};

const closeMoreMenu = () => {
  if (!moreMenuVisible.value) return;
  moreMenuVisible.value = false;
  document.removeEventListener("click", closeMoreMenu);
  document.removeEventListener("keydown", onMoreMenuKeydown);
  window.removeEventListener("resize", closeMoreMenu);
  window.removeEventListener("scroll", closeMoreMenu, true);
};

const onMoreMenuKeydown = (event: KeyboardEvent) => {
  if (event.key === "Escape") closeMoreMenu();
};

const toggleMoreMenu = async () => {
  if (moreMenuVisible.value) {
    closeMoreMenu();
    return;
  }
  moreMenuVisible.value = true;
  await placeMoreMenu();
  // 等当前这次点击冒泡结束后再监听，避免立刻被关闭
  setTimeout(() => {
    if (!moreMenuVisible.value) return;
    document.addEventListener("click", closeMoreMenu);
    document.addEventListener("keydown", onMoreMenuKeydown);
    window.addEventListener("resize", closeMoreMenu);
    window.addEventListener("scroll", closeMoreMenu, true);
  }, 0);
};

onBeforeUnmount(closeMoreMenu);


const onDeleteConfirm = async () => {
  await subsStore.deleteItem(props.type, name, "permanent");
  // Notify.danger(t('subPage.deleteItem.succeedNotify'), { duration: 1500 });
};

const ismove = ref(false);

const setIsMoveOpen = () => {
  ismove.value = true;

  setTimeout(() => {
    swipeIsOpen.value = true;
  }, 100);

  setTimeoutTF();
};

const setIsMoveClose = () => {
  ismove.value = true;
  swipeIsOpen.value = false;
  setTimeoutTF();
};

// 增加延迟防止打开时 触发不了
const setTimeoutTF = () => {
  setTimeout(() => {
    ismove.value = false;
  }, 200);
};



const handleContentClick = (event) => {
  event.stopPropagation();

  if (swipeIsOpen.value) {
    swipe.value.close();
    swipeIsOpen.value = false;
    return;
  }

  if (!ismove.value) {
    openPreviewPanel();
  }
};

const openPreviewPanel = () => {
  if (ismove.value) return;
  previewPanelVisible.value = true;
};
const closeExpandedMenu = () => {
  swipe.value.close();
  swipeIsOpen.value = false;
  itemMenuVisible.value = false;
  closeMoreMenu();
};

const onClickCopyConfig = async () => {
  let data: Sub | Collection;
  switch (props.type) {
    case "sub":
      data = JSON.parse(JSON.stringify(toRaw(props.sub)));
      break;
    case "collection":
      data = JSON.parse(JSON.stringify(toRaw(props.collection)));
      break;
  }
  data.name += `-copy-${crypto.randomUUID().slice(0, 8)}`;

  Toast.loading(t("subPage.copyConfigNotify.loading"), { id: "copyConfig" });
  await cloudflareApi.createItem(`${props.type}s`, data);
  await subsStore.fetchSubsData();
  Toast.hide("copyConfig");
  showNotify({ title: t("subPage.copyConfigNotify.succeed") });
  closeExpandedMenu();
};
// const onClickExport = async () => {
//   swipeController()
//   let data: Sub | Collection;
//   switch (props.type) {
//     case "sub":
//       data = JSON.parse(JSON.stringify(toRaw(props.sub)));
//       break;
//     case "collection":
//       data = JSON.parse(JSON.stringify(toRaw(props.collection)));
//       break;
//   }
//   data.name += `-exportedAt${new Date().toLocaleDateString()} ${new Date().toLocaleTimeString()}`;

//   Toast.loading(t("subPage.copyConfigNotify.loading"), { id: "exportConfig" });
//   // await cloudflareApi.createItem(props.type + "s", data);
//   // await subsStore.fetchSubsData();
//   Toast.hide("exportConfig");
//   showNotify({ title: t("subPage.copyConfigNotify.succeed") });
//   swipe.value.close();
// };

const onClickEdit = () => {
  router.push(`/edit/${props.type}s/${encodeURIComponent(name)}`);
};

const moreMenuActions = computed(() => [
  {
    key: "clone",
    icon: "fa-solid fa-paste",
    label: t("subPage.actions.cloneConfig"),
    handler: onClickCopyConfig,
  },
  {
    key: "download",
    icon: "fa-solid fa-file-export",
    label: t("subPage.actions.openDownload"),
    handler: onClickOpenDownload,
  },
  {
    key: "delete",
    icon: "fa-solid fa-trash-can",
    label: t("subPage.actions.delete"),
    danger: true,
    handler: () => {
      closeMoreMenu();
      onClickDelete();
    },
  },
]);

const onClickDelete = () => {
  Dialog({
    title: t("subPage.deleteItem.title"),
    content: t("subPage.deleteItem.desc", { displayName }),
    cancelText: t("subPage.deleteItem.btn.cancel"),
    okText: t("subPage.deleteItem.btn.confirm"),
    closeOnPopstate: true,
    lockScroll: false,
    onOk: () => onDeleteConfirm(),
  });
};

// 获取带下载 token 的链接；失败时提示错误，不回退到不带 token 的链接
const resolveDownloadLink = async () => {
  try {
    return await getDownloadLink(props.type, name);
  } catch (e) {
    // HTTP 错误已由请求拦截器提示，这里只补充后端未返回链接的情况
    if (!axios.isAxiosError(e)) {
      showNotify({ type: "danger", title: t("subPage.copyNotify.linkFailed") });
    }
    return undefined;
  }
};

const onClickCopyLink = async () => {
  const url = await resolveDownloadLink();
  if (!url) return;

  if (isSupported) {
    await copy(url);
  } else {
    await copyFallback(url);
  }
  showNotify({ title: t("subPage.copyNotify.succeed") });
};

const onClickOpenDownload = async () => {
  const url = await resolveDownloadLink();
  if (!url) return;

  window.open(url, "_blank");
  closeExpandedMenu();
};

const onClickRefresh = async () => {
  Toast.loading(t("globalNotify.refresh.loading"), {
    cover: true,
    id: "refresh",
  });
  try {
    await cloudflareApi.downloadSource(name, { noCache: true });
  } catch (e) {
    console.error(e);
  }
  await refreshSubFlowsIfNeeded(true)
  Toast.hide("refresh");
  showNotify({ title: t("globalNotify.refresh.succeed") });
};

const refreshSubFlowsIfNeeded = async (force = false) => {
  if (!props.sub) return
  try {
    await subsStore.fetchFlows([props.sub], { force })
  } catch (e) {
    console.error(e)
  }
}
</script>

<style lang="scss" scoped>
.sub-item-swipe {
  position: relative;
  display: block;
  min-width: 0;
}

.sub-item-customer-icon {
  :deep(img) {
    & {
      opacity: 0.85;
      filter: brightness(var(--img-brightness));
    }
  }
}

.sub-item-wrapper {
  line-height: 1.45;
  margin-left: auto;
  margin-right: auto;
  border-radius: var(--tone-radius-lg);
  border: 1px solid var(--tone-border);
  display: flex;
  min-width: 0;
  background: var(--tone-bg-surface);
  cursor: pointer;
  position: relative;
  overflow: hidden;
  transition: background-color var(--tone-dur-control) var(--tone-ease-out),
    border-color var(--tone-dur-control) var(--tone-ease-out);

  &:hover {
    background: var(--tone-bg-subtle);
    border-color: var(--tone-border-control);
  }

  :deep(.nut-avatar) {
    flex-shrink: 0;
    width: 52px;
    height: 52px;
    margin-right: 14px;
    border-radius: var(--tone-radius-md);

    img {
      object-fit: contain;
      border-radius: var(--tone-radius-sm);
    }
  }

  .sub-item-type-avatar {
    flex-shrink: 0;
    margin-right: 14px;
    border-radius: var(--tone-radius-md);
    border: 1px solid var(--tone-border);
    background: var(--tone-bg-subtle);
    color: var(--tone-ink-secondary);
    display: inline-flex;
    align-items: center;
    justify-content: center;

    svg {
      width: 18px;
      height: 18px;
    }
  }

  > .sub-item-content {
    z-index: 1;
    flex: 1;
    min-width: 0;
    line-height: 1.55;
    display: flex;
    flex-direction: column;

    .sub-item-title-wrapper {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 4px;

      .sub-item-title {
        flex: 1 1 auto;
        min-width: 0;
        display: flex;
        align-items: center;
        gap: 4px;
        white-space: nowrap;
        overflow: hidden;
        font-size: var(--tone-text-base);
        font-weight: 600;
        color: var(--tone-ink);
        vertical-align: middle;
      }
      .sub-item-name {
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .app-url {
        font-size: var(--tone-text-caption) !important;
        margin: 0 2px;
      }
      .tag {
        display: inline-flex;
        flex: 0 0 auto;
        margin: 0 1px;

        :deep(.nut-tag) {
          padding: 2px 6px;
          border-radius: var(--tone-radius-sm);
          background: var(--tone-bg-subtle);
          color: var(--tone-ink-secondary);
          font-size: var(--tone-text-xs);
          font-weight: 500;
        }
      }
      .sub-item-menu {
        position: relative;
        top: 0;
        padding: 4px 0;
        border-radius: var(--tone-radius-md);
        display: flex;
        align-items: center;
        flex-shrink: 0;
        &.simple-mode {
          position: relative;
          top: 8px;
        }
      }
      .compare-sub-link,
      .public-link-action,
      .copy-sub-link,
      .refresh-sub-flow {
        background-color: transparent;
        border: none;
        border-radius: var(--tone-radius-sm);
        padding: 4px 7px;
        cursor: pointer;
        display: inline-flex;
        justify-content: center;
        align-items: center;
        color: var(--tone-ink-muted);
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
          color: currentColor;
        }
      }

      button {
        white-space: nowrap;
      }

      div {
        display: flex;
        align-items: center;
      }
    }

    .sub-item-detail {
      display: -webkit-box;
      -webkit-box-orient: vertical;
      -webkit-line-clamp: 3;
      line-clamp: 3;
      word-wrap: break-word;
      word-break: break-all;
      overflow: hidden;
      margin-top: 4px;
      font-size: var(--tone-text-xs);
      font-variant-numeric: tabular-nums;
      color: var(--tone-ink-muted);

      span {
        display: block;
        line-height: 1.7;
      }
    }
    .sub-item-remark {
      display: -webkit-box;
      -webkit-box-orient: vertical;
      -webkit-line-clamp: 2;
      line-clamp: 2;
      word-wrap: break-word;
      word-break: break-all;
      overflow: hidden;
      margin-top: 4px;
      font-size: var(--tone-text-xs);
      color: var(--tone-ink-muted);

      span {
        display: block;
        line-height: 1.5;
      }
    }

    .sub-item-detail-isSimple {
      display: -webkit-box;
      -webkit-box-orient: vertical;
      -webkit-line-clamp: 1;
      line-clamp: 1;
      word-wrap: break-word;
      word-break: break-all;
      overflow: hidden;
      font-size: var(--tone-text-xs);
      font-variant-numeric: tabular-nums;
      margin-top: 2px;
      max-width: 80%;
      color: var(--tone-ink-muted);
      span {
        display: block;
        line-height: 1.5;
      }
    }
  }
  .progress {
    opacity: 0.08;
    z-index: 0;
    border-radius: var(--tone-radius-lg);
    position: absolute;
    top: 0;
    left: 0;
    width: 0%;
    height: 100%;
    background: var(--tone-primary);
  }
}

.sub-item-swipe.is-dual-column {
  .sub-item-wrapper {
    :deep(.nut-avatar),
    .sub-item-type-avatar {
      margin-right: 12px;
    }

    > .sub-item-content {
      .sub-item-title-wrapper {
        align-items: flex-start;
        gap: 6px;
      }

      .sub-item-title {
        font-size: var(--tone-text-base);
      }

      .sub-item-detail {
        -webkit-line-clamp: 1;
        line-clamp: 1;
      }

      .sub-item-remark {
        -webkit-line-clamp: 1;
        line-clamp: 1;
      }

      .dual-non-simple-second-line {
        min-height: 18px;
      }

      .sub-item-detail-isSimple {
        max-width: 100%;
      }
    }
  }
}

.sub-item-swipe {
  -webkit-user-select: none;
  user-select: none;
  :deep(.nut-swipe__left) {
    .sub-item-swipe-btn-wrapper {
      padding-left: 24px;
    }
  }

  :deep(.nut-swipe__right),
  :deep(.nut-swipe__left) {
    display: flex;
    justify-content: space-around;
    align-items: center;
    z-index: 10;

    .sub-item-swipe-btn-wrapper {
      padding-left: 14px;

      &:last-child {
        padding-right: 14px;
      }

      .sub-item-swipe-btn {
        border-radius: var(--tone-radius-pill);
        height: 44px;
        width: 44px;
        // 全局 .nut-button 带 margin-right，会让滑出面板变宽而被卡片裁掉
        margin-right: 0;
      }
    }
  }
}

.sub-item-more-menu {
  position: fixed;
  z-index: var(--tone-z-popover);
  min-width: 180px;
  padding: 6px;
  display: flex;
  flex-direction: column;
  border: 1px solid var(--tone-border);
  border-radius: var(--tone-radius-lg);
  background: var(--tone-bg-surface);
  box-shadow: var(--tone-shadow-popover);

  .more-menu-item {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 9px 12px;
    border: 0;
    border-radius: var(--tone-radius-md);
    background: transparent;
    color: var(--tone-ink);
    font-size: var(--tone-text-caption);
    font-weight: 500;
    text-align: left;
    white-space: nowrap;
    cursor: pointer;
    transition: background-color var(--tone-dur-control) var(--tone-ease-out);

    svg {
      width: 15px;
      height: 15px;
      color: var(--tone-ink-muted);
    }

    &:hover {
      background: var(--tone-bg-subtle);
    }

    &:focus-visible {
      outline: none;
      background: var(--tone-bg-subtle);
      box-shadow: var(--tone-shadow-focus);
    }

    &.is-danger,
    &.is-danger svg {
      color: var(--tone-danger);
    }
  }
}

.desc-about {
  display: block;
  padding: 64px 24px 200px;
  color: var(--tone-ink-muted);
  font-size: var(--tone-text-xs);
  line-height: var(--tone-leading-normal);
  margin-top: 8px;
  margin-bottom: 20px;
  text-align: left;
}

.desc-about span {
  display: inline-block;
  padding: 6px 0 0 0;
}

.desc-title a,
.desc-about a {
  color: var(--tone-ink);
  text-decoration: underline;
  text-underline-offset: 2px;
}

.subs-list-wrapper {
  margin-bottom: 36px;
  position: relative;
}

.sub-img-wrappers {
  display: flex;
  align-items: center;
}
</style>
