import type { FieldAccessSource, IFieldAccess } from './field-access.types';

export const FILES_COLLECTION = 'directus_files';

const PLACEHOLDER = /{{\s*([^{}\s]+?)\s*}}/;

export class FieldAccess implements IFieldAccess {
  constructor(private readonly source: FieldAccessSource) {}

  canRead(collection: string, path: string): boolean {
    if (this.source.fieldsOf(collection).length === 0) return true;
    return this.endOf(collection, path) !== null;
  }

  canShowFile(collection: string, path: string): boolean {
    if (this.source.fieldsOf(collection).length === 0) return true;
    const end = this.endOf(collection, path);
    if (end === null) return false;
    const related = this.source.relatedCollectionOf(end.collection, end.field);
    return related !== null && this.source.fieldsOf(related).length > 0;
  }

  readableTemplate(collection: string, template: string): string | null {
    const pieces = template.split(PLACEHOLDER);
    let text = '';
    let kept = 0;
    let lastKept = false;
    for (let index = 1; index < pieces.length; index += 2) {
      const before = pieces[index - 1] ?? '';
      lastKept = this.canRead(collection, pieces[index] ?? '');
      if (!lastKept) continue;
      text += `${kept === 0 ? (pieces[0] ?? '') : before}{{${pieces[index]}}}`;
      kept += 1;
    }
    if (kept === 0) return null;
    return lastKept ? text + (pieces[pieces.length - 1] ?? '') : text;
  }

  /** The collection and field the path ends on; `null` when a step is not readable. */
  private endOf(collection: string, path: string): { collection: string; field: string } | null {
    const steps = path.split('.');
    let current = collection;
    for (const [index, step] of steps.entries()) {
      if (!this.source.fieldsOf(current).some((field) => field.field === step)) return null;
      if (index === steps.length - 1) return { collection: current, field: step };
      const next = this.source.relatedCollectionOf(current, step);
      if (next === null) return null;
      current = next;
    }
    return null;
  }
}
