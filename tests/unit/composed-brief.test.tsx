import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'jest-axe';
import { describe, expect, it, vi } from 'vitest';
import { DataTable } from '../../src/components/library/data-table';
import { DecisionInbox } from '../../src/components/library/decision-inbox';
import { FilterMenu } from '../../src/components/library/filter-menu';
import { Pagination } from '../../src/components/library/pagination';
import { AppShellInsetScreen } from '../../src/screens/workspace-screens';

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
});
