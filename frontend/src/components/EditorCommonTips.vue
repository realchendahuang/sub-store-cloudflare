<template>
  <button
    type="button"
    class="editor-common-tips-button tone-touch-target"
    :aria-label="t('editorPage.commonTips.open')"
    :title="t('editorPage.commonTips.open')"
    @click.stop="openTips"
  >
    <font-awesome-icon icon="fa-solid fa-circle-question" />
  </button>
</template>

<script setup lang="ts">
import { Dialog } from "@nutui/nutui";
import { useI18n } from "vue-i18n";

const { t } = useI18n();

const openTips = () => {
  Dialog({
    title: t("editorPage.commonTips.title"),
    content: t("editorPage.commonTips.content"),
    popClass: "auto-dialog",
    textAlign: "left",
    okText: "OK",
    noCancelBtn: true,
    closeOnPopstate: true,
    lockScroll: false,
  });
};
</script>

<style lang="scss" scoped>
.editor-common-tips-button {
  flex: 0 0 28px;
  width: 28px;
  height: 28px;
  margin: 0 0 0 auto;
  padding: 0;
  border: 0;
  border-radius: var(--tone-radius-pill);
  background: transparent;
  color: var(--tone-ink-muted);
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: color var(--tone-dur-control) var(--tone-ease-out),
    background-color var(--tone-dur-control) var(--tone-ease-out);

  &:hover {
    color: var(--tone-ink);
    background: var(--tone-bg-subtle);
  }

  &:focus-visible {
    color: var(--tone-ink);
    outline: none;
    box-shadow: var(--tone-shadow-focus);
  }

  svg {
    width: 14px;
    height: 14px;
  }
}
</style>
