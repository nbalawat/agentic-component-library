import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { SCREEN_CATALOG } from '../../src/screens/catalog';
import { SCREEN_VIEWS } from '../../src/screens/registry';

describe('screens reduced motion', () => {
  it('still renders every screen when motion is reduced', () => {
    window.matchMedia = ((query: string) => ({
      matches: query.includes('prefers-reduced-motion'),
      media: query,
      onchange: null,
      addListener: () => undefined,
      removeListener: () => undefined,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
      dispatchEvent: () => false,
    })) as typeof window.matchMedia;
    for (const item of SCREEN_CATALOG) {
      const { unmount } = render(<>{SCREEN_VIEWS[item.slug]()}</>);
      expect(screen.getByRole('heading', { level: 1 }), item.slug).toBeInTheDocument();
      unmount();
    }
  });
});
