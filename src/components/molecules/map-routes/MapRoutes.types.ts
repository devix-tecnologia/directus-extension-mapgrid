import type { ScreenPoint } from '../../../services/current-point/index';

export interface MapRoutesType {
  models: MapRoutesModels;
  props: MapRoutesProps;
  emits: MapRoutesEmits;
}

export type MapRoutesModels = Record<string, never>;

/** One route, already projected onto the pane. */
export interface MapRoute {
  /** The value its records share. */
  key: string;
  color: string;
  /** The route the current record is on; the others step back. */
  current: boolean;
  /** The legs between consecutive records, each cut into vertices for the arrows. */
  legs: ScreenPoint[][];
}

/** The routes of the loaded page, one colour each, with the direction along them. */
export interface MapRoutesProps {
  routes: MapRoute[];
}

export type MapRoutesEmits = Record<string, never>;
