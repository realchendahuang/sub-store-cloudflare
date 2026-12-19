<!-- 标签弹窗 -->
<template>
  <nut-popup
    v-model:visible="isVisible"
    pop-class="tag-popup"
    position="bottom"
    :style="{
      height: `95%`,
      padding: '20px 12px 0 12px',
      backgroundColor: 'var(--tone-bg-surface)',
    }"
    :lock-scroll="true"
    :safe-area-inset-bottom="true"
    close-icon="close-little"
    :z-index="50"
    closeable
    round
    @close="close"
  >
    <div
      ref="dialogRef"
      class="tag-popup-body"
      role="dialog"
      aria-modal="true"
      :aria-label="t('subPage.tag.addTagTitle')"
    >
      <div class="popup-title">{{ t('subPage.tag.addTagTitle') }}</div>
      <div class="popup-header">
        <div class="tag-input">
          <nut-input
            class="nut-input-text"
            v-model.trim="keyword"
            :placeholder="t('subPage.tag.tagPlaceholder')"
            type="text"
            input-align="left"
            clearable
            @clear="clearSearch"
          />
        </div>
      </div>
      <div class="popup-main">
        <div class="tag-list">
          <draggable
            :list="allTagsList"
            :sort="true"
            item-key="label"
            animation="180"
            :scroll-sensitivity="200"
            :force-fallback="true"
            :scroll-speed="8"
            :scroll="true"
            @start="onStartDrag"
            @end="onEndDrag"
          >
            <template #item="{ element }">
              <button
                type="button"
                :key="element.label"
                class="tag-chip tone-touch-target"
                :class="{ active: element.isActive }"
                :aria-pressed="element.isActive"
                @click="handleTagItem(element)"
              >
                {{ element.label }}
              </button>
            </template>
          </draggable>
          <!-- 新建标签 -->
          <div class="add-tag-box">
            <nut-input
              v-if="isAddTag"
              class="add-tag-input"
              v-model.trim="addTagValue"
              :placeholder="t('subPage.tag.tagPlaceholder')"
              :autofocus="true"
              max-length="30"
              type="text"
              input-align="left"
              :border="false"
              @blur="saveTag"
              @keyup.enter="handleAddTagEnter"
              @keyup.esc.stop="cancelAddTag"
              closeable
            />
            <button
              v-else
              type="button"
              class="tag-chip add-tag tone-touch-target"
              @click="addTag"
            >
              {{ t('subPage.tag.addTagBtn') }}
            </button>
          </div>
        </div>
      </div>
    </div>
  </nut-popup>
</template>

<script setup lang="ts">
import { ref, watch, computed, nextTick, onBeforeUnmount, onMounted } from "vue";
import { storeToRefs } from "pinia";
import { useSubsStore } from "@/store/subs";
import draggable from "vuedraggable";

import { useI18n } from "vue-i18n";

const { t } = useI18n();
const subsStore = useSubsStore();
const { hasSubs, hasCollections, subs, collections } = storeToRefs(subsStore);
const hasUntagged = ref(false);
const props = defineProps({
  visible: {
    type: Boolean,
    default: false,
  },
  currentTag: {
    type: String,
    default: '',
  },
  type: {
    type: String,
    default: 'subCol',
  },
});
const isVisible = ref(props.visible);
const dialogRef = ref<HTMLElement | null>(null);
let previouslyFocusedEl: HTMLElement | null = null;
const keyword = ref("");
const isAddTag = ref(false);
const addTagValue = ref('');
const onStartDrag = () => {};

const onEndDrag = () => {};
const handleKeydown = (event: KeyboardEvent) => {
  if (event.key !== "Escape" || !isVisible.value) return;
  event.preventDefault();
  if (isAddTag.value) {
    cancelAddTag();
    return;
  }
  close();
};
watch(
  () => props.visible,
  (newValue) => {
    isVisible.value = newValue;
    if (newValue) {
      getTags();
    }
  },
);
watch(isVisible, (visible) => {
  if (visible) {
    previouslyFocusedEl = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    window.addEventListener("keydown", handleKeydown);
    nextTick(() => {
      const searchInput = dialogRef.value?.querySelector<HTMLInputElement>("input");
      if (searchInput) {
        searchInput.focus();
      } else {
        dialogRef.value?.querySelector<HTMLButtonElement>("button")?.focus();
      }
    });
  } else {
    window.removeEventListener("keydown", handleKeydown);
    previouslyFocusedEl?.focus?.();
  }
});
const clearSearch = () => {
  keyword.value = "";
}
const getTag = () => {
  return localStorage.getItem('sub-tag') || 'all';
}
const tag = ref(getTag());
const allTags = ref([]);
const allTagsList = computed(() => {
  if (!keyword.value) {
    return allTags.value
  }
  return allTags.value.filter(i => i.label.indexOf(keyword.value) !== -1)
})
const getTags = () => {
  hasUntagged.value = false;
  if(!hasSubs.value && !hasCollections.value) {
    allTags.value = []
    return []
  }
  const set = new Set()
  // 从 subs 和 collections 中获取所有的 tag, 去重
  subs.value.forEach(sub => {
    if (Array.isArray(sub.tag) && sub.tag.length > 0) {
      sub.tag.forEach(i => {
        set.add(i)
      });
    } else {
      hasUntagged.value = true
    }
  })
  collections.value.forEach(col => {
    if (Array.isArray(col.tag) && col.tag.length > 0) {
      col.tag.forEach(i => {
        set.add(i)
      });
    } else {
      hasUntagged.value = true
    }
  })

  let tags: any[] = Array.from(set)
  if(tags.length === 0) {
    allTags.value = []
    return []
  }
  tags = tags.map(i => ({ label: i, value: i }));
  
  let result = [...tags]
  // if(hasUntagged.value) result.push({ label: t("specificWord.untagged"), value: "untagged" })
  if (!result.find(i => i.value === tag.value)) {
    tag.value = 'all'
  }
  // 判断是否包含传入的tags，增加isActive样式
  const currentTagList = String(props.currentTag || "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean)
  result.forEach(i => {
    i.isActive = currentTagList.includes(i.value)
  })
  allTags.value = result
};

const addTag = () => {
  addTagValue.value = ''
  isAddTag.value = true
}
const cancelAddTag = () => {
  addTagValue.value = ''
  isAddTag.value = false
}
const handleAddTagEnter = (event: KeyboardEvent) => {
  if (event.isComposing || event.keyCode === 229) return;
  saveTag();
}
const saveTag = () => {
  if(!addTagValue.value) {
    isAddTag.value = false
    return
  }
  // 如果新增标签和已有标签一样，则不添加，并且选中已有标签
  if (allTags.value.find(i => i.value === addTagValue.value)) {
    const index = allTags.value.findIndex(i => i.value === addTagValue.value)
    allTags.value[index].isActive = true
    isAddTag.value = false
    return
  }
  allTags.value.push({label: addTagValue.value, value: addTagValue.value, isActive: true})
  isAddTag.value = false
}
const handleTagItem = (item) => {
  const index = allTags.value.findIndex(i => i.value === item.value)
  allTags.value[index].isActive = !allTags.value[index].isActive
}

onMounted(() => {
  getTags();
})

onBeforeUnmount(() => {
  window.removeEventListener("keydown", handleKeydown);
})

const emit = defineEmits(["update:visible", "setTag"]);

const show = () => {
  isVisible.value = true;
  emit("update:visible", true);
};

const close = () => {
  const selectedTags = allTags.value.filter(i => i.isActive).map(i => i.value).join(',')
  emit("setTag", selectedTags);
  isAddTag.value = false
  hide();
}
const hide = () => {
  isVisible.value = false;
  emit("update:visible", false);
};
// 暴露方法给父组件
defineExpose({ show, close });
</script>

<style lang="scss" scoped>
.tag-popup {
  background: var(--tone-bg-surface);
  .tag-popup-body {
    height: 100%;
    display: flex;
    flex-direction: column;
  }
  .popup-title {
    text-overflow: ellipsis;
    white-space: nowrap;
    text-align: center;
    color: var(--tone-ink);
    font-size: var(--tone-text-lg);
    font-weight: 600;
  }
  .popup-header {
    padding: 0 12px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    .tag-input {
      width: 100%;
      :deep(.nut-input) {
        background: var(--tone-bg-subtle);
        border: 1px solid var(--tone-border-control-soft, var(--tone-border));
        border-radius: var(--tone-radius-md);
        color: var(--tone-ink);
        transition: border-color var(--tone-dur-control) var(--tone-ease-out),
          box-shadow var(--tone-dur-control) var(--tone-ease-out);

        &:focus-within {
          border-color: var(--tone-primary);
          box-shadow: var(--tone-shadow-focus);
          background: var(--tone-bg-surface);
        }
      }
    }
  }
  .popup-main {
    padding: 0 10px;
    .tag-list {
      padding-top: 20px;
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 10px;
      >div {
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        gap: 10px;
      }
      .tag-chip {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        min-height: 32px;
        padding: 5px 12px;
        border-radius: var(--tone-radius-pill);
        text-align: center;
        font: inherit;
        font-size: var(--tone-text-caption);
        font-weight: 500;
        color: var(--tone-ink-secondary);
        background: var(--tone-bg-subtle);
        border: 1px solid var(--tone-border);
        cursor: pointer;
        transition: background-color var(--tone-dur-control) var(--tone-ease-out),
          border-color var(--tone-dur-control) var(--tone-ease-out),
          color var(--tone-dur-control) var(--tone-ease-out);

        &:hover {
          border-color: var(--tone-border-control);
          color: var(--tone-ink);
        }

        &:focus-visible {
          outline: none;
          box-shadow: var(--tone-shadow-focus);
        }

        &.active {
          color: var(--tone-ink-on-primary);
          border-color: var(--tone-primary);
          background: var(--tone-primary);
        }
      }
      .add-tag-box {
        display: flex;
        align-items: center;
        min-height: 32px;
        .add-tag {
          border: 1px dashed var(--tone-border-control);
          color: var(--tone-ink);
          background: transparent;
        }
        .add-tag-input {
          padding: 4px 10px;
          background: var(--tone-bg-subtle);
          border: 1px solid var(--tone-border-control);
          border-radius: var(--tone-radius-md);
          display: flex;
          align-items: center;
        }
      }
    }
  }
}

@media (pointer: coarse), (max-width: 767px) {
  .tag-popup {
    .popup-main .tag-list .tag-chip {
      min-height: 40px;
    }

    :deep(input) {
      font-size: 16px;
    }

    :deep(.nut-popup__close-icon) {
      width: 44px;
      height: 44px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
    }
  }
}
</style>
