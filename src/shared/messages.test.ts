import { describe, expect, it } from 'vitest';
import { MESSAGES, type MessageLocale } from './messages';

/**
 * One locale's strings, indexed by loose key. `Object.entries` hands back the
 * key as `string`, and widening here avoids re-asserting it on every read.
 */
const textsOf = (locale: MessageLocale): Record<string, string> => MESSAGES[locale];

describe('MESSAGES — pt-BR has to keep up with en-US', () => {
  const englishKeys = Object.keys(textsOf('en-US')).sort();
  const portugueseKeys = Object.keys(textsOf('pt-BR')).sort();

  it('translates exactly the same keys, so no string falls back to the wrong language', () => {
    expect(portugueseKeys).toEqual(englishKeys);
  });

  it('leaves no blank string, which would show as a missing label in the interface', () => {
    for (const locale of ['en-US', 'pt-BR'] as const) {
      for (const [key, value] of Object.entries(textsOf(locale))) {
        expect(value.trim(), `${locale}.${key}`).not.toBe('');
      }
    }
  });

  it('keeps the same parameters in both languages, or interpolation vanishes in translation', () => {
    const paramsOf = (text: string) => (text.match(/\{(\w+)\}/g) ?? []).sort();

    for (const [key, english] of Object.entries(textsOf('en-US'))) {
      const portuguese = textsOf('pt-BR')[key];
      expect(portuguese, key).toBeDefined();
      expect(paramsOf(portuguese ?? ''), key).toEqual(paramsOf(english));
    }
  });
});

describe('the tour texts', () => {
  const tourTexts = (locale: keyof typeof MESSAGES): string =>
    Object.entries(MESSAGES[locale])
      .filter(([key]) => key.startsWith('tour'))
      .map(([, text]) => text)
      .join(' ')
      .toLowerCase();

  it('name no field a collection may not have', () => {
    for (const field of ['municipality', 'neighbourhood', 'address', 'status']) {
      expect(tourTexts('en-US')).not.toContain(field);
    }
    for (const field of ['município', 'bairro', 'endereço', 'status']) {
      expect(tourTexts('pt-BR')).not.toContain(field);
    }
  });

  it('do not promise a shared bookmark from the icon, which only makes a personal one', () => {
    expect(MESSAGES['en-US'].tourBookmarkBody).toContain('for you only');
    expect(MESSAGES['en-US'].tourBookmarkBody).toContain('administrator');
    expect(MESSAGES['pt-BR'].tourBookmarkBody).toContain('só para você');
    expect(MESSAGES['pt-BR'].tourBookmarkBody).toContain('administrador');
    expect(MESSAGES['en-US'].tourOptionsBody).not.toContain('share');
    expect(MESSAGES['pt-BR'].tourOptionsBody).not.toContain('compartilhar');
  });
});
