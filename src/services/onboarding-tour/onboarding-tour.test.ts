import { describe, expect, it } from 'vitest';
import { OnboardingTour, TOUR_SCRIPTS, TOUR_STEPS } from './onboarding-tour';
import type { TourStep, TourStepId } from './onboarding-tour.types';

const STEPS: TourStep[] = (['map', 'grid', 'card', 'measure'] as TourStepId[]).map((id) => ({
  id,
  anchors: [`#${id}`],
  scope: 'layout',
  whenMissing: 'skip',
}));

const everything = (): boolean => true;
const without =
  (...missing: TourStepId[]) =>
  (step: TourStep): boolean =>
    !missing.includes(step.id);

describe('OnboardingTour — walking the steps', () => {
  it('starts at the first step and counts from one', () => {
    const position = new OnboardingTour(STEPS).start(everything);

    expect(position).toMatchObject({ step: { id: 'map' }, number: 1, total: 4 });
  });

  it('goes forward and back', () => {
    const tour = new OnboardingTour(STEPS);
    tour.start(everything);

    expect(tour.next(everything)?.step.id).toBe('grid');
    expect(tour.next(everything)?.step.id).toBe('card');
    expect(tour.previous(everything)?.step.id).toBe('grid');
  });

  it('stays on the first step when asked to go back from it', () => {
    const tour = new OnboardingTour(STEPS);
    tour.start(everything);

    expect(tour.previous(everything)?.step.id).toBe('map');
  });

  it('ends after the last step', () => {
    const tour = new OnboardingTour(STEPS);
    tour.start(everything);
    for (const _ of [1, 2, 3]) tour.next(everything);

    expect(tour.next(everything)).toBeNull();
    expect(tour.current(everything)).toBeNull();
  });
});

describe('OnboardingTour — what is not on screen', () => {
  it('skips a step whose element is missing, and leaves it out of the count', () => {
    const tour = new OnboardingTour(STEPS);
    const canShow = without('card');
    tour.start(canShow);
    tour.next(canShow);

    expect(tour.next(canShow)).toMatchObject({ step: { id: 'measure' }, number: 3, total: 3 });
  });

  it('starts at the first step it can show', () => {
    expect(new OnboardingTour(STEPS).start(without('map'))?.step.id).toBe('grid');
  });

  it('has nothing to show when no element is there', () => {
    expect(new OnboardingTour(STEPS).start(() => false)).toBeNull();
  });

  it('counts a step that appeared during the tour', () => {
    const tour = new OnboardingTour(STEPS);
    tour.start(without('card'));

    expect(tour.current(everything)?.total).toBe(4);
  });
});

describe('OnboardingTour — stopping', () => {
  it('shows nothing once stopped, and moves nowhere', () => {
    const tour = new OnboardingTour(STEPS);
    tour.start(everything);
    tour.stop();

    expect(tour.current(everything)).toBeNull();
    expect(tour.next(everything)).toBeNull();
  });
});

describe('OnboardingTour — a feature that is off', () => {
  const EXPLAINING: TourStep[] = STEPS.map((step) =>
    step.id === 'card' ? { ...step, whenMissing: 'explain' } : step
  );

  it('keeps the step, to explain it, and counts it', () => {
    const tour = new OnboardingTour(EXPLAINING);
    const onScreen = without('card');
    tour.start(onScreen);
    tour.next(onScreen);

    expect(tour.next(onScreen)).toMatchObject({
      step: { id: 'card' },
      number: 3,
      total: 4,
      explained: true,
    });
  });

  it('points at the feature, and explains nothing, when it is on screen', () => {
    const tour = new OnboardingTour(EXPLAINING);
    tour.start(everything);
    tour.next(everything);

    expect(tour.next(everything)).toMatchObject({ step: { id: 'card' }, explained: false });
  });

  it('shows in the middle, without explaining, a step that points at nothing', () => {
    const tour = new OnboardingTour([
      { id: 'options', anchors: [], scope: 'page', whenMissing: 'skip' },
    ]);

    expect(tour.start(() => false)).toMatchObject({ number: 1, total: 1, explained: false });
  });
});

describe('OnboardingTour — a tour left behind by the screen', () => {
  it('names the steps whose element is not there', () => {
    const tour = new OnboardingTour(STEPS);

    expect(tour.missing(without('card', 'measure')).map((step) => step.id)).toEqual([
      'card',
      'measure',
    ]);
    expect(tour.missing(everything)).toEqual([]);
  });
});

describe('OnboardingTour — the MapGrid scripts', () => {
  it('presents every feature once in each script', () => {
    for (const steps of Object.values(TOUR_SCRIPTS)) {
      const ids = steps.map((step) => step.id);
      expect(new Set(ids).size).toBe(ids.length);
    }
  });

  it('opens by itself with the script of whoever uses the layout', () => {
    expect(TOUR_STEPS).toBe(TOUR_SCRIPTS.use);
  });

  it('never skips in silence what the layout options turn on', () => {
    const turnedOn = [...TOUR_SCRIPTS.use, ...TOUR_SCRIPTS.adjust].filter((step) =>
      ['card', 'timeline', 'cardSetup', 'photo', 'clock', 'paths'].includes(step.id)
    );

    expect(turnedOn.every((step) => step.whenMissing === 'explain')).toBe(true);
  });
});
