import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'jest-axe';
import { describe, expect, it, vi } from 'vitest';
import { AgentOpsSidebar } from '../../src/blocks/agent-ops-sidebar';
import { RevenueChat } from '../../src/blocks/revenue-chat';
import { BLOCK_CASES } from '../helpers/block-fixtures';

function renderBlock(name: string) {
  return render(BLOCK_CASES.find((block) => block.name === name)!.render());
}

describe('keyboard tables from the blocks brief', () => {
  it('Agent Gallery arrows move the open panel and side panels are buttons', async () => {
    const user = userEvent.setup();
    renderBlock('Agent Gallery');
    const gallery = screen.getByRole('region', { name: 'Agents at work' });
    gallery.focus();
    const before = screen.getByRole('heading', { level: 3 }).textContent;
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('heading', { level: 3 }).textContent).not.toBe(before);
    expect(screen.getAllByRole('button', { name: /Show / }).length).toBeGreaterThan(0);
  });

  it('Agent Ops Sidebar Space pauses the focused switch', async () => {
    const user = userEvent.setup();
    const onToggleAgent = vi.fn();
    render(
      <AgentOpsSidebar
        workspace={{ name: 'Northwind Ops' }}
        agents={[{ id: 'qualifier', name: 'Lead qualifier', on: true, runs: 12 }]}
        onToggleAgent={onToggleAgent}
      />,
    );
    const toggle = screen.getByRole('switch', { name: 'Lead qualifier' });
    toggle.focus();
    expect(toggle).toBeChecked();
    await user.keyboard(' ');
    expect(onToggleAgent).toHaveBeenCalledWith('qualifier', false);
  });

  it('Invoice switch uses arrows, Home and End, and Space picks a credit line', async () => {
    const user = userEvent.setup();
    renderBlock('Invoice & Credit Note');
    screen.getByRole('tab', { name: 'Invoice' }).focus();
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('tab', { name: 'Credit note' })).toHaveAttribute('aria-selected', 'true');
    await user.keyboard('{Home}');
    expect(screen.getByRole('tab', { name: 'Invoice' })).toHaveAttribute('aria-selected', 'true');
    await user.keyboard('{End}');
    expect(screen.getByRole('tab', { name: 'Credit note' })).toHaveAttribute('aria-selected', 'true');
    const line = screen.getByRole('checkbox', { name: /Team seats/ });
    line.focus();
    await user.keyboard(' ');
    expect(line).toBeChecked();
  });

  it('Mission Control inbox opens with Enter and the filter is a named radio group', async () => {
    const user = userEvent.setup();
    renderBlock('Mission Control');
    expect(screen.getByRole('radiogroup', { name: 'Show agents' })).toBeInTheDocument();
    const card = screen.getByRole('button', { name: 'Open Rotate the API keys' });
    card.focus();
    await user.keyboard('{Enter}');
    expect(card).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('button', { name: 'Approve' })).toBeInTheDocument();
    expect(await axe(document.body)).toHaveNoViolations();
  });

  it('Mission Timeline inbox opens with Space', async () => {
    const user = userEvent.setup();
    renderBlock('Mission Timeline');
    const card = screen.getByRole('button', { name: /Open Refund/ });
    card.focus();
    await user.keyboard(' ');
    expect(card).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('button', { name: 'Retry' })).toBeInTheDocument();
  });

  it('Live Session arrows move agent tabs and Escape lets the pick go', async () => {
    const user = userEvent.setup();
    renderBlock('Live Session');
    screen.getByRole('tab', { name: 'Everyone' }).focus();
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('tab', { name: 'Researcher' })).toHaveAttribute('aria-selected', 'true');
    await user.keyboard('{Escape}');
    expect(screen.getByRole('tab', { name: 'Everyone' })).toHaveAttribute('aria-selected', 'true');
  });

  it('KPI Board opens the range menu from the keyboard and Escape closes it', async () => {
    const user = userEvent.setup();
    renderBlock('KPI Board');
    const picker = screen.getByRole('combobox', { name: 'Date range' });
    picker.focus();
    await user.keyboard('{Enter}');
    expect(screen.getByRole('listbox')).toBeInTheDocument();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });

  it('Metrics Dashboard KPI cards are tabs and arrows change the metric', async () => {
    const user = userEvent.setup();
    renderBlock('Metrics Dashboard');
    const revenue = screen.getByRole('tab', { name: /Revenue/ });
    revenue.focus();
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('tab', { name: /Orders/ })).toHaveAttribute('aria-selected', 'true');
  });

  it('Revenue Chat picks a bar with Enter and Escape closes the ask field', async () => {
    const user = userEvent.setup();
    render(
      <RevenueChat
        turns={[
          {
            role: 'assistant',
            text: 'Team grew fastest.',
            chart: { kind: 'split', groups: [{ name: 'Plans', parts: [{ name: 'Team', value: 46 }, { name: 'Pro', value: 31 }] }] },
            caption: 'Plan mix',
          },
        ]}
      />,
    );
    const bar = screen.getByRole('button', { name: 'Ask about Team' });
    bar.focus();
    await user.keyboard('{Enter}');
    expect(bar).toHaveAttribute('data-picked', 'true');
    expect(screen.getByRole('textbox', { name: 'Ask about Plan mix' })).toBeInTheDocument();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('textbox', { name: 'Ask about Plan mix' })).not.toBeInTheDocument();
  });

  it('Pricing Plans arrows switch billing', async () => {
    const user = userEvent.setup();
    renderBlock('Pricing Plans');
    screen.getByRole('radio', { name: 'Yearly' }).focus();
    await user.keyboard('{ArrowLeft}');
    expect(screen.getByRole('radio', { name: 'Monthly' })).toHaveAttribute('aria-checked', 'true');
  });

  it('Client Context Escape closes the client switcher', async () => {
    const user = userEvent.setup();
    renderBlock('Client Context');
    const switcher = screen.getByRole('button', { name: /Acme Corp|Switch client|Clients/ });
    await user.click(switcher);
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });
});
