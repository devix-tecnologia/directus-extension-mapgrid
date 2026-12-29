import type { IAvailableHeight } from './available-height.types';

export const MIN_LAYOUT_HEIGHT = 320;

export class AvailableHeight implements IAvailableHeight {
  below(top: number, viewportHeight: number): number {
    return Math.max(MIN_LAYOUT_HEIGHT, Math.round(viewportHeight - top));
  }

  watch(element: Element, onChange: () => void): () => void {
    if (typeof ResizeObserver === 'undefined') return () => undefined;
    const observer = new ResizeObserver(() => onChange());
    for (let ancestor = element.parentElement; ancestor; ancestor = ancestor.parentElement) {
      observer.observe(ancestor);
    }
    return () => observer.disconnect();
  }
}
