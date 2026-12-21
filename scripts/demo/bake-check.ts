import { createHash } from 'node:crypto';
import type { BakeComparison, IBakeCheck } from './bake-check.types';

const BAKE_ID_LENGTH = 12;

const listed = (title: string, names: readonly string[]): string[] =>
  names.length === 0 ? [] : [`${title} (${names.length}):`, ...names.map((name) => `  ${name}`)];

export class BakeCheck implements IBakeCheck {
  compare(expected: readonly string[], present: readonly string[]): BakeComparison {
    const kept = new Set(present);
    const pointed = new Set(expected);
    return {
      missing: [...pointed].filter((name) => !kept.has(name)).sort(),
      extra: [...kept].filter((name) => !pointed.has(name)).sort(),
    };
  }

  passes(comparison: BakeComparison): boolean {
    return comparison.missing.length === 0 && comparison.extra.length === 0;
  }

  report(comparison: BakeComparison): string {
    if (this.passes(comparison)) return '';
    return [
      'The database and the uploads are not from the same bake.',
      ...listed('In the database, not among the uploads', comparison.missing),
      ...listed('Among the uploads, not in the database', comparison.extra),
      'Run "pnpm demo:bake" and build both images from it.',
    ].join('\n');
  }

  idOf(expected: readonly string[]): string {
    const names = [...new Set(expected)].sort().join('\n');
    return createHash('sha256').update(names).digest('hex').slice(0, BAKE_ID_LENGTH);
  }
}
