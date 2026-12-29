import type {
  IOnboardingTour,
  OnScreen,
  TourPosition,
  TourScriptId,
  TourStep,
} from './onboarding-tour.types';

/** The app's sidebar, where Directus puts the layout options; without it there is nothing to set up. */
export const LAYOUT_OPTIONS_PLACE = '#sidebar';

const LAYOUT_OPTIONS = [
  `${LAYOUT_OPTIONS_PLACE} .accordion-root > :first-child`,
  LAYOUT_OPTIONS_PLACE,
] as const;

/**
 * Each script in the order it is told: what is on screen first, then what it
 * does. `use` is for whoever works with the records; `adjust` for whoever sets
 * the layout up, and every step of it says where in the layout options.
 */
export const TOUR_SCRIPTS: Readonly<Record<TourScriptId, readonly TourStep[]>> = {
  use: [
    { id: 'map', anchors: ['.mapgrid-pane--map'], scope: 'layout', whenMissing: 'skip' },
    { id: 'grid', anchors: ['.mapgrid-pane--grid'], scope: 'layout', whenMissing: 'skip' },
    { id: 'filters', anchors: ['.header-bar .search-input'], scope: 'page', whenMissing: 'skip' },
    { id: 'navigation', anchors: ['[data-control="next"]'], scope: 'layout', whenMissing: 'skip' },
    {
      id: 'playback',
      anchors: ['[data-control="playback"]'],
      scope: 'layout',
      whenMissing: 'skip',
    },
    {
      id: 'tracking',
      anchors: ['[data-control="tracking"]'],
      scope: 'layout',
      whenMissing: 'skip',
    },
    { id: 'heading', anchors: ['[data-current-point]'], scope: 'layout', whenMissing: 'skip' },
    { id: 'card', anchors: ['[data-capture-card]'], scope: 'layout', whenMissing: 'explain' },
    { id: 'timeline', anchors: ['[data-timeline]'], scope: 'layout', whenMissing: 'explain' },
    { id: 'measure', anchors: ['[data-control="measure"]'], scope: 'layout', whenMissing: 'skip' },
    { id: 'reset', anchors: ['[data-control="reset"]'], scope: 'layout', whenMissing: 'skip' },
  ],
  adjust: [
    { id: 'options', anchors: LAYOUT_OPTIONS, scope: 'page', whenMissing: 'explain' },
    {
      id: 'columns',
      anchors: ['.mapgrid-pane--grid thead .add-field', '.mapgrid-pane--grid'],
      scope: 'layout',
      whenMissing: 'explain',
    },
    { id: 'cardSetup', anchors: ['[data-capture-card]'], scope: 'layout', whenMissing: 'explain' },
    { id: 'photo', anchors: ['[data-capture-photo]'], scope: 'layout', whenMissing: 'explain' },
    { id: 'clock', anchors: ['[data-timeline]'], scope: 'layout', whenMissing: 'explain' },
    {
      id: 'paths',
      anchors: ['[data-routes]', '[data-trail]'],
      scope: 'layout',
      whenMissing: 'explain',
    },
    { id: 'basemap', anchors: ['.mapgrid-pane--map'], scope: 'layout', whenMissing: 'skip' },
    { id: 'split', anchors: ['[data-pane-splitter]'], scope: 'layout', whenMissing: 'skip' },
    {
      id: 'bookmark',
      anchors: ['.header-bar .title-container'],
      scope: 'page',
      whenMissing: 'explain',
    },
  ],
};

/** The tour of whoever uses the layout: the one that opens by itself on a first visit. */
export const TOUR_STEPS: readonly TourStep[] = TOUR_SCRIPTS.use;

export class OnboardingTour implements IOnboardingTour {
  /** Where the tour stands in `steps`; `null` while it is not running. */
  private at: number | null = null;

  constructor(private readonly steps: readonly TourStep[] = TOUR_STEPS) {}

  start(onScreen: OnScreen): TourPosition | null {
    this.at = this.find(0, 1, onScreen);
    return this.current(onScreen);
  }

  next(onScreen: OnScreen): TourPosition | null {
    if (this.at === null) return null;
    this.at = this.find(this.at + 1, 1, onScreen);
    return this.current(onScreen);
  }

  previous(onScreen: OnScreen): TourPosition | null {
    if (this.at === null) return null;
    const before = this.find(this.at - 1, -1, onScreen);
    if (before !== null) this.at = before;
    return this.current(onScreen);
  }

  current(onScreen: OnScreen): TourPosition | null {
    if (this.at === null) return null;
    const step = this.steps[this.at];
    if (!step) return null;

    const shown = this.steps.filter(
      (candidate) => candidate === step || this.isShown(candidate, onScreen)
    );
    return {
      step,
      number: shown.indexOf(step) + 1,
      total: shown.length,
      explained: step.anchors.length > 0 && !onScreen(step),
    };
  }

  missing(onScreen: OnScreen): TourStep[] {
    return this.steps.filter((step) => step.anchors.length > 0 && !onScreen(step));
  }

  stop(): void {
    this.at = null;
  }

  private isShown(step: TourStep, onScreen: OnScreen): boolean {
    return step.whenMissing === 'explain' || step.anchors.length === 0 || onScreen(step);
  }

  private find(from: number, direction: 1 | -1, onScreen: OnScreen): number | null {
    for (let index = from; index >= 0 && index < this.steps.length; index += direction) {
      const step = this.steps[index];
      if (step && this.isShown(step, onScreen)) return index;
    }
    return null;
  }
}
