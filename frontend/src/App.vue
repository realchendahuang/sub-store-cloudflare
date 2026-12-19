<template>
  <NavBar />
  <SideBar v-if="shouldShowSideBar" />
  <main class="page-body">
    <router-view />
  </main>
</template>

<script setup lang="ts">
import SideBar from "@/components/SideBar.vue";
import NavBar from "@/components/NavBar.vue";
import { useWideScreenNarrowMode } from "@/hooks/useWideScreenNarrowMode";
import { useThemes } from "@/hooks/useThemes";
import { useGlobalStore } from "@/store/global";
import { useSubsStore } from "@/store/subs";
import { getFlowsUrlList } from "@/utils/getFlowsUrlList";
import { initStores } from "@/utils/initApp";
import { storeToRefs } from "pinia";
import { watchEffect, onMounted } from "vue";
import { useI18n } from "vue-i18n";
import { useRoute } from "vue-router";

const subsStore = useSubsStore();
const globalStore = useGlobalStore();
const { shouldShowSideBar } = useWideScreenNarrowMode();
const { locale } = useI18n();
const route = useRoute();

const { subs, flows } = storeToRefs(subsStore);

useThemes();

onMounted(() => {
  // 初次加载属于自动刷新，不弹出“刷新完成”提示（只有用户手动刷新才提示）
  initStores(false, true);
});

watchEffect(() => {
  document.documentElement.classList.add("tone-app");
  document.documentElement.lang = locale.value === "en" ? "en" : "zh-CN";
});

// 编辑页在宽屏下使用更窄的内容宽度（#app 上的 CSS 变量，见 global.scss）
watchEffect(() => {
  document
    .getElementById("app")
    ?.classList.toggle("is-editor-route", route.meta?.limitContentWidth === true);
});

watchEffect(() => {
  const flowKeys = getFlowsUrlList(subs.value).map(([url]) => url);
  globalStore.setFlowFetching(
    flowKeys.some(url => !(url in flows.value)),
  );
});
</script>

<style lang="scss">
#app {
  font-family: var(--tone-font-sans);
  display: flex;
  align-items: center;
  flex-direction: column;
  position: absolute;
  min-height: 100%;
  width: 100%;
  background: var(--tone-bg);
  color: var(--tone-ink);
  overflow-x: hidden;
  overflow-y: auto;

  .page-body {
    flex: 1;
    display: flex;
    flex-direction: column;
    overflow-x: hidden;
    overflow-y: auto;
    width: 100%;
    min-width: 0;
    @include responsive-container-width;
  }
}
</style>
