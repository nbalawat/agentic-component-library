import { render } from '@testing-library/react';
import { axe } from 'jest-axe';
import { describe, expect, it } from 'vitest';
import { BLOCK_CASES } from '../helpers/block-fixtures';

describe('block accessibility', () => {
  it.each(BLOCK_CASES)('$name has no axe violations', async ({ render: renderBlock }) => {
    const { container } = render(renderBlock());
    expect(await axe(container)).toHaveNoViolations();
  });
});
