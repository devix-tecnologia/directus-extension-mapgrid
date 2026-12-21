import { describe, expect, it } from 'vitest';
import { Badges } from './badges.ts';

const badges = new Badges();

describe('Badges', () => {
  it('names the version, the Directus range, the sandbox, the languages and the license', () => {
    const drawn = badges.of({
      version: '2.1.0',
      license: 'MIT',
      host: '^11.0.0',
      sandboxed: true,
      languages: ['en-US', 'pt-BR'],
    });

    expect(drawn.map((badge) => [badge.name, badge.value])).toEqual([
      ['version', 'v2.1.0'],
      ['directus', '^11.0.0'],
      ['sandbox', 'enabled'],
      ['languages', 'en-US | pt-BR'],
      ['license', 'MIT'],
    ]);
  });

  it('draws a badge with its label and value, wide enough for both', () => {
    const svg = badges.svg({ name: 'version', label: 'npm', value: 'v2.1.0', color: '#007ec6' });

    expect(svg).toContain('>npm</text>');
    expect(svg).toContain('>v2.1.0</text>');
    expect(svg).toContain('width="84"');
  });

  it('escapes what would break the document', () => {
    const svg = badges.svg({ name: 'x', label: 'a<b', value: '"c"&d', color: '#000' });

    expect(svg).toContain('>a&lt;b</text>');
    expect(svg).toContain('>&quot;c&quot;&amp;d</text>');
  });
});
