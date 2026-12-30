import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { SCREEN_CATALOG } from '../../src/screens/catalog';
import { SCREEN_VIEWS } from '../../src/screens/registry';

describe('screens gallery views', () => {
  it('renders every frozen screen with fixture data', () => {
    for (const item of SCREEN_CATALOG) {
      const view = SCREEN_VIEWS[item.slug];
      expect(view, item.slug).toEqual(expect.any(Function));
      const { unmount } = render(<>{view()}</>);
      unmount();
    }
  });
});
