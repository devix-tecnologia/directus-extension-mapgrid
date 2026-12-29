/** Who the tour is for: the person who uses the layout, or the one who sets it up in the layout options. */
export type TourScriptId = 'use' | 'adjust';

/** What the tour presents, one balloon each. */
export type TourStepId =
  | 'map'
  | 'grid'
  | 'filters'
  | 'navigation'
  | 'playback'
  | 'tracking'
  | 'heading'
  | 'card'
  | 'timeline'
  | 'measure'
  | 'reset'
  | 'options'
  | 'columns'
  | 'cardSetup'
  | 'photo'
  | 'paths'
  | 'clock'
  | 'basemap'
  | 'split'
  | 'bookmark';

/** A balloon of the tour and what it points at. */
export interface TourStep {
  id: TourStepId;
  /** CSS selectors of the element the balloon points at, tried in order; none, and the balloon is in the middle. */
  anchors: readonly string[];
  /** `layout` looks inside the MapGrid; `page` in the whole app, for the Directus header and sidebar. */
  scope: 'layout' | 'page';
  /**
   * What happens when no anchor is on screen. `skip` leaves the step out.
   * `explain` keeps it, in the middle of the screen, to say what the feature
   * does and where it is turned on: a feature that is off is not one the
   * person should never hear of.
   */
  whenMissing: 'skip' | 'explain';
}

/** Where the tour is: the step, and its place among the steps that are shown. */
export interface TourPosition {
  step: TourStep;
  /** From 1, as the person reads it. */
  number: number;
  total: number;
  /** The step's element is not on screen: the balloon explains the feature instead of pointing at it. */
  explained: boolean;
}

/** Whether a step has its element on screen. */
export type OnScreen = (step: TourStep) => boolean;

/**
 * A tour across the MapGrid, one script per kind of person.
 *
 * The count follows what is shown: the person reads "3 of 7", not "3 of 11"
 * with holes.
 */
export interface IOnboardingTour {
  /** Starts at the first step that is shown; `null` when none is. */
  start(onScreen: OnScreen): TourPosition | null;
  /** The next step that is shown; `null` when the tour is over. */
  next(onScreen: OnScreen): TourPosition | null;
  /** The step before that is shown; stays put at the first one. */
  previous(onScreen: OnScreen): TourPosition | null;
  /** The step being shown, counted against what is shown now. */
  current(onScreen: OnScreen): TourPosition | null;
  /**
   * The steps that point at something and find nothing. With every feature on,
   * a step listed here means the screen changed and the tour was left behind.
   */
  missing(onScreen: OnScreen): TourStep[];
  stop(): void;
}
