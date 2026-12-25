import { describe, expect, it } from 'vitest';
import { SUPPORTED_LOCALES, translations } from './translations';

function collectLeafEntries(
  obj: Record<string, unknown>,
  prefix = '',
): Array<[string, unknown]> {
  const entries: Array<[string, unknown]> = [];
  for (const [key, value] of Object.entries(obj)) {
    const path = prefix ? `${prefix}.${key}` : key;
    if (value !== null && typeof value === 'object' && !Array.isArray(value)) {
      entries.push(...collectLeafEntries(value as Record<string, unknown>, path));
    } else {
      entries.push([path, value]);
    }
  }
  return entries;
}

describe('i18n translations', () => {
  it('contains identical key sets across pt-BR, en-US, and es-ES', () => {
    const baseEntries = collectLeafEntries(
      translations['pt-BR'] as unknown as Record<string, unknown>,
    );
    const baseKeys = baseEntries.map(([key]) => key).sort();

    for (const locale of SUPPORTED_LOCALES) {
      const localeEntries = collectLeafEntries(
        translations[locale] as unknown as Record<string, unknown>,
      );
      const localeKeys = localeEntries.map(([key]) => key).sort();
      expect(localeKeys).toEqual(baseKeys);
    }
  });

  it('has zero empty string values across all locales', () => {
    for (const locale of SUPPORTED_LOCALES) {
      const entries = collectLeafEntries(
        translations[locale] as unknown as Record<string, unknown>,
      );
      for (const [key, value] of entries) {
        expect(typeof value, `${locale}.${key} should be a string`).toBe('string');
        expect((value as string).trim().length, `${locale}.${key} should not be empty`).toBeGreaterThan(
          0,
        );
      }
    }
  });
});
