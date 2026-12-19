<template>
  <div class="editor-action-card">
    <template v-if="type === 'Regex Filter'">
      <p class="des-label">
        {{ $t(`editorPage.subConfig.nodeActions['${type}'].des[1]`) }}
      </p>
      <nut-radiogroup direction="horizontal" v-model="mode">
        <nut-radio v-for="(key, index) in opt[type]" :label="key" :key="index"
          >{{
            $t(`editorPage.subConfig.nodeActions['${type}'].options[${index}]`)
          }}
        </nut-radio>
      </nut-radiogroup>
    </template>
    <template v-if="type === 'Regex Sort Operator'">
      <p class="des-label">
        {{ $t(`editorPage.subConfig.nodeActions['${type}'].des[1]`) }}
      </p>
      <nut-radiogroup direction="horizontal" v-model="mode">
        <nut-radio v-for="(key, index) in opt[type]" :label="key" :key="index"
          >{{
            $t(`editorPage.subConfig.nodeActions['${type}'].options[${index}]`)
          }}
        </nut-radio>
      </nut-radiogroup>
    </template>
    <p class="des-label">
      {{ $t(`editorPage.subConfig.nodeActions['${type}'].des[0]`) }}
    </p>
    <div class="tag-wrapper">
      <draggable
          item-key="id"
          v-model="dragData"
          :force-fallback="true"
          :scroll="true"
          v-bind="{
            chosenClass: 'chosentag',
          }"
        >
        <template #item="{ element, index }">
            <nut-tag
              @click="onClickTag"
              class="tag-item"
              closeable
              @close="deleteRegexItem(index)"
            >
              <span>{{
                type === 'Regex Rename Operator'
                  ? `${element.value.expr}  ⇒  ${element.value.now}`
                  : element.value
              }}
              </span>
            </nut-tag>
          </template>
      </draggable>
    </div>
    <div class="input-wrapper">
      <nut-input
        class="custom-input"
        label=""
        :placeholder="
          $t(`editorPage.subConfig.nodeActions['${type}'].placeholder[0]`)
        "
        v-model="input1"
        @keyup.enter="handleAddEnter"
      />
      <nut-input
        v-if="type === 'Regex Rename Operator'"
        label=""
        :placeholder="
          $t(`editorPage.subConfig.nodeActions['${type}'].placeholder[1]`)
        "
        v-model="input2"
        @keyup.enter="handleAddEnter"
      />
      <button
        type="button"
        class="add-item-btn tone-touch-target"
        :aria-label="$t('editorPage.subConfig.actions.addItem')"
        :title="$t('editorPage.subConfig.actions.addItem')"
        @click="addItem"
      >
        <font-awesome-icon icon="fa-solid fa-location-arrow" />
      </button>
    </div>
  </div>
</template>

<script lang="ts" setup>
  import { Dialog } from '@nutui/nutui';
  import { inject, onMounted, ref, watch, computed } from 'vue';
  import { useI18n } from 'vue-i18n';
  import { onBeforeRouteLeave, useRouter } from 'vue-router';
  import draggable from "vuedraggable";
  
  const { t } = useI18n();
  const router = useRouter();
  const { type, id } = defineProps<{
    type: string;
    id: string;
  }>();

  const form = inject<Sub | Collection>('form');

  // 此处 key 需要与 i18n 的 actions 中的 key 相同
  // 值的次序需要与该选项的 options 值 顺序相同
  const opt = {
    'Regex Filter': [0, 1],
    'Regex Sort Operator': ['asc', 'desc', 'original'],
  };

  const input1 = ref('');
  const input2 = ref('');

  const mode = ref();
  const value = ref();
  const dragData = computed({
    get() {
      return Array.isArray(value.value) ? value.value.map((item, index) => ({
        id: index + JSON.stringify(item),
        value: item,
      })) : []
    },
    set(val) {
      val.map((item, index) => {
        value.value[index] = item.value
      })
    }
  })

  const onClickTag = el => {
    const index = [...el.currentTarget.parentElement.children].indexOf(
      el.currentTarget
    );
    if (input1.value || input2.value) {
      Dialog({
        title: t('editorPage.subConfig.pop.clickTag.title'),
        content: t('editorPage.subConfig.pop.clickTag.content'),
        popClass: 'auto-dialog',
        okText: t(`editorPage.subConfig.pop.clickTag.confirm`),
        cancelText: t(`editorPage.subConfig.pop.clickTag.cancel`),
        onOk: () => editTag(index),
        // onCancel: () => resolve(false),
        // @ts-ignore
        closeOnClickOverlay: true,
      });
    } else {
      editTag(index);
    }
  };

  const editTag = index => {
    const oldValue = value.value[index];

    value.value.splice(index, 1);
    if (type === 'Regex Rename Operator') {
      input1.value = oldValue.expr;
      input2.value = oldValue.now;
    } else {
      input1.value = oldValue;
    }
  };

  const deleteRegexItem = index => {
    value.value.splice(index, 1);
  };

  const addItem = () => {
    if (!input1.value) return;
    if (type === 'Regex Rename Operator') {
      value.value.push({
        expr: input1.value,
        now: input2.value,
      });
    } else {
      value.value.push(input1.value);
    }
    input1.value = '';
    input2.value = '';
  };

  const handleAddEnter = (event: KeyboardEvent) => {
    if (event.isComposing || event.keyCode === 229) return;
    addItem();
  };

  // 挂载时将 value 值指针指向 form 对应的数据
  onMounted(() => {
    const item = form.process.find(item => item.id === id);
    if (item) {
      switch (type) {
        case 'Regex Filter':
          value.value = item.args.regex;
          mode.value = item.args.keep ? 0 : 1;
          break;
        case 'Regex Sort Operator':
          const order = item.args?.order || 'asc';
          let expressions = item.args?.expressions;
          if (Array.isArray(item.args)) {
              expressions = item.args;
          }
          if (!Array.isArray(expressions)) {
              expressions = [];
          }
          item.args = { order, expressions };
          value.value = item.args.expressions;
          mode.value = item.args.order;
          break;
        default:
          value.value = item.args;
          break;
      }
    }
  });

  watch(mode, () => {
    const item = form.process.find(item => item.id === id);
    if (item && type === 'Regex Filter') {
      item.args.keep = !mode.value;
    }
    if (item && type === 'Regex Sort Operator') {
      item.args.order = mode.value;
    }
  });

  const confirmLeave = () => {
    return new Promise(resolve => {
      Dialog({
        title: t('editorPage.subConfig.pop.leaveConfirmTitle'),
        content: t('editorPage.subConfig.pop.leaveContent'),
        popClass: 'auto-dialog',
        okText: t(`editorPage.subConfig.pop.leaveConfirm`),
        cancelText: t(`editorPage.subConfig.pop.leaveCancel`),
        onOk: () => {
          resolve(true);
        },
        onCancel: () => resolve(false),
        // @ts-ignore
        closeOnClickOverlay: true,
      });
    });
  };

  onBeforeRouteLeave(async (to, from, next) => {
    if (input1.value || input2.value) {
      const result = await confirmLeave();
      next(result);
    }
    next();
  });
</script>

<style lang="scss" scoped>
  .des-label {
    font-size: var(--tone-text-xs);
    margin-bottom: 8px;
    color: var(--tone-ink-muted);

    &:not(:first-child) {
      margin-top: 16px;
    }
  }

  .nut-radiogroup {
    width: 100%;
    display: grid;
    grid-template-columns: 1fr 1fr 1fr;
  }

  .tag-wrapper {
    -webkit-user-select: none;
    -moz-user-select: none;
    -ms-user-select: none;
    user-select: none;
    margin-bottom: 12px;
    max-width: 100%;
    cursor: pointer;

    &:active {
      cursor: grabbing;
      cursor: -moz-grabbing;
      cursor: -webkit-grabbing;
    }

    .tag-item {
      max-width: 100%;
      margin-right: 8px;
      margin-bottom: 8px;
      border-radius: var(--tone-radius-sm);

      span {
        max-width: 95%;
        min-width: 20px;
        display: -webkit-box;
        white-space: normal !important;
        overflow: hidden;
        text-overflow: ellipsis;
        word-wrap: break-word;
        -webkit-line-clamp: 3;
        -webkit-box-orient: vertical;
      }
    }
  }

  .chosentag {
    box-shadow: var(--tone-shadow-focus);
    overflow: hidden;
  }

  .input-wrapper {
    display: flex;
    align-items: center;
    gap: 8px;

    :deep(.nut-input) {
      flex: 1;
      background: var(--tone-bg-subtle);
      padding: 8px 12px;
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

    .add-item-btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 32px;
      height: 32px;
      padding: 0;
      border: 1px solid var(--tone-border);
      border-radius: var(--tone-radius-md);
      background: var(--tone-bg-subtle);
      color: var(--tone-ink);
      cursor: pointer;
      flex-shrink: 0;
      transition: background-color var(--tone-dur-control) var(--tone-ease-out),
        border-color var(--tone-dur-control) var(--tone-ease-out);

      &:hover {
        border-color: var(--tone-border-control);
        background: var(--tone-bg-surface);
      }

      &:focus-visible {
        outline: none;
        box-shadow: var(--tone-shadow-focus);
      }

      svg {
        width: 14px;
        height: 14px;
      }
    }
  }

  @media (pointer: coarse), (max-width: 767px) {
    .input-wrapper .add-item-btn {
      width: 44px;
      height: 44px;
    }
  }
</style>
