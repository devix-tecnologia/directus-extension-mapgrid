import type { Filter } from '@directus/types';

/** The query the layout hands Directus, as the preset keeps it. */
export interface LayoutQuery {
  /** The columns shown in the grid, in the same place the tabular layout uses. */
  fields?: string[];
  limit: number;
  filter?: Filter;
  page: number;
  search?: string;
  sort?: string[];
}
