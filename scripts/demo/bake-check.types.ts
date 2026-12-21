/** What a bake holds against what its database points to. */
export interface BakeComparison {
  /** Files the database points to that are not among the uploads: photos that would show broken. */
  missing: string[];
  /** Uploads no file of the database points to: leftovers of another bake. */
  extra: string[];
}

/**
 * Checks that the two demo images come from the same bake. The files'
 * records live in the database image and their bytes in the Directus image; a
 * database from one bake beside uploads from another shows every photo broken.
 */
export interface IBakeCheck {
  /** `expected` are the files the database points to; `present`, the uploads kept. */
  compare(expected: readonly string[], present: readonly string[]): BakeComparison;
  /** Whether the bake can go into the images. */
  passes(comparison: BakeComparison): boolean;
  /** What to tell whoever is building; empty when the bake passes. */
  report(comparison: BakeComparison): string;
  /** A name for the bake, the same for the same set of files: both images carry it. */
  idOf(expected: readonly string[]): string;
}
