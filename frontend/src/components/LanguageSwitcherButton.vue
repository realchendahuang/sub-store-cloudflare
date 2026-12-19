<template>
  <button
    ref="triggerButtonRef"
    type="button"
    :class="[
      'language-switch-button',
      `language-switch-button--${props.variant}`,
      'tone-focus',
      'tone-touch-target',
    ]"
    :aria-label="t('navBar.langSwitcher.language')"
    :title="t('navBar.langSwitcher.language')"
    :aria-expanded="showLangSwitchPopup"
    aria-haspopup="dialog"
    :aria-controls="dialogId"
    @click.stop="openPopup"
  >
    <font-awesome-icon
      class="language-switch-button__icon"
      icon="fa-solid fa-language"
      aria-hidden="true"
    />
  </button>

  <Teleport to="body">
    <Transition name="language-switch-modal">
      <div
        v-if="showLangSwitchPopup"
        class="language-switch-backdrop"
        :style="customZIndexStyle"
        @click.self="closePopup"
      >
        <div
          :id="dialogId"
          ref="dialogRef"
          class="language-switch-dialog tone-glass-floating"
          role="dialog"
          aria-modal="true"
          :aria-labelledby="dialogTitleId"
        >
          <div class="language-switch-dialog__header">
            <h2 :id="dialogTitleId" class="language-switch-dialog__title">
              {{ t("navBar.langSwitcher.language") }}
            </h2>
            <button
              ref="closeButtonRef"
              type="button"
              class="language-switch-dialog__close tone-focus tone-touch-target"
              :aria-label="t('navBar.langSwitcher.close')"
              :title="t('navBar.langSwitcher.close')"
              @click="closePopup"
            >
              <font-awesome-icon icon="fa-solid fa-xmark" aria-hidden="true" />
            </button>
          </div>

          <div
            class="language-switch-dialog__list"
            role="group"
            :aria-labelledby="dialogTitleId"
          >
            <button
              v-for="(lang, index) in langList"
              :key="lang.key"
              :ref="(el) => setOptionRef(el as HTMLButtonElement | null, index)"
              type="button"
              class="language-switch-option tone-focus"
              :class="{ 'is-selected': lang.key === currentLocale }"
              :aria-pressed="lang.key === currentLocale"
              @click="changeLang(lang.key)"
              @keydown="handleOptionKeydown($event, index)"
            >
              <span class="language-switch-option__label">{{ t(lang.labelKey) }}</span>
              <font-awesome-icon
                v-if="lang.key === currentLocale"
                class="language-switch-option__check"
                icon="fa-solid fa-check"
                aria-hidden="true"
              />
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script lang="ts" setup>
import { computed, nextTick, onBeforeUnmount, ref, useId, watch } from "vue";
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
const uid = useId();
const dialogId = `lang-dialog-${uid}`;
const dialogTitleId = `lang-dialog-title-${uid}`;

const showLangSwitchPopup = ref(false);
const langList = SUPPORTED_LOCALES;
const triggerButtonRef = ref<HTMLButtonElement | null>(null);
const dialogRef = ref<HTMLDivElement | null>(null);
const closeButtonRef = ref<HTMLButtonElement | null>(null);
const optionRefs = ref<Array<HTMLButtonElement | null>>([]);
let previousAppOverflow = "";

const setOptionRef = (el: HTMLButtonElement | null, index: number) => {
  optionRefs.value[index] = el;
};

const currentLocale = computed(() => {
  return normalizeLocale(String(locale.value || ""));
});

const customZIndexStyle = computed(() => {
  return props.zIndex !== 60 ? { zIndex: props.zIndex } : undefined;
});

const lockScroll = () => {
  const appEl = document.getElementById("app");
  if (!appEl) return;
  previousAppOverflow = appEl.style.overflowY;
  appEl.style.overflowY = "hidden";
};

const unlockScroll = () => {
  const appEl = document.getElementById("app");
  if (!appEl) return;
  appEl.style.overflowY = previousAppOverflow;
};

const getFocusableElements = (): HTMLElement[] => {
  if (!dialogRef.value) return [];
  return Array.from(
    dialogRef.value.querySelectorAll<HTMLElement>(
      'button:not(:disabled), [href], input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])',
    ),
  );
};

const openPopup = () => {
  showLangSwitchPopup.value = true;
};

const closePopup = () => {
  showLangSwitchPopup.value = false;
};

const changeLang = (type: SupportedLocale) => {
  locale.value = type;
  localStorage.setItem("locale", type);
  closePopup();
};

const handleOptionKeydown = (event: KeyboardEvent, index: number) => {
  const total: number = langList.length;
  if (total === 0) return;

  let nextIndex: number | null = null;
  if (event.key === "ArrowDown") {
    nextIndex = (index + 1) % total;
  } else if (event.key === "ArrowUp") {
    nextIndex = (index - 1 + total) % total;
  } else if (event.key === "Home") {
    nextIndex = 0;
  } else if (event.key === "End") {
    nextIndex = total - 1;
  }

  if (nextIndex !== null) {
    event.preventDefault();
    optionRefs.value[nextIndex]?.focus();
  }
};

const handleWindowKeydown = (event: KeyboardEvent) => {
  if (!showLangSwitchPopup.value || event.isComposing) return;

  if (event.key === "Escape") {
    event.preventDefault();
    event.stopPropagation();
    closePopup();
    return;
  }

  if (event.key === "Tab") {
    const focusable = getFocusableElements();
    if (focusable.length === 0) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    const active = document.activeElement as HTMLElement | null;

    if (event.shiftKey) {
      if (!active || active === first || !dialogRef.value?.contains(active)) {
        event.preventDefault();
        last.focus();
      }
    } else if (!active || active === last || !dialogRef.value?.contains(active)) {
      event.preventDefault();
      first.focus();
    }
  }
};

watch(showLangSwitchPopup, async (isOpen, wasOpen) => {
  if (isOpen) {
    lockScroll();
    window.addEventListener("keydown", handleWindowKeydown, true);
    await nextTick();
    const activeIndex = langList.findIndex((item) => item.key === currentLocale.value);
    const targetOption = optionRefs.value[activeIndex >= 0 ? activeIndex : 0];
    if (targetOption) {
      targetOption.focus();
    } else {
      closeButtonRef.value?.focus();
    }
  } else if (wasOpen) {
    window.removeEventListener("keydown", handleWindowKeydown, true);
    unlockScroll();
    await nextTick();
    triggerButtonRef.value?.focus();
  }
});

onBeforeUnmount(() => {
  window.removeEventListener("keydown", handleWindowKeydown, true);
  if (showLangSwitchPopup.value) {
    unlockScroll();
  }
});
</script>

<style scoped lang="scss">
.language-switch-button {
  height: 32px;
  min-height: 32px;
  min-width: 32px;
  box-sizing: border-box;
  border: 1px solid var(--tone-border-control);
  border-radius: var(--tone-radius-sm);
  margin: 0;
  background-color: var(--tone-bg-surface);
  box-shadow: none;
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
    color var(--tone-dur-control) var(--tone-ease-out),
    border-color var(--tone-dur-control) var(--tone-ease-out),
    transform var(--tone-dur-press-in) var(--tone-ease-out);

  @media (hover: hover) {
    &:hover {
      background-color: var(--tone-bg-subtle);
      color: var(--tone-ink);
    }
  }

  &:active {
    transform: scale(var(--tone-press-scale));
  }

  &:focus-visible {
    outline: 2px solid transparent;
    outline-offset: 2px;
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
    background-color: transparent;
    color: var(--tone-ink-secondary);
  }

  &__icon {
    width: 14px;
    height: 14px;
    font-size: 14px;
    color: currentColor;
    pointer-events: none;
  }

  @media (max-width: 767px), (hover: none), (pointer: coarse) {
    width: 44px;
    height: 44px;
    min-width: 44px;
    min-height: 44px;
    border-radius: var(--tone-radius-md);
  }
}

.language-switch-backdrop {
  position: fixed;
  inset: 0;
  z-index: var(--tone-z-popover);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: calc(env(safe-area-inset-top) + 16px) 16px calc(env(safe-area-inset-bottom) + 16px);
  background-color: var(--tone-scrim);
}

.language-switch-dialog {
  width: min(320px, 100%);
  box-sizing: border-box;
  border-width: 1px;
  border-style: solid;
  border-radius: var(--tone-radius-xl);
  padding: 12px;
  display: flex;
  flex-direction: column;
  gap: 8px;

  &__header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    padding: 2px 2px 4px 8px;
  }

  &__title {
    margin: 0;
    font-size: var(--tone-text-sm);
    font-weight: 600;
    line-height: 1.3;
    color: var(--tone-ink);
  }

  &__close {
    width: 32px;
    height: 32px;
    min-width: 32px;
    min-height: 32px;
    padding: 0;
    border: 0;
    margin: 0;
    border-radius: var(--tone-radius-sm);
    background-color: transparent;
    box-shadow: none;
    color: var(--tone-ink-muted);
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    transition: background-color var(--tone-dur-control) var(--tone-ease-out),
      color var(--tone-dur-control) var(--tone-ease-out);

    @media (hover: hover) {
      &:hover {
        background-color: var(--tone-bg-subtle);
        color: var(--tone-ink);
      }
    }

    &:focus-visible {
      outline: 2px solid transparent;
      outline-offset: 2px;
      box-shadow: var(--tone-shadow-focus);
    }

    svg {
      width: 14px;
      height: 14px;
      pointer-events: none;
    }

    @media (max-width: 767px), (hover: none), (pointer: coarse) {
      width: 44px;
      height: 44px;
      min-width: 44px;
      min-height: 44px;
      border-radius: var(--tone-radius-md);
    }
  }

  &__list {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }
}

.language-switch-option {
  width: 100%;
  min-height: 44px;
  box-sizing: border-box;
  padding: 10px 12px;
  border: 0;
  margin: 0;
  border-radius: var(--tone-radius-md);
  background-color: transparent;
  box-shadow: none;
  color: var(--tone-ink-secondary);
  font-size: var(--tone-text-base);
  font-weight: 500;
  line-height: 1.3;
  text-align: left;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  transition: background-color var(--tone-dur-control) var(--tone-ease-out),
    color var(--tone-dur-control) var(--tone-ease-out),
    transform var(--tone-dur-press-in) var(--tone-ease-out);

  @media (hover: hover) {
    &:hover {
      background-color: var(--tone-bg-subtle);
      color: var(--tone-ink);
    }
  }

  &:active {
    transform: scale(var(--tone-press-scale));
  }

  &:focus-visible {
    outline: 2px solid transparent;
    outline-offset: 2px;
    box-shadow: var(--tone-shadow-focus);
  }

  &.is-selected {
    background-color: var(--tone-bg-subtle);
    color: var(--tone-ink);
    font-weight: 600;
  }

  &__check {
    width: 14px;
    height: 14px;
    font-size: 14px;
    color: var(--tone-ink);
    flex-shrink: 0;
    pointer-events: none;
  }
}

.language-switch-modal-enter-active {
  transition: opacity var(--tone-dur-page-enter) var(--tone-ease-dialog-spring);

  .language-switch-dialog {
    transition: opacity var(--tone-dur-page-enter) var(--tone-ease-dialog-spring),
      transform var(--tone-dur-page-enter) var(--tone-ease-dialog-spring);
  }
}

.language-switch-modal-leave-active {
  transition: opacity var(--tone-dur-page-exit) var(--tone-ease-exit);

  .language-switch-dialog {
    transition: opacity var(--tone-dur-page-exit) var(--tone-ease-exit),
      transform var(--tone-dur-page-exit) var(--tone-ease-exit);
  }
}

.language-switch-modal-enter-from {
  opacity: 0;

  .language-switch-dialog {
    opacity: 0;
    transform: translateY(-6px) scale(0.98);
  }
}

.language-switch-modal-leave-to {
  opacity: 0;

  .language-switch-dialog {
    opacity: 0;
    transform: translateY(-4px) scale(0.99);
  }
}

@media (prefers-reduced-motion: reduce) {
  .language-switch-modal-enter-active,
  .language-switch-modal-leave-active {
    transition: opacity 120ms linear;

    .language-switch-dialog {
      transition: opacity 120ms linear;
    }
  }

  .language-switch-modal-enter-from .language-switch-dialog,
  .language-switch-modal-leave-to .language-switch-dialog {
    transform: none;
  }
}

:global([data-tone-motion="instant"]) .language-switch-modal-enter-active,
:global([data-tone-motion="instant"]) .language-switch-modal-leave-active,
:global([data-tone-motion="instant"]) .language-switch-modal-enter-active .language-switch-dialog,
:global([data-tone-motion="instant"]) .language-switch-modal-leave-active .language-switch-dialog {
  transition-duration: 0ms;
}
</style>
