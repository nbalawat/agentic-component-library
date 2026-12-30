import { render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { LogoMarquee } from '../../src/blocks/logo-marquee';
import { TestimonialWall } from '../../src/blocks/testimonial-wall';
import { BLOCK_CASES, setReducedMotion } from '../helpers/block-fixtures';

describe('blocks reduced motion', () => {
  it('shows a static wrapping Logo Marquee and reads each name once', async () => {
    setReducedMotion(true);
    render(<LogoMarquee labels="beside" logos={[{ name: 'Northwind', href: '#n' }, { name: 'Acme', href: '#a' }]} />);
    await waitFor(() => {
      expect(screen.getByRole('region', { name: 'Logos of companies using the product' })).toHaveAttribute('data-reduced-motion', 'true');
    });
    expect(screen.getAllByRole('link', { name: /Northwind/ })).toHaveLength(1);
    expect(document.querySelector('.animate-marquee')).toBeNull();
  });

  it('shows Testimonial Wall as a static masonry without copies', async () => {
    setReducedMotion(true);
    render(
      <TestimonialWall
        items={[
          { quote: 'One', name: 'Lena Hartmann' },
          { quote: 'Two', name: 'Jonas Weber' },
          { quote: 'Three', name: 'Priya Shah' },
        ]}
      />,
    );
    await waitFor(() => {
      expect(screen.getByRole('region', { name: 'What customers say' })).toHaveAttribute('data-reduced-motion', 'true');
    });
    expect(screen.getAllByText('One')).toHaveLength(1);
    expect(document.querySelector('.animate-marquee-y')).toBeNull();
  });

  it.each(BLOCK_CASES)('$name still renders when motion is reduced', async ({ name, render: renderBlock }) => {
    setReducedMotion(true);
    const { container } = render(renderBlock());
    expect(container).not.toBeEmptyDOMElement();
    expect(name).toBeTruthy();
  });
});
