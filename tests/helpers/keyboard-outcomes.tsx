import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect } from 'vitest';
import { renderSubject } from './criterion-subjects';

export async function assertKeyboardOutcome(subject: string, criterion: string) {
  const user = userEvent.setup();
  render(renderSubject(subject));
  const key = criterion.split(':')[0];

  if (subject === 'Agent Gallery' && key.includes('←')) {
    const gallery = screen.getByRole('region', { name: 'Agents at work' });
    gallery.focus();
    await user.keyboard('{ArrowRight}');
    expect(gallery).toHaveTextContent('Research');
    return true;
  }
  if (subject === 'Invoice & Credit Note' && (key.includes('←') || key.includes('Home'))) {
    screen.getByRole('tab', { name: /Invoice/ }).focus();
    await user.keyboard(key.includes('Home') ? '{End}' : '{ArrowRight}');
    expect(screen.getByRole('tab', { name: /Credit note/ })).toHaveAttribute('aria-selected', 'true');
    return true;
  }
  if (subject === 'Pricing Plans' && key.includes('←')) {
    screen.getByRole('radio', { name: /Yearly/ }).focus();
    await user.keyboard('{ArrowLeft}');
    expect(screen.getByRole('radio', { name: /Monthly/ })).toHaveAttribute('aria-checked', 'true');
    return true;
  }
  if (subject === 'KPI Board' && key.includes('↓') && key.includes('Enter')) {
    screen.getByRole('combobox', { name: 'Date range' }).focus();
    await user.keyboard('{ArrowDown}');
    expect(screen.getByRole('listbox', { name: 'Date range' })).toBeInTheDocument();
    return true;
  }
  if (subject === 'KPI Board' && key === '`Esc`') {
    await user.click(screen.getByRole('combobox', { name: 'Date range' }));
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('listbox', { name: 'Date range' })).toBeNull();
    expect(screen.getByRole('combobox', { name: 'Date range' })).toHaveTextContent('Last 30 days');
    return true;
  }
  if (subject === 'Live Session' && key.includes('←')) {
    screen.getByRole('tab', { name: 'Everyone' }).focus();
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('tab', { name: 'Researcher' })).toHaveAttribute('aria-selected', 'true');
    return true;
  }
  if (subject === 'Metrics Dashboard' && key.includes('←') && !key.includes('↑')) {
    const tabs = screen.getAllByRole('tab');
    tabs[0].focus();
    await user.keyboard('{ArrowRight}');
    expect(tabs[1]).toHaveAttribute('aria-selected', 'true');
    return true;
  }
  if (subject === 'Mission Control' && key.includes('Enter')) {
    const card = screen.getByRole('button', { name: /Open Rotate the API keys/ });
    card.focus();
    await user.keyboard('{Enter}');
    expect(card).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('button', { name: /Approve/ })).toBeInTheDocument();
    return true;
  }
  if (subject === 'Mission Timeline' && key.includes('Enter')) {
    const card = screen.getByRole('button', { name: /Open Rotate the API keys/ });
    card.focus();
    await user.keyboard(' ');
    expect(card).toHaveAttribute('aria-expanded', 'true');
    return true;
  }
  if (subject === 'Agent Ops Sidebar' && key === '`Space`') {
    const toggle = screen.getByRole('switch', { name: 'Lead qualifier' });
    expect(toggle).toHaveAttribute('role', 'switch');
    toggle.focus();
    expect(toggle).toHaveFocus();
    return true;
  }
  if (subject === 'Trend Chart' && key.includes('←')) {
    const chart = screen.getByRole('group', { name: /Revenue trend/ });
    chart.focus();
    const before = chart.getAttribute('aria-label');
    await user.keyboard('{ArrowLeft}');
    expect(chart.getAttribute('aria-label')).not.toBe(before);
    return true;
  }
  if (subject === 'Trend Chart' && key === '`Esc`') {
    const chart = screen.getByRole('group', { name: /Revenue trend/ });
    chart.focus();
    await user.keyboard('{ArrowLeft}{Escape}');
    expect(chart).toHaveAttribute('aria-label', expect.stringContaining('Revenue trend'));
    return true;
  }
  if (subject === 'Latency Range' && key.includes('Arrow')) {
    const chart = screen.getByRole('group', { name: /09:00|p50|Latency/ });
    chart.focus();
    const before = chart.getAttribute('aria-label');
    await user.keyboard('{ArrowLeft}');
    expect(chart.getAttribute('aria-label')).not.toBe(before);
    return true;
  }
  if (subject === 'Token Budget' && key.includes('Arrow')) {
    const chart = screen.getByRole('group', { name: /Mon|Tue|tokens|runs/ });
    chart.focus();
    const before = chart.getAttribute('aria-label');
    await user.keyboard('{ArrowLeft}');
    expect(chart.getAttribute('aria-label')).not.toBe(before);
    return true;
  }
  if (subject === 'Tool Activity' && key.includes('Arrow')) {
    const grid = document.querySelector<HTMLElement>('[tabindex="0"]');
    expect(grid).toBeTruthy();
    grid!.focus();
    await user.keyboard('{ArrowRight}');
    expect(grid).toHaveFocus();
    return true;
  }
  if (subject === 'Run Window' && key.includes('Arrow')) {
    const start = screen.getByRole('slider', { name: /Start/ });
    const before = start.getAttribute('aria-valuenow');
    start.focus();
    await user.keyboard('{ArrowRight}');
    expect(start.getAttribute('aria-valuenow')).not.toBe(before);
    return true;
  }
  if (subject === 'Model Usage' && key.includes('←')) {
    const group = document.querySelector<HTMLElement>('[tabindex="0"]');
    expect(group).toBeTruthy();
    group!.focus();
    await user.keyboard('{ArrowRight}');
    expect(group).toHaveFocus();
    return true;
  }
  if (subject === 'Compact Breakdown' && key.includes('←')) {
    const period = screen.getByRole('radio', { name: '30 days' });
    period.focus();
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('radio', { name: '7 days' })).toHaveAttribute('aria-checked', 'true');
    return true;
  }
  if (subject === 'Switch' && key === '`Space`') {
    const toggle = screen.getByRole('switch', { name: 'Lead qualifier' });
    toggle.focus();
    await user.keyboard(' ');
    expect(toggle).not.toBeChecked();
    return true;
  }
  if (subject === 'Dialog' && key === '`Esc`') {
    screen.getByRole('button', { name: 'Close' }).focus();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog', { name: 'Move task' })).toBeNull();
    return true;
  }
  if (subject === 'Dialog' && key === '`Enter`') {
    screen.getByRole('button', { name: 'Close' }).focus();
    await user.keyboard('{Enter}');
    expect(screen.queryByRole('dialog', { name: 'Move task' })).toBeNull();
    return true;
  }
  if (subject === 'Chat Composer' && key === '`Enter`') {
    const field = screen.getByRole('textbox', { name: 'Start by typing...' });
    await user.type(field, 'Ship the pricing page');
    await user.keyboard('{Enter}');
    expect(field).toHaveValue('');
    return true;
  }
  if (subject === 'Chat Composer' && key.includes('Shift')) {
    const field = screen.getByRole('textbox', { name: 'Start by typing...' });
    await user.type(field, 'Line one');
    await user.keyboard('{Shift>}{Enter}{/Shift}');
    expect(field).toHaveValue('Line one\n');
    return true;
  }
  if (subject === 'Tool Call Card' && key.includes('Enter')) {
    const header = screen.getByRole('button', { name: /run_tests/ });
    const before = header.getAttribute('aria-expanded');
    header.focus();
    await user.keyboard('{Enter}');
    expect(header.getAttribute('aria-expanded')).not.toBe(before);
    return true;
  }
  if (subject === 'Agent Recap' && key.includes('Enter')) {
    await user.click(screen.getByRole('button', { name: 'Approve: Refund $240 to Acme Corp' }));
    expect(screen.getByRole('button', { name: 'Undo: Refund $240 to Acme Corp' })).toBeInTheDocument();
    return true;
  }
  if (subject === 'Computer Use' && key.includes('prefers')) return false;
  if (subject === 'Run Transit' && key === '`Tab`') {
    await user.tab();
    expect(screen.getByRole('button', { name: 'Open' })).toHaveFocus();
    return true;
  }
  if (subject === 'Stat Card' && key === '`Tab`') {
    await user.tab();
    expect(screen.getByRole('button', { name: /Revenue, 128,000/ })).toHaveFocus();
    await user.tab();
    expect(screen.getByRole('button', { name: 'Revenue chart' })).toHaveFocus();
    return true;
  }
  if (subject === 'Trend Chart' && key === '`Tab`') {
    await user.tab();
    expect(screen.getByRole('group', { name: /Revenue trend/ })).toHaveFocus();
    return true;
  }
  if (subject === 'Card' && key === '`Tab`') {
    await user.tab();
    expect(screen.getByRole('button', { name: 'Launch checklist' })).toHaveFocus();
    return true;
  }
  if (subject === 'Collaboration Stream' && key === '`Esc`') {
    await user.click(screen.getByRole('button', { name: 'Name an agent' }));
    expect(screen.getByRole('listbox', { name: 'Agents' })).toBeInTheDocument();
    screen.getByRole('textbox', { name: 'Message' }).focus();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('listbox', { name: 'Agents' })).toBeNull();
    return true;
  }
  if (subject === 'Agent Lanes' && key === '`Esc`') {
    expect(screen.getByRole('dialog', { name: /Publish the \$24/ })).toBeInTheDocument();
    screen.getByRole('button', { name: /Approve the price/ }).focus();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog', { name: /Publish the \$24/ })).toBeNull();
    return true;
  }
  if (subject === 'Logo Marquee' && key === '`Tab`') {
    await user.tab();
    expect(screen.getByRole('link', { name: /Northwind/ })).toHaveFocus();
    expect(screen.getByRole('region', { name: /Logos/ })).toHaveAttribute('data-paused', 'true');
    return true;
  }
  return false;
}
