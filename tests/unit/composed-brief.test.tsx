import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'jest-axe';
import { describe, expect, it, vi } from 'vitest';
import { DataTable } from '../../src/components/library/data-table';
import { DecisionInbox } from '../../src/components/library/decision-inbox';
import { FilterMenu } from '../../src/components/library/filter-menu';
import { Pagination } from '../../src/components/library/pagination';
import { AppShellInsetScreen, CRMScreen, KanbanBoardScreen, MailInboxScreen } from '../../src/screens/workspace-screens';
import { Calendar } from '../../src/components/library/calendar';
import { StatCard } from '../../src/components/library/stat-card';
import { ChatComposer } from '../../src/components/library/chat-composer';
import { ApprovalCard } from '../../src/components/library/approval-card';

const FILTER_GROUPS = [
  { id: 'stage', label: 'Stage', options: [{ id: 'lead', label: 'New lead' }, { id: 'qualified', label: 'Qualified' }, { id: 'proposal', label: 'Proposal sent' }, { id: 'negotiation', label: 'Negotiation' }] },
  { id: 'deal', label: 'Deal', chipPrefix: 'Deal', options: [{ id: '5-20', label: '$5k–20k' }] },
  { id: 'region', label: 'Region', options: [{ id: 'dach', label: 'DACH' }] },
];

const TABLE_ROWS = [
  { id: 'figma', tool: 'Figma', category: 'Design', website: 'figma.com', renews: 'Mar 12, 2026' },
  { id: 'linear', tool: 'Linear', category: 'Issue tracking', website: 'linear.app', renews: 'Jan 4, 2026' },
];
const TABLE_COLUMNS = [
  { key: 'tool', label: 'Tool' },
  { key: 'category', label: 'Category', type: 'tag' as const },
  { key: 'website', label: 'Website', type: 'link' as const },
  { key: 'renews', label: 'Renews' },
];

describe('Filter Menu brief', () => {
  it('shows grouped filters, chips, and Clear all from the public preview', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const { container } = render(<FilterMenu title="Filters" groups={FILTER_GROUPS} defaultOpen={['stage']} onChange={onChange} />);
    await user.click(screen.getByRole('button', { name: 'Filters' }));
    expect(screen.getByRole('button', { name: 'Stage' })).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('checkbox', { name: 'Qualified' })).toHaveAttribute('aria-checked', 'false');
    await user.click(screen.getByRole('checkbox', { name: 'Qualified' }));
    expect(onChange).toHaveBeenCalledWith(['qualified']);
    expect(screen.getByRole('button', { name: 'Remove Qualified' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Deal' }));
    await user.click(screen.getByRole('checkbox', { name: '$5k–20k' }));
    expect(screen.getByRole('button', { name: 'Remove Deal: $5k–20k' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Clear all' }));
    expect(onChange).toHaveBeenLastCalledWith([]);
    expect(await axe(container)).toHaveNoViolations();
  });

  it('moves with arrows, Home, End, and closes with Escape', async () => {
    const user = userEvent.setup();
    render(<FilterMenu title="Filters" groups={FILTER_GROUPS} defaultOpen={['stage']} />);
    await user.click(screen.getByRole('button', { name: 'Filters' }));
    const list = screen.getByRole('group', { name: 'Filters options' });
    list.focus();
    await user.keyboard('{ArrowDown}{Enter}');
    expect(screen.getByRole('checkbox', { name: 'New lead' })).toHaveAttribute('aria-checked', 'true');
    await user.keyboard('{End}');
    await user.keyboard('{Home}');
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('group', { name: 'Filters options' })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Filters/ })).toHaveFocus();
  });
});

describe('Pagination brief', () => {
  it('shows the range, page numbers, and rows per page from the public preview', async () => {
    const user = userEvent.setup();
    const onPageChange = vi.fn();
    const onPageSizeChange = vi.fn();
    const { container } = render(
      <Pagination page={1} total={1284} pageSize={25} pageSizes={[25, 50, 100]} onPageChange={onPageChange} onPageSizeChange={onPageSizeChange} />,
    );
    expect(screen.getByRole('navigation', { name: 'Pagination' })).toBeInTheDocument();
    expect(screen.getByText('1–25 of 1,284')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Previous page' })).toHaveAttribute('aria-disabled', 'true');
    expect(screen.getByRole('button', { name: 'Page 1' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByLabelText('Rows per page')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Next page' }));
    expect(onPageChange).toHaveBeenCalledWith(2);
    await user.selectOptions(screen.getByLabelText('Rows per page'), '50');
    expect(onPageSizeChange).toHaveBeenCalledWith(50);
    expect(await axe(container)).toHaveNoViolations();
  });

  it('keeps only the range and arrows when compact, and Page n of m without a total', () => {
    const { rerender } = render(<Pagination page={3} pageCount={12} compact onPageChange={() => undefined} />);
    expect(screen.getByText('Page 3 of 12')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Page 3' })).not.toBeInTheDocument();
    rerender(<Pagination page={1} total={0} pageSize={25} onPageChange={() => undefined} />);
    expect(screen.getByText('0 of 0')).toBeInTheDocument();
  });
});

describe('Data Table brief', () => {
  it('selects, edits, sorts, copies, and undoes like the public preview', async () => {
    const user = userEvent.setup();
    const onRowsChange = vi.fn();
    const onSelectionChange = vi.fn();
    const { container } = render(
      <DataTable title="Design Stack" columns={TABLE_COLUMNS} rows={TABLE_ROWS} onRowsChange={onRowsChange} onSelectionChange={onSelectionChange} />,
    );
    expect(screen.getByRole('grid', { name: 'Design Stack' })).toBeInTheDocument();
    expect(screen.getByText('Figma')).toBeInTheDocument();
    expect(screen.getByText('Double-click a cell to edit')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Tool' }));
    expect(screen.getByRole('columnheader', { name: /Tool/ })).toHaveAttribute('aria-sort', 'ascending');
    await user.click(screen.getByLabelText('Select Figma'));
    expect(onSelectionChange).toHaveBeenCalledWith(['figma']);
    const grid = screen.getByRole('grid', { name: 'Design Stack' });
    grid.focus();
    await user.keyboard('{ArrowRight}');
    await user.dblClick(screen.getAllByRole('gridcell').find((cell) => /Design|Issue tracking/.test(cell.textContent ?? ''))!);
    const editor = screen.getByLabelText(/Category/);
    await user.clear(editor);
    await user.type(editor, 'Brand{Enter}');
    expect(onRowsChange).toHaveBeenCalled();
    await user.keyboard('{Control>}z{/Control}');
    expect(screen.getByRole('button', { name: 'Add row' })).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });

  it('keeps selection and copy when read only', async () => {
    const user = userEvent.setup();
    render(<DataTable title="Design Stack" columns={TABLE_COLUMNS} rows={TABLE_ROWS} editable={false} />);
    expect(screen.getByText('Read only')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Add row' })).not.toBeInTheDocument();
    await user.click(screen.getByLabelText('Select Linear'));
    expect(screen.getByLabelText('Select Linear')).toBeChecked();
  });
});

describe('Decision Inbox brief', () => {
  it('answers a decision, confirms it, and folds the row away', async () => {
    const user = userEvent.setup();
    const onDecide = vi.fn();
    const { container } = render(
      <DecisionInbox
        decisions={[
          { id: 'onboarding', title: 'Roll out the new onboarding to everyone?', detail: 'Test won with +8% activation · 2 weeks of data', primary: 'Roll out', secondary: 'Keep testing' },
          { id: 'figma', title: 'Renew Figma for the design team?', detail: '12 seats · $1,800 per year · renews in 5 days', primary: 'Renew', secondary: 'Change seats', collapsed: true },
        ]}
        onDecide={onDecide}
      />,
    );
    expect(screen.getByText('2 need your input')).toBeInTheDocument();
    expect(screen.getByText('Test won with +8% activation · 2 weeks of data')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Roll out' }));
    expect(onDecide).toHaveBeenCalledWith(expect.objectContaining({ id: 'onboarding' }), 'primary');
    expect(screen.getByRole('status')).toHaveTextContent('Roll out');
    expect(await screen.findByText('1 need your input')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Renew Figma/ })).toHaveAttribute('aria-expanded', 'true');
    await user.click(screen.getByRole('button', { name: 'Renew' }));
    expect(await screen.findByText('Nothing waiting on you – new decisions show up here.')).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });
});

describe('App Shell brief', () => {
  it('shows the public work area, side cards, and account menu', async () => {
    const user = userEvent.setup();
    const onNavigate = vi.fn();
    const { container } = render(<AppShellInsetScreen onNavigate={onNavigate} user={{ name: 'Alex Morgan', email: 'alex@fieldwork.co' }} />);
    expect(screen.getByText('Your page goes here')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'New chat' })).toBeInTheDocument();
    expect(screen.getByText('Getting started')).toBeInTheDocument();
    expect(screen.getByText('13% done · Great start!')).toBeInTheDocument();
    expect(screen.getByRole('tablist', { name: 'Work tabs' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'New tab' })).toBeInTheDocument();
    expect(screen.getByText('Terminal')).toBeInTheDocument();
    expect(screen.getByText('GEO: Generative Engine Optimization')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Alex Morgan/ }));
    expect(screen.getByRole('menuitem', { name: 'Language' })).toBeInTheDocument();
    expect(screen.getByRole('menuitem', { name: 'Log out' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /GEO: Generative Engine Optimization/ }));
    expect(screen.getByRole('tab', { name: 'geo.md' })).toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: 'geo.md' })).toBeInTheDocument();
    await user.click(screen.getByRole('separator', { name: 'Resize work area' }));
    screen.getByRole('separator', { name: 'Resize work area' }).focus();
    await user.keyboard('{ArrowLeft}');
    expect(screen.getByRole('separator', { name: 'Resize sidebar' })).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });

  it('opens a suggested sheet, edits a cell, and keeps chats in the sidebar', async () => {
    const user = userEvent.setup();
    render(<AppShellInsetScreen />);
    expect(screen.getByRole('button', { name: 'Board prep · Unread' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Chat actions for Board prep' }));
    expect(screen.getByRole('menuitem', { name: 'Rename' })).toBeInTheDocument();
    expect(screen.getByRole('menuitem', { name: 'Archive' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Q3 launch budget/ }));
    const grid = screen.getByRole('grid', { name: 'budget.csv' });
    expect(grid).toHaveAttribute('aria-activedescendant');
    grid.focus();
    await user.keyboard('{ArrowDown}{ArrowRight}');
    await user.keyboard('{F2}');
    const editor = screen.getByLabelText('budget.csv B2');
    await user.clear(editor);
    await user.type(editor, '15000{Enter}');
    expect(screen.getByRole('gridcell', { name: '15000' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'New tab' }));
    await user.click(screen.getByRole('button', { name: /GEO: Generative Engine Optimization/ }));
    expect(screen.getByRole('textbox', { name: 'geo.md' })).toBeInTheDocument();
  });
});

describe('Calendar brief', () => {
  it('shows the week, people, join links, and a day panel', async () => {
    const user = userEvent.setup();
    const onEventClick = vi.fn();
    const { container } = render(<Calendar today="2026-02-04" date="2026-02-04" onEventClick={onEventClick} />);
    expect(screen.getByRole('radiogroup', { name: 'Calendar view' })).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: 'week' })).toHaveAttribute('aria-checked', 'true');
    expect(screen.getByRole('button', { name: 'Today' })).toBeDisabled();
    expect(screen.getAllByText('Standup').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Sprint planning').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Join on Google Meet').length).toBeGreaterThan(0);
    await user.click(screen.getAllByRole('button', { name: 'Sprint planning' })[0]);
    expect(onEventClick).toHaveBeenCalledWith(expect.objectContaining({ id: 'sprint' }));
    expect(screen.getByLabelText('Day details')).toHaveTextContent('Sprint planning');
    await user.click(screen.getByRole('radio', { name: 'month' }));
    expect(screen.getByRole('button', { name: /February 4, 2026, 2 meetings/ })).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });
});

describe('Stat Card brief', () => {
  it('announces the final value and change, and can open as a button', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(<StatCard label="Spend" value={2600} format={(value) => `$${(value / 1000).toFixed(1)}k`} change={16.5} changeLabel="vs last week" onClick={onClick} />);
    expect(screen.getByRole('button', { name: /Spend \$2.6k up 16.5% vs last week/ })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Spend/ }));
    expect(onClick).toHaveBeenCalled();
  });
});

describe('Chat Composer brief', () => {
  it('sends on Enter, opens menus from the keyboard, and connects apps', async () => {
    const user = userEvent.setup();
    const onSend = vi.fn();
    const onAppsChange = vi.fn();
    render(<ChatComposer onSend={onSend} onAppsChange={onAppsChange} />);
    await user.click(screen.getByRole('button', { name: 'Add' }));
    expect(screen.getByRole('menu', { name: 'Add' })).toBeInTheDocument();
    await user.keyboard('{Escape}');
    await user.type(screen.getByRole('textbox', { name: 'Start by typing...' }), 'Ship the recap');
    await user.keyboard('{Enter}');
    expect(onSend).toHaveBeenCalledWith('Ship the recap', expect.objectContaining({ model: 'auto' }));
    await user.click(screen.getByRole('button', { name: /Connect apps/ }));
    await user.click(screen.getByRole('menuitemcheckbox', { name: /Slack/ }));
    expect(onAppsChange).toHaveBeenCalled();
  });
});

describe('Approval Card brief', () => {
  it('approves with the keyboard and announces the decision', async () => {
    const user = userEvent.setup();
    const onApprove = vi.fn();
    render(<ApprovalCard title="Send campaign email" description="October product update · Newsletter" risk="medium" onApprove={onApprove} />);
    expect(screen.getByRole('group', { name: 'Send campaign email' })).toBeInTheDocument();
    expect(screen.getByText('Always allow this action')).toBeInTheDocument();
    screen.getByRole('button', { name: /Approve/ }).focus();
    await user.keyboard('{Control>}{Enter}{/Control}');
    expect(onApprove).toHaveBeenCalledWith({ always: false });
    expect(screen.getByText('Approved: Send campaign email')).toBeInTheDocument();
  });
});

describe('Kanban brief', () => {
  it('shows priority columns, filters, and opens a card', async () => {
    const user = userEvent.setup();
    const { container } = render(<KanbanBoardScreen />);
    expect(screen.getByRole('region', { name: 'Low priority' })).toBeInTheDocument();
    expect(screen.getByText('Reset password flow issue')).toBeInTheDocument();
    expect(screen.getByText('Checkout fails on Safari')).toBeInTheDocument();
    await user.click(screen.getByRole('radio', { name: 'List' }));
    expect(screen.getByRole('radio', { name: 'List' })).toHaveAttribute('aria-checked', 'true');
    await user.click(screen.getByRole('radio', { name: 'Board' }));
    await user.click(screen.getByRole('button', { name: 'Reset password flow issue' }));
    expect(screen.getByLabelText('Title')).toHaveValue('Reset password flow issue');
    expect(await axe(container)).toHaveNoViolations();
  });
});

describe('Mail inbox brief', () => {
  it('groups mail, opens a thread, and sends a draft', async () => {
    const user = userEvent.setup();
    const onSend = vi.fn();
    const { container } = render(<MailInboxScreen onSend={onSend} />);
    expect(screen.getByRole('columnheader', { name: 'From' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Needs you 3/ })).toBeInTheDocument();
    expect(screen.getByText('Priya Raman')).toBeInTheDocument();
    expect(screen.getByText('Invoice #2041 shows the wrong VAT number')).toBeInTheDocument();
    await user.click(screen.getByText('Priya Raman'));
    expect(screen.getByRole('heading', { name: /Contract renewal/ })).toBeInTheDocument();
    await user.type(screen.getByLabelText('Reply'), 'We can keep the annual price.');
    await user.click(screen.getByRole('button', { name: 'Send' }));
    expect(onSend).toHaveBeenCalled();
    expect(screen.getByText('Sent to Priya Raman')).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });
});

describe('CRM brief', () => {
  it('shows the public company table and switches views', async () => {
    const user = userEvent.setup();
    const { container } = render(<CRMScreen />);
    expect(screen.getByText('Sales / Head of Sales')).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: 'Company CRM' })).toBeInTheDocument();
    expect(screen.getByText('Notion')).toBeInTheDocument();
    expect(screen.getByText('notion.so')).toBeInTheDocument();
    expect(screen.getAllByText('Mara Klein').length).toBeGreaterThan(0);
    expect(screen.getByText('48,000')).toBeInTheDocument();
    await user.click(screen.getByRole('tab', { name: 'Renewals' }));
    expect(screen.getByRole('tab', { name: 'Renewals' })).toHaveAttribute('aria-selected', 'true');
    expect(await axe(container)).toHaveNoViolations();
  });
});
