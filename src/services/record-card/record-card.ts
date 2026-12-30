import { FieldPath } from '../field-path/index';
import { InstantFormat } from '../instant-format/index';
import type { CardField, CardRow, IRecordCard } from './record-card.types';

export const EMPTY_VALUE = '—';

const FORMATTED_VALUE_DISPLAY = 'formatted-value';

const DATE_TIME_TYPES = ['timestamp', 'dateTime'];

const labelOf = (field: CardField): string =>
  field.name?.trim() ||
  field.field.replace(/_/g, ' ').replace(/^\w/, (first) => first.toUpperCase());

/** Directus marks a label to be translated with this prefix, as in `$t:key`. */
const TRANSLATION_PREFIX = '$t:';

export class RecordCard implements IRecordCard {
  private readonly instants = new InstantFormat();
  private readonly paths = new FieldPath();

  /** @param translate resolves a `$t:` key through the app's own translations */
  constructor(private readonly translate: (key: string) => string = (key) => key) {}

  rows(
    item: Record<string, unknown>,
    fields: readonly string[],
    schema: readonly CardField[],
    locale: string
  ): CardRow[] {
    const rows: CardRow[] = [];
    for (const name of fields) {
      const field = schema.find((candidate) => candidate.field === name);
      const value = this.paths.valueAt(item, name);
      if (!field) continue;
      // through a list of records, each value formatted and joined
      const text = Array.isArray(value)
        ? value
            .filter((entry) => typeof entry !== 'object' || entry === null)
            .map((entry) => this.format(entry, field, locale))
            .join(', ') || EMPTY_VALUE
        : typeof value === 'object' && value !== null
          ? null
          : this.format(value, field, locale);
      if (text === null) continue;
      rows.push({ field: name, label: labelOf(field), value: this.affixed(text, field) });
    }
    return rows;
  }

  coordinates([longitude, latitude]: readonly [number, number], locale: string): string {
    const number = new Intl.NumberFormat(locale, {
      maximumFractionDigits: 5,
      minimumFractionDigits: 5,
    });
    return `${number.format(latitude)}, ${number.format(longitude)}`;
  }

  private affixed(text: string, field: CardField): string {
    if (text === EMPTY_VALUE || field.meta?.display !== FORMATTED_VALUE_DISPLAY) return text;
    const options = field.meta.display_options;
    return `${options?.prefix ?? ''}${text}${options?.suffix ?? ''}`;
  }

  private format(value: unknown, field: CardField, locale: string): string {
    if (value === null || value === undefined || value === '') return EMPTY_VALUE;

    const choice = this.choiceText(value, field);
    if (choice !== null) return choice;

    if (typeof value === 'string' && DATE_TIME_TYPES.includes(field.type)) {
      const instant = new Date(value);
      if (!Number.isNaN(instant.getTime())) {
        return this.instants.dateTime(instant, locale);
      }
    }
    if (typeof value === 'string' && field.type === 'date') {
      // a bare date has no zone; read it as noon so no offset moves it to another day
      const day = new Date(`${value}T12:00:00`);
      if (!Number.isNaN(day.getTime())) {
        return this.instants.date(day, locale);
      }
    }
    if (typeof value === 'number') return new Intl.NumberFormat(locale).format(value);
    return String(value);
  }

  private choiceText(value: unknown, field: CardField): string | null {
    const choices = field.meta?.display_options?.choices ?? field.meta?.options?.choices;
    if (!Array.isArray(choices)) return null;
    const match = choices.find(
      (choice) => (choice as { value?: unknown } | null)?.value === value
    ) as { text?: unknown } | undefined;
    if (typeof match?.text !== 'string') return null;
    return match.text.startsWith(TRANSLATION_PREFIX)
      ? this.translate(match.text.slice(TRANSLATION_PREFIX.length))
      : match.text;
  }
}
