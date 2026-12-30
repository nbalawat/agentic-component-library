import { render } from '@testing-library/react';
import { axe } from 'jest-axe';
import { describe, expect, it } from 'vitest';
import { SCREEN_CATALOG } from '../../src/screens/catalog';
import { SCREEN_VIEWS } from '../../src/screens/registry';

describe('all screens accessibility', () => {
  for (const item of SCREEN_CATALOG) {
    it(`has no axe violations on ${item.name}`, async () => {
      const view = SCREEN_VIEWS[item.slug];
      const { container } = render(<>{view()}</>);
      expect(await axe(container)).toHaveNoViolations();
    });
  }
});
