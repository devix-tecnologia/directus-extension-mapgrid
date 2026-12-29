import type { FieldCatalogSource } from '../field-catalog/index';

/** Where the fields a person can read are known: the app's stores, which Directus fills by permission. */
export type FieldAccessSource = FieldCatalogSource;

/**
 * Which fields the person may read.
 *
 * Directus refuses a whole request when one of its fields is forbidden, so what
 * an option points to is checked before asking: a field the person cannot read
 * is left out, and the rest still comes.
 */
export interface IFieldAccess {
  /** Whether every step of the path is a field the person reads; `true` while the schema is unknown. */
  canRead(collection: string, path: string): boolean;
  /** Whether the file a path ends on can be shown: the field is read, and so are the files. */
  canShowFile(collection: string, path: string): boolean;
  /**
   * A `{{field}}` template without the fields the person cannot read, each
   * taken out with the separator that led to it; `null` when none is left.
   */
  readableTemplate(collection: string, template: string): string | null;
}
