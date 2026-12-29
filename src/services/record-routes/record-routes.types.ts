import type { RecordId } from '../record-sequence/index';

/** A record of the loaded page, as the routes read it. */
export interface RouteStop {
  id: RecordId;
  /** The value of the field the records are joined by: a plate, a vehicle, a trip. */
  joinedBy: unknown;
  /** When it happened, in milliseconds since the epoch; `null` when unknown. */
  instant: number | null;
}

/** The records that share a value of the joining field, in the order they happened. */
export interface RecordRoute {
  key: string;
  ids: RecordId[];
}

/**
 * The routes on the loaded page: one per value of the joining field.
 *
 * The order inside a route is the time's, not the grid's — sorting the table by
 * another column must not redraw the path a vehicle took. Only what the page
 * holds is joined: a route may go on in pages that are not loaded.
 */
export interface IRecordRoutes {
  /** Routes of two records or more, in the order their first record appears on the page. */
  routes(stops: readonly RouteStop[]): RecordRoute[];
  /** The value as a route's key; `null` for a record that belongs to none. */
  keyOf(value: unknown): string | null;
  /** One of `slots` colours for a route — the same for the same key on any page. */
  colorSlot(key: string, slots: number): number;
}
