import type { Badge, BadgeSource, IBadges } from './badges.types.ts';

const HEIGHT = 20;
const PADDING = 6;
const CHARACTER_WIDTH = 6.6;
const LABEL_COLOR = '#555';

const widthOf = (text: string): number => Math.round(text.length * CHARACTER_WIDTH + PADDING * 2);

const escaped = (text: string): string =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export class Badges implements IBadges {
  of(source: BadgeSource): Badge[] {
    return [
      { name: 'version', label: 'npm', value: `v${source.version}`, color: '#007ec6' },
      { name: 'directus', label: 'Directus', value: source.host, color: '#6644ff' },
      {
        name: 'sandbox',
        label: 'sandbox',
        value: source.sandboxed ? 'enabled' : 'disabled',
        color: source.sandboxed ? '#4c1' : '#9f9f9f',
      },
      {
        name: 'languages',
        label: 'languages',
        value: source.languages.join(' | '),
        color: '#007ec6',
      },
      { name: 'license', label: 'license', value: source.license, color: '#4c1' },
    ];
  }

  svg(badge: Badge): string {
    const label = widthOf(badge.label);
    const value = widthOf(badge.value);
    const total = label + value;
    const title = escaped(`${badge.label}: ${badge.value}`);
    return [
      `<svg xmlns="http://www.w3.org/2000/svg" width="${total}" height="${HEIGHT}" role="img" aria-label="${title}">`,
      `<title>${title}</title>`,
      `<clipPath id="r"><rect width="${total}" height="${HEIGHT}" rx="3"/></clipPath>`,
      `<g clip-path="url(#r)">`,
      `<rect width="${label}" height="${HEIGHT}" fill="${LABEL_COLOR}"/>`,
      `<rect x="${label}" width="${value}" height="${HEIGHT}" fill="${escaped(badge.color)}"/>`,
      `</g>`,
      `<g fill="#fff" text-anchor="middle" font-family="Verdana,Geneva,DejaVu Sans,sans-serif" font-size="11">`,
      `<text x="${label / 2}" y="14">${escaped(badge.label)}</text>`,
      `<text x="${label + value / 2}" y="14">${escaped(badge.value)}</text>`,
      `</g>`,
      `</svg>`,
      '',
    ].join('\n');
  }
}
