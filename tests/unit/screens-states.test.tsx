import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { SCREEN_CATALOG } from '../../src/screens/catalog';
import { SCREEN_VIEWS } from '../../src/screens/registry';
import { LOADING_EMPTY_SLUGS, SCREEN_COMPONENTS } from '../helpers/screens';
import { AccountsDatabaseScreen } from '../../src/screens/workspace-screens';

describe('screen states', () => {
  it('keeps a heading and a main landmark on every screen', () => {
    for (const item of SCREEN_CATALOG) {
      const { unmount } = render(<>{SCREEN_VIEWS[item.slug]()}</>);
      expect(screen.getAllByRole('heading').length, item.slug).toBeGreaterThan(0);
      expect(screen.getByRole('main'), item.slug).toBeInTheDocument();
      expect(screen.getByRole('navigation', { name: 'Workspace' }), item.slug).toBeInTheDocument();
      unmount();
    }
  });

  it('shows loading placeholders for screens that accept loading', () => {
    for (const slug of LOADING_EMPTY_SLUGS) {
      const Screen = SCREEN_COMPONENTS[slug];
      const { unmount } = render(<Screen loading />);
      expect(screen.getByLabelText(/Loading/i), slug).toBeInTheDocument();
      unmount();
    }
  });

  it('shows an empty state for screens that accept empty', () => {
    for (const slug of LOADING_EMPTY_SLUGS) {
      const Screen = SCREEN_COMPONENTS[slug];
      const { container, unmount } = render(<Screen empty />);
      expect(container.textContent, slug).toMatch(/yet|empty|selected|prompt|conversation|activity|progress|revenue|spend|workflow|accounts|agents|tasks|runs|catches|board|incident|memories|usage|apps|releases|scheduled|skills|step|tools|handoffs|chats|connection|figures|companies|evals|folders|meetings|pull requests|Connect|Start the run|Inbox zero|Nothing/i);
      unmount();
    }
  });

  it('renders library summaries with real punctuation on composed screens', () => {
    const { container } = render(<AccountsDatabaseScreen />);
    expect(container.textContent).not.toMatch(/\\u2013|\\u2026/);
    expect(container.textContent).toMatch(/1–12 of 12/);
    expect(container.textContent).toMatch(/Page 1 of 1/);
  });

  it('does not show catalog marketing copy on composed screens', () => {
    for (const item of SCREEN_CATALOG) {
      const { container, unmount } = render(<>{SCREEN_VIEWS[item.slug]()}</>);
      expect(container.textContent, item.slug).not.toMatch(/AI edits to prose|Pages of a long list|The chart on its own|One number with its label|Where the time and money/);
      unmount();
    }
  });
});
