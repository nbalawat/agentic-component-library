import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { SCREEN_CATALOG } from '../../src/screens/catalog';
import { SCREEN_VIEWS } from '../../src/screens/registry';
import { AgentActivityScreen, AgentAgentsScreen, AgentInboxScreen } from '../../src/screens/agent-screens';
import { AIChatDoubleSidebarScreen } from '../../src/screens/chat-screens';
import { AgentOrchestrationScreen, AIChatRunScreen } from '../../src/screens/run-screens';
import { AccountsDatabaseScreen } from '../../src/screens/workspace-screens';
import { orchestrationAgents } from '../../src/screens/fixtures';

describe('screen keyboard', () => {
  it('moves focus into every screen with Tab', async () => {
    const user = userEvent.setup();
    for (const item of SCREEN_CATALOG) {
      const { unmount } = render(<>{SCREEN_VIEWS[item.slug]()}</>);
      await user.tab();
      expect(document.activeElement, item.slug).not.toBe(document.body);
      expect(document.activeElement?.tagName, item.slug).toMatch(/BUTTON|A|INPUT|TEXTAREA|SELECT/);
      unmount();
    }
  });

  it('approves and denies the waiting run from the keyboard', async () => {
    const user = userEvent.setup();
    const onApprove = vi.fn();
    const onDeny = vi.fn();
    const { unmount } = render(<AIChatRunScreen onApprove={onApprove} onDeny={onDeny} />);
    await user.keyboard('{Control>}{Enter}{/Control}');
    expect(onApprove).toHaveBeenCalledWith('approve');
    unmount();
    render(<AIChatRunScreen onApprove={onApprove} onDeny={onDeny} />);
    await user.keyboard('{Escape}');
    expect(onDeny).toHaveBeenCalledWith('approve');
  });

  it('walks accounts with arrows, Home, End, and Enter', async () => {
    const user = userEvent.setup();
    const onOpen = vi.fn();
    render(<AccountsDatabaseScreen onOpen={onOpen} />);
    const rows = screen.getByLabelText('Account rows');
    rows.focus();
    await user.keyboard('{ArrowDown}{Enter}');
    expect(onOpen).toHaveBeenCalledWith(expect.objectContaining({ name: 'Bluepeak' }));
    await user.keyboard('{End}{Enter}');
    expect(onOpen).toHaveBeenCalledWith(expect.objectContaining({ name: 'Sundial Energy' }));
    await user.keyboard('{Home}{Enter}');
    expect(onOpen).toHaveBeenCalledWith(expect.objectContaining({ name: 'Halcyon AI' }));
  });

  it('searches, filters, and undoes activity from the keyboard', async () => {
    const user = userEvent.setup();
    const onUndo = vi.fn();
    render(<AgentActivityScreen onUndo={onUndo} />);
    await user.keyboard('/');
    expect(screen.getByLabelText('Search activity')).toHaveFocus();
    await user.keyboard('memo{Escape}');
    expect(screen.getByLabelText('Search activity')).toHaveValue('');
    screen.getByLabelText('Activity steps').focus();
    await user.keyboard('j');
    expect(screen.getByRole('button', { name: /12:32 Refunded 38 € to Hannah Kim/ })).toHaveAttribute('aria-current', 'true');
    await user.keyboard('j');
    expect(screen.getByRole('button', { name: /12:06 Posted the staging link/ })).toHaveAttribute('aria-current', 'true');
    await user.keyboard('u');
    expect(onUndo).toHaveBeenCalledWith(expect.objectContaining({ id: 'a7' }));
  });

  it('moves agents with J and K', async () => {
    const user = userEvent.setup();
    render(<AgentAgentsScreen />);
    screen.getByLabelText('Agent cards').focus();
    await user.keyboard('j');
    expect(screen.getByText('Reviewer: Review PR #482')).toBeInTheDocument();
    await user.keyboard('k');
    expect(screen.getByText('Builder: Checking 48,210 rows')).toBeInTheDocument();
  });

  it('advances the inbox with J and Enter', async () => {
    const user = userEvent.setup();
    render(<AgentInboxScreen />);
    expect(screen.getAllByText('Which queue should the ingest service use?').length).toBeGreaterThan(0);
    await user.keyboard('j');
    expect(screen.getAllByText('Which empty state for the dashboard?').length).toBeGreaterThan(0);
    await user.keyboard('{Enter}');
    expect(screen.getAllByText('Send the weekly update to Northwind?').length).toBeGreaterThan(0);
  });

  it('closes the orchestration panel with Escape and moves run tabs with arrows', async () => {
    const user = userEvent.setup();
    render(<AgentOrchestrationScreen agents={orchestrationAgents} />);
    await user.click(screen.getByRole('treeitem', { name: 'Writer: Needs you' }));
    expect(screen.getByRole('heading', { name: 'Writer' })).toBeInTheDocument();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('heading', { name: 'Writer' })).not.toBeInTheDocument();
    screen.getByRole('tab', { name: 'Trace' }).focus();
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('tab', { name: 'Tokens & cost' })).toHaveAttribute('aria-selected', 'true');
  });

  it('focuses chat search with Control+K', async () => {
    const user = userEvent.setup();
    render(<AIChatDoubleSidebarScreen />);
    await user.keyboard('{Control>}k{/Control}');
    expect(screen.getByLabelText('Search chats')).toHaveFocus();
  });
});
