import type { CardRowOption } from '../../../services/card-rows/index';

/** The rest after the last key before the lines are written to the preset. */
export const DEFAULT_WRITE_DELAY_MS = 400;

export interface CardRowsEditorType {
  models: CardRowsEditorModels;
  props: CardRowsEditorProps;
  emits: CardRowsEditorEmits;
}

export type CardRowsEditorModels = Record<string, never>;

/**
 * The card's lines in the options: each a Directus display template, which
 * opens the collection's fields and their relations, with a label of its own if
 * wanted. Lines are added, removed and moved up and down.
 */
export interface CardRowsEditorProps {
  collection: string;
  modelValue: CardRowOption[];
  /** The label a line gets when none is written: its first field's name. */
  labelFor?: (template: string) => string;
  /** How long typing rests before the lines are written, in milliseconds; 400 by default. */
  writeDelayMs?: number;
}

export interface CardRowsEditorEmits {
  'update:modelValue': [rows: CardRowOption[]];
}
