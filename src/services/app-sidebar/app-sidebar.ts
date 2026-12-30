import type { AppStoreWithSidebar, IAppSidebar } from './app-sidebar.types';

export const SIDEBAR_COLLAPSED_KEY = 'sidebar-collapsed';

const COLLAPSED = 'true';

export class AppSidebar implements IAppSidebar {
  /** @param appStore where the versions without a sidebar storage keep it open */
  constructor(private readonly appStore: AppStoreWithSidebar | null) {}

  collapse(): void {
    if (this.appStore && 'sidebarOpen' in this.appStore) this.appStore.sidebarOpen = false;
    try {
      localStorage.setItem(SIDEBAR_COLLAPSED_KEY, COLLAPSED);
      // the browser only tells the other tabs; the app of this one listens for the same event
      window.dispatchEvent(
        new StorageEvent('storage', {
          key: SIDEBAR_COLLAPSED_KEY,
          newValue: COLLAPSED,
          storageArea: localStorage,
        })
      );
    } catch {
      // the sidebar stays as the person left it
    }
  }
}
