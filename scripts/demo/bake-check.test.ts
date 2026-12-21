import { describe, expect, it } from 'vitest';
import { BakeCheck } from './bake-check';

const check = new BakeCheck();

describe('BakeCheck', () => {
  it('passes a bake whose uploads are the files the database points to', () => {
    const comparison = check.compare(['a.svg', 'b.svg'], ['b.svg', 'a.svg']);

    expect(check.passes(comparison)).toBe(true);
    expect(check.report(comparison)).toBe('');
  });

  it('refuses a database beside the uploads of another bake, naming both sides', () => {
    const comparison = check.compare(['a.svg', 'b.svg'], ['b.svg', 'c.svg']);

    expect(comparison).toEqual({ missing: ['a.svg'], extra: ['c.svg'] });
    expect(check.passes(comparison)).toBe(false);
    expect(check.report(comparison)).toContain(
      'In the database, not among the uploads (1):\n  a.svg'
    );
    expect(check.report(comparison)).toContain(
      'Among the uploads, not in the database (1):\n  c.svg'
    );
  });

  it('refuses a bake that kept no uploads at all', () => {
    expect(check.passes(check.compare(['a.svg'], []))).toBe(false);
  });

  it('names the bake by its files, whatever their order', () => {
    expect(check.idOf(['a.svg', 'b.svg'])).toBe(check.idOf(['b.svg', 'a.svg']));
    expect(check.idOf(['a.svg', 'b.svg'])).not.toBe(check.idOf(['a.svg', 'c.svg']));
    expect(check.idOf(['a.svg'])).toMatch(/^[0-9a-f]{12}$/);
  });
});
