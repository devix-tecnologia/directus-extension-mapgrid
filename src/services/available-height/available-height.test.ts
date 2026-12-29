// @vitest-environment happy-dom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AvailableHeight, MIN_LAYOUT_HEIGHT } from './available-height';

const height = new AvailableHeight();

class FakeResizeObserver {
  static instances: FakeResizeObserver[] = [];
  observed: Element[] = [];
  disconnected = false;
  constructor(readonly callback: () => void) {
    FakeResizeObserver.instances.push(this);
  }
  observe(element: Element): void {
    this.observed.push(element);
  }
  disconnect(): void {
    this.disconnected = true;
  }
}

const nested = (): { outer: HTMLElement; inner: HTMLElement; element: HTMLElement } => {
  const outer = document.createElement('section');
  const inner = document.createElement('main');
  const element = document.createElement('div');
  outer.append(inner);
  inner.append(element);
  return { outer, inner, element };
};

afterEach(() => {
  FakeResizeObserver.instances = [];
  vi.unstubAllGlobals();
});

describe('AvailableHeight', () => {
  it('takes all that is left of the viewport below where the layout starts', () => {
    expect(height.below(60, 1050)).toBe(990);
    expect(height.below(60.4, 1050)).toBe(990);
  });

  it('never goes under what a map and a grid need', () => {
    expect(height.below(900, 1050)).toBe(MIN_LAYOUT_HEIGHT);
    expect(height.below(2000, 1050)).toBe(MIN_LAYOUT_HEIGHT);
  });

  it('calls back when any ancestor changes size, which is how the start moves', () => {
    vi.stubGlobal('ResizeObserver', FakeResizeObserver);
    const { outer, inner, element } = nested();
    const onChange = vi.fn();

    height.watch(element, onChange);
    const [observer] = FakeResizeObserver.instances;
    observer?.callback();

    expect(observer?.observed).toEqual([inner, outer]);
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it('stops watching when asked', () => {
    vi.stubGlobal('ResizeObserver', FakeResizeObserver);
    const stop = height.watch(nested().element, vi.fn());

    stop();

    expect(FakeResizeObserver.instances[0]?.disconnected).toBe(true);
  });

  it('watches nothing where the browser has no ResizeObserver', () => {
    vi.stubGlobal('ResizeObserver', undefined);
    expect(() => height.watch(nested().element, vi.fn())()).not.toThrow();
  });
});
