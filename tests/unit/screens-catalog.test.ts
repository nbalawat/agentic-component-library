import { describe, expect, it } from 'vitest';
import { SCREEN_CATALOG, SCREEN_COUNT } from '../../src/screens/catalog';
import { SCREEN_VIEWS } from '../../src/screens/registry';

describe('screens catalog', () => {
  it('freezes 69 unique public screen names', () => {
    expect(SCREEN_COUNT).toBe(69);
    expect(new Set(SCREEN_CATALOG.map((item) => item.slug)).size).toBe(69);
    expect(SCREEN_CATALOG.map((item) => item.name)).toContain('AI Chat / Run');
    expect(SCREEN_CATALOG.map((item) => item.name)).toContain('Onboarding');
    expect(SCREEN_CATALOG.map((item) => item.name)).toContain('Settings / General');
  });

  it('registers a gallery view for every frozen slug', () => {
    for (const item of SCREEN_CATALOG) {
      expect(SCREEN_VIEWS[item.slug], item.slug).toEqual(expect.any(Function));
    }
  });
});
