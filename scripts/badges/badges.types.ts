/** One badge: a grey label on the left and a coloured value on the right. */
export interface Badge {
  /** The file name, without extension: `version`. */
  name: string;
  label: string;
  value: string;
  /** The value's background, any CSS colour. */
  color: string;
}

/** What the badges read from `package.json`. */
export interface BadgeSource {
  version: string;
  license: string;
  /** The Directus range the extension declares, `^11.0.0`. */
  host: string;
  /** Whether the extension runs in the Directus sandbox. */
  sandboxed: boolean;
  /** The locales the interface is written in, `en-US`. */
  languages: readonly string[];
}

/**
 * The README's badges as files of the repository. The Directus Marketplace
 * only loads images from the app itself and from raw.githubusercontent.com, so
 * a badge served by another host shows broken there.
 */
export interface IBadges {
  /** The badges of a release, in the README's order. */
  of(source: BadgeSource): Badge[];
  /** The badge drawn as an SVG document. */
  svg(badge: Badge): string;
}
