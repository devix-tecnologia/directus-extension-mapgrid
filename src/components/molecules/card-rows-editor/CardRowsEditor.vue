<template>
  <div class="card-rows-editor">
    <ol v-if="rows.length" class="card-rows-editor__rows">
      <li
        v-for="(row, index) in rows"
        :key="index"
        class="card-rows-editor__row"
        data-card-row
      >
        <div class="card-rows-editor__fields">
          <v-input
            :model-value="row.label ?? ''"
            :placeholder="props.labelFor?.(row.template) || t('cardRowLabel')"
            data-card-row-label
            @update:model-value="type(index, { label: String($event ?? '') || undefined })"
          />
          <v-collection-field-template
            :collection="props.collection"
            :model-value="row.template"
            :placeholder="t('cardRowTemplate')"
            data-card-row-template
            @update:model-value="type(index, { template: String($event ?? '') })"
          />
        </div>
        <div class="card-rows-editor__actions">
          <button
            type="button"
            data-card-row-up
            :disabled="index === 0"
            :aria-label="t('cardRowUp')"
            @click="move(index, -1)"
          >
            <v-icon name="arrow_upward" small />
          </button>
          <button
            type="button"
            data-card-row-down
            :disabled="index === rows.length - 1"
            :aria-label="t('cardRowDown')"
            @click="move(index, 1)"
          >
            <v-icon name="arrow_downward" small />
          </button>
          <button
            type="button"
            data-card-row-remove
            :aria-label="t('cardRowRemove')"
            @click="remove(index)"
          >
            <v-icon name="close" small />
          </button>
        </div>
      </li>
    </ol>
    <button type="button" class="card-rows-editor__add" data-card-row-add @click="add">
      <v-icon name="add" small />
      <span>{{ t('cardRowAdd') }}</span>
    </button>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import type { CardRowOption } from '../../../services/card-rows/index';
import { MESSAGES } from '../../../shared/messages';
import {
  type CardRowsEditorEmits,
  type CardRowsEditorProps,
  DEFAULT_WRITE_DELAY_MS,
} from './CardRowsEditor.types';

const props = defineProps<CardRowsEditorProps>();
const emit = defineEmits<CardRowsEditorEmits>();
const { t } = useI18n({ useScope: 'local', messages: MESSAGES });

/** What is being typed, shown at once and written when the typing rests. */
const draft = ref<CardRowOption[] | null>(null);
const rows = computed(() => draft.value ?? props.modelValue);
let resting: ReturnType<typeof setTimeout> | undefined;

const write = (next: CardRowOption[]): void => {
  clearTimeout(resting);
  draft.value = null;
  emit('update:modelValue', next);
};

const type = (index: number, change: Partial<CardRowOption>): void => {
  draft.value = rows.value.map((row, at) => (at === index ? { ...row, ...change } : row));
  clearTimeout(resting);
  resting = setTimeout(() => {
    if (draft.value) write(draft.value);
  }, props.writeDelayMs ?? DEFAULT_WRITE_DELAY_MS);
};

const remove = (index: number): void => write(rows.value.filter((_, at) => at !== index));

const move = (index: number, step: -1 | 1): void => {
  const moved = [...rows.value];
  const target = index + step;
  const [row] = moved.splice(index, 1);
  if (!row || target < 0 || target > moved.length) return;
  moved.splice(target, 0, row);
  write(moved);
};

const add = (): void => write([...rows.value, { template: '' }]);

onBeforeUnmount(() => {
  if (draft.value) write(draft.value);
});
</script>

<style scoped>
.card-rows-editor {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.card-rows-editor__rows {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.card-rows-editor__row {
  display: flex;
  gap: 4px;
  padding: 8px;
  border-radius: var(--theme--border-radius, 6px);
  background: var(--theme--background-normal, #f0f4f9);
}

.card-rows-editor__fields {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
}

.card-rows-editor__actions {
  display: flex;
  flex-direction: column;
}

.card-rows-editor__actions button,
.card-rows-editor__add {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px;
  border: 0;
  background: none;
  color: var(--theme--foreground-subdued, #a2b5cd);
  font: inherit;
  cursor: pointer;
}

.card-rows-editor__actions button:hover:not(:disabled),
.card-rows-editor__add:hover {
  color: var(--theme--primary, #6644ff);
}

.card-rows-editor__actions button:disabled {
  opacity: 0.3;
  cursor: default;
}
</style>
