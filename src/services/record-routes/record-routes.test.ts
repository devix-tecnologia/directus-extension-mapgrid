import { describe, expect, it } from 'vitest';
import { RecordRoutes } from './record-routes';
import type { RouteStop } from './record-routes.types';

const routes = new RecordRoutes();

const stop = (id: number, joinedBy: unknown, instant: number | null = id): RouteStop => ({
  id,
  joinedBy,
  instant,
});

describe('RecordRoutes', () => {
  it('joins the records that share a value, one route per value', () => {
    const found = routes.routes([stop(1, 'ABC'), stop(2, 'XYZ'), stop(3, 'ABC'), stop(4, 'XYZ')]);

    expect(found).toEqual([
      { key: 'ABC', ids: [1, 3] },
      { key: 'XYZ', ids: [2, 4] },
    ]);
  });

  it('orders each route by when the records happened, not by where the grid put them', () => {
    const found = routes.routes([stop(1, 'ABC', 300), stop(2, 'ABC', 100), stop(3, 'ABC', 200)]);

    expect(found).toEqual([{ key: 'ABC', ids: [2, 3, 1] }]);
  });

  it('keeps the grid order between records of the same instant', () => {
    const found = routes.routes([stop(7, 'ABC', 100), stop(5, 'ABC', 100), stop(6, 'ABC', 50)]);

    expect(found[0]?.ids).toEqual([6, 7, 5]);
  });

  it('keeps the grid order when no record says when it happened', () => {
    const found = routes.routes([stop(3, 'ABC', null), stop(1, 'ABC', null), stop(2, 'ABC', null)]);

    expect(found[0]?.ids).toEqual([3, 1, 2]);
  });

  it('puts the records without an instant after the ones that have it', () => {
    const found = routes.routes([stop(1, 'ABC', null), stop(2, 'ABC', 200), stop(3, 'ABC', 100)]);

    expect(found[0]?.ids).toEqual([3, 2, 1]);
  });

  it('has no route for a value only one record has', () => {
    expect(routes.routes([stop(1, 'ABC'), stop(2, 'XYZ')])).toEqual([]);
  });

  it('leaves out the records without a value', () => {
    const found = routes.routes([
      stop(1, null),
      stop(2, ''),
      stop(3, undefined),
      stop(4, 'ABC'),
      stop(5, 'ABC'),
    ]);

    expect(found).toEqual([{ key: 'ABC', ids: [4, 5] }]);
  });

  it('reads a related record by its key, whichever fields came with it', () => {
    expect(routes.keyOf({ id: 12, brand: 'Acme' })).toBe('12');
    expect(routes.keyOf(12)).toBe('12');
    expect(routes.keyOf({ brand: 'Acme' })).toBe('{"brand":"Acme"}');
  });

  it('gives a route the same colour on any page, within the colours there are', () => {
    const slot = routes.colorSlot('ABC1D23', 8);

    expect(routes.colorSlot('ABC1D23', 8)).toBe(slot);
    expect(slot).toBeGreaterThanOrEqual(0);
    expect(slot).toBeLessThan(8);
    expect(
      new Set(['A', 'B', 'C', 'D', 'E', 'F'].map((key) => routes.colorSlot(key, 8))).size
    ).toBeGreaterThan(3);
  });
});
