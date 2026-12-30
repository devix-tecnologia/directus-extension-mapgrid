// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AppSidebar, SIDEBAR_COLLAPSED_KEY } from './app-sidebar';

describe('AppSidebar — collapsing the right sidebar of the Directus app', () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => vi.restoreAllMocks());

  it('keeps it collapsed for the next pages, where Directus reads it', () => {
    new AppSidebar(null).collapse();

    expect(localStorage.getItem(SIDEBAR_COLLAPSED_KEY)).toBe('true');
  });

  it('tells the app that is already open, as another tab would', () => {
    const heard: StorageEvent[] = [];
    const listen = (event: StorageEvent): void => {
      heard.push(event);
    };
    window.addEventListener('storage', listen);

    new AppSidebar(null).collapse();
    window.removeEventListener('storage', listen);

    expect(heard).toHaveLength(1);
    expect(heard[0]?.key).toBe(SIDEBAR_COLLAPSED_KEY);
    expect(heard[0]?.newValue).toBe('true');
    expect(heard[0]?.storageArea).toBe(localStorage);
  });

  it('closes it through the app store of the versions that keep it there', () => {
    const store = { sidebarOpen: true };

    new AppSidebar(store).collapse();

    expect(store.sidebarOpen).toBe(false);
  });

  it('adds nothing to an app store that does not keep the sidebar', () => {
    const store = {};

    new AppSidebar(store).collapse();

    expect(store).toEqual({});
  });

  it('leaves the sidebar as it is when the browser refuses to store', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('refused');
    });

    expect(() => new AppSidebar(null).collapse()).not.toThrow();
  });
});
