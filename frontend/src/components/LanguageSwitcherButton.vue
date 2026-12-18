<template>
  <button
    type="button"
    :class="[
      'language-switch-button',
      `language-switch-button--${props.variant}`,
    ]"
    :aria-label="t('navBar.langSwitcher.cellTitle')"
    :title="t('navBar.langSwitcher.cellTitle')"
    @click.stop="showLangSwitchPopup = true"
  >
    <font-awesome-icon
      class="language-switch-button__icon"
      icon="fa-solid fa-language"
    />
  </button>

  <nut-popup
    v-model:visible="showLangSwitchPopup"
    pop-class="language-switch-popup"
    position="top"
    :z-index="props.zIndex"
    :style="{ paddingTop: 'env(safe-area-inset-top)' }"
  >
    <nut-cell-group>
      <div class="language-switch-popup__title">
        {{ t("navBar.langSwitcher.cellTitle") }}
      </div>
      <nut-cell
        v-for="lang in langList"
        :key="lang.key"
        :title="t(lang.labelKey)"
        :class="{ selected: lang.key === currentLocale }"
        @click="changeLang(lang.key)"
      >
        <template #icon>
          <font-awesome-icon
            v-if="lang.key === currentLocale"
            class="fa-lg"
            icon="fa-solid fa-check"
          />
        </template>
      </nut-cell>
    </nut-cell-group>
  </nut-popup>
</template>

<script lang="ts" setup>
import { computed, ref } from "vue";
import { useI18n } from "vue-i18n";

import {
  SUPPORTED_LOCALES,
  normalizeLocale,
  type SupportedLocale,
} from "@/locales/languages";

const props = withDefaults(
  defineProps<{
    variant?: "compact" | "icon";
    zIndex?: number | string;
  }>(),
  {
    variant: "compact",
    zIndex: 60,
  },
);

const { t, locale } = useI18n();
const showLangSwitchPopup = ref(false);
const langList = SUPPORTED_LOCALES;

const currentLocale = computed(() => {
  return normalizeLocale(String(locale.value || ""));
});

const changeLang = (type: SupportedLocale) => {
  locale.value = type;
  localStorage.setItem("locale", type);
  showLangSwitchPopup.value = false;
};
</script>

<style lang="scss">
.language-switch-button {
  height: 32px;
  box-sizing: border-box;
  border: 1px solid var(--tone-border-control);
  border-radius: var(--tone-radius-sm);
  margin: 0;
  background: var(--tone-bg-surface);
  color: var(--tone-ink-secondary);
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  font-size: var(--tone-text-xs);
  line-height: 1;
  white-space: nowrap;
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

  &--compact {
    width: 32px;
    padding: 0;
  }

  &--icon {
    width: 32px;
    padding: 0;
    border: 0;
    background: transparent;
    color: var(--tone-ink-secondary);
  }

  &__icon {
    width: 14px;
    height: 14px;
    font-size: 14px;
    color: currentColor;
  }
}

.language-switch-popup > .nut-cell-group {
  width: 100%;
  background-color: var(--tone-bg-surface);

  > .nut-cell-group__title {
    color: var(--tone-ink-muted);
  }

  > .nut-cell-group__warp {
    background-color: var(--tone-bg-surface);
    box-shadow: none;

    > .nut-cell {
      background-color: var(--tone-bg-surface);

      &::after {
        border-color: var(--tone-border);
      }
    }

    > .nut-cell:not(.selected) {
      color: var(--tone-ink);
    }
  }

  .selected.nut-cell {
    color: var(--tone-ink);
    font-weight: 600;
    display: flex;
    align-items: center;
    flex-direction: row-reverse;
  }
}

.language-switch-popup__title {
  color: var(--tone-ink-muted);
  padding: 12px 16px;
  font-size: var(--tone-text-sm);
  font-weight: 500;
}

</style>
