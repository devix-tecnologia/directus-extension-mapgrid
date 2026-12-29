import type { IRecordRoutes, RecordRoute, RouteStop } from './record-routes.types';

const MINIMUM_STOPS = 2;

export class RecordRoutes implements IRecordRoutes {
  routes(stops: readonly RouteStop[]): RecordRoute[] {
    const grouped = new Map<string, RouteStop[]>();
    for (const stop of stops) {
      const key = this.keyOf(stop.joinedBy);
      if (key === null) continue;
      const route = grouped.get(key);
      if (route) route.push(stop);
      else grouped.set(key, [stop]);
    }

    return [...grouped]
      .filter(([, route]) => route.length >= MINIMUM_STOPS)
      .map(([key, route]) => ({ key, ids: this.inTimeOrder(route).map((stop) => stop.id) }));
  }

  keyOf(value: unknown): string | null {
    if (value === null || value === undefined || value === '') return null;
    if (typeof value !== 'object') return String(value);
    const id = (value as { id?: unknown }).id;
    return id === null || id === undefined ? JSON.stringify(value) : String(id);
  }

  colorSlot(key: string, slots: number): number {
    let hash = 0;
    for (const character of key) hash = (hash * 31 + (character.codePointAt(0) ?? 0)) >>> 0;
    return hash % slots;
  }

  private inTimeOrder(route: readonly RouteStop[]): RouteStop[] {
    const timed = route.filter((stop) => stop.instant !== null);
    const untimed = route.filter((stop) => stop.instant === null);
    timed.sort((a, b) => (a.instant as number) - (b.instant as number));
    return [...timed, ...untimed];
  }
}
