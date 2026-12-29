/**
 * The height the layout takes: what is left of the viewport below where it
 * starts. Where it starts is not known at mount — the Directus shell lays its
 * panes out a frame later — so the surroundings are watched, not measured once.
 */
export interface IAvailableHeight {
  /** The height left below `top`, never under what a map and a grid need. */
  below(top: number, viewportHeight: number): number;
  /** Calls back whenever an ancestor of the element changes size; returns what stops it. */
  watch(element: Element, onChange: () => void): () => void;
}
