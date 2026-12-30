/** The Directus app store before the sidebar had a storage of its own. */
export interface AppStoreWithSidebar {
  sidebarOpen?: boolean;
}

/** The right sidebar of the Directus app. */
export interface IAppSidebar {
  collapse(): void;
}
