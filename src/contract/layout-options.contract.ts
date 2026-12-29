import type { CameraTracking } from './camera-tracking.contract';

/** One line of the card as the preset keeps it: a display template and, if wanted, its own label. */
export interface CardRowOption {
  /** Directus display template: `{{smartphone.brand}} {{smartphone.model}}`. */
  template: string;
  /** Shown left of the value; the first field's name when empty. */
  label?: string;
}

/**
 * Where the current record's arrow takes its direction from.
 *
 * - `off` — no arrow;
 * - `field` — a numeric field of the record, in degrees clockwise from north;
 * - `computed` — the bearing from the record visited before to the current one.
 */
export type HeadingSource = 'off' | 'field' | 'computed';

/**
 * How long playback waits between records.
 *
 * - `fixed` — the same `playbackInterval` for every step;
 * - `realtime` — the time between the records' own instants, sped up by `playbackSpeed`.
 */
export type PlaybackTiming = 'fixed' | 'realtime';

/** What the MapGrid stores in the Directus preset. */
export interface LayoutOptions {
  /** The embedded tabular layout's configuration; the content is Directus'. */
  tabular?: Record<string, unknown>;
  /** The embedded map layout's configuration; the content is Directus'. */
  map?: Record<string, unknown>;
  /** Zoom the map in when a record is focused, instead of keeping the zoom. */
  zoomOnClick?: boolean;
  /** How much the camera chases the current record. */
  cameraTracking?: CameraTracking;
  /** Seconds between records during playback. */
  playbackInterval?: number;
  /** Fixed beat, or the data's own clock. */
  playbackTiming?: PlaybackTiming;
  /** How many times faster than the data's clock, in `realtime`. */
  playbackSpeed?: number;
  /** The date/time field the data's clock is read from; empty, the sort's is suggested. */
  playbackTimeField?: string;
  /** Where the current record's arrow takes its direction from. */
  headingSource?: HeadingSource;
  /** The numeric field read when `headingSource` is `field`. */
  headingField?: string;
  /** The field the records are joined into routes by: each value is a route, drawn in time order. */
  routeField?: string;
  /** How many visited records the trail joins; `0` turns it off. */
  trailLength?: number;
  /** Shows the focused record in a card over the map. */
  showCard?: boolean;
  /** The file field whose image the card shows and enlarges. */
  cardImageField?: string;
  /** The fields the card lists; empty, it lists the grid's columns. Read as one `{{field}}` line each when `cardRows` is empty. */
  cardFields?: string[];
  /** The card's lines: a display template each, with its own label if wanted. */
  cardRows?: CardRowOption[];
  /** Opens the tour of the features on the first visit of each browser. */
  tourOnFirstVisit?: boolean;
  /** The map's share of the height, against the grid's; the rest is the grid's. */
  mapShare?: number;
}
