import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, vi } from 'vitest';
import { AgentGallery } from '../../src/blocks/agent-gallery';
import { KpiBoard } from '../../src/blocks/kpi-board';
import { PricingPlans } from '../../src/blocks/pricing-plans';
import { TrendChart } from '../../src/components/library/trend-chart';
import { ToolCallCard } from '../../src/components/library/tool-call-card';
import { Switch } from '../../src/components/library/switch';

export async function assertPropOutcome(subject: string, criterion: string) {
  const prop = criterion.match(/^`([^`]+)`/)?.[1];
  if (!prop) return false;

  if (prop === 'className') {
    const { container } = render(
      subject === 'Agent Gallery'
        ? <AgentGallery className="criterion-root" items={[{ id: 'a', name: 'Support', description: 'Answers', colors: ['#1d4ed8', '#93c5fd'] }]} />
        : subject === 'Pricing Plans'
          ? <PricingPlans className="criterion-root" plans={[{ id: 'team', name: 'Team', monthly: 24, yearly: 20, features: [] }]} />
          : <TrendChart className="criterion-root" label="Revenue trend" labels={['W1']} series={[{ name: 'Now', values: [1] }]} />,
    );
    if (['Agent Gallery', 'Pricing Plans', 'Trend Chart'].includes(subject)) {
      expect(container.querySelector('.criterion-root')).toBeTruthy();
      return true;
    }
    return false;
  }

  if (subject === 'Agent Gallery' && prop === 'title') {
    render(<AgentGallery title="Fleet gallery" items={[{ id: 'a', name: 'Support', description: 'Answers', colors: ['#1d4ed8', '#93c5fd'] }]} />);
    expect(screen.getByRole('heading', { name: 'Fleet gallery' })).toBeInTheDocument();
    return true;
  }
  if (subject === 'Agent Gallery' && prop === 'subtitle') {
    render(<AgentGallery subtitle="Pick a panel" items={[{ id: 'a', name: 'Support', description: 'Answers', colors: ['#1d4ed8', '#93c5fd'] }]} />);
    expect(screen.getByText('Pick a panel')).toBeInTheDocument();
    return true;
  }
  if (subject === 'Agent Gallery' && prop === 'defaultIndex') {
    render(<AgentGallery defaultIndex={1} items={[{ id: 'a', name: 'Support', description: 'Answers', colors: ['#1d4ed8', '#93c5fd'] }, { id: 'b', name: 'Research', description: 'Sources', colors: ['#0f766e', '#99f6e4'] }]} />);
    expect(screen.getByRole('heading', { name: 'Research' })).toBeInTheDocument();
    return true;
  }
  if (subject === 'KPI Board' && prop === 'onRangeChange') {
    const user = userEvent.setup();
    const onRangeChange = vi.fn();
    render(
      <KpiBoard
        title="This period"
        ranges={[{ id: '7d', label: 'Last 7 days' }, { id: '30d', label: 'Last 30 days' }]}
        defaultRange="30d"
        onRangeChange={onRangeChange}
        data={{
          '7d': { stats: [{ id: 'rev', label: 'Revenue', value: '$4k', change: 0.1 }], overview: { labels: ['Mon'], current: [3], previous: [2] }, focus: { label: 'Team', value: '12', series: [12] } },
          '30d': { stats: [{ id: 'rev', label: 'Revenue', value: '$128k', change: 0.12 }], overview: { labels: ['W1'], current: [28], previous: [24] }, focus: { label: 'Team', value: '512', series: [110] } },
        }}
      />,
    );
    await user.click(screen.getByRole('combobox', { name: 'Date range' }));
    await user.click(screen.getByRole('option', { name: 'Last 7 days' }));
    expect(onRangeChange).toHaveBeenCalledWith('7d');
    return true;
  }
  if (subject === 'KPI Board' && prop === 'title') {
    render(<KpiBoard title="Quarter" ranges={[{ id: '30d', label: 'Last 30 days' }]} data={{ '30d': { stats: [], overview: { labels: [], current: [], previous: [] }, focus: { label: 'Team', value: '1', series: [1] } } }} />);
    expect(screen.getByText('Quarter')).toBeInTheDocument();
    return true;
  }
  if (subject === 'Trend Chart' && prop === 'onIndexChange') {
    const user = userEvent.setup();
    const onIndexChange = vi.fn();
    render(<TrendChart label="Revenue trend" labels={['W1', 'W2']} series={[{ name: 'Now', values: [1, 2] }]} onIndexChange={onIndexChange} />);
    screen.getByRole('group', { name: /Revenue trend/ }).focus();
    await user.keyboard('{ArrowLeft}');
    expect(onIndexChange).toHaveBeenCalled();
    return true;
  }
  if (subject === 'Tool Call Card' && prop === 'onRetry') {
    const user = userEvent.setup();
    const onRetry = vi.fn();
    render(<ToolCallCard name="run_tests" status="error" error="failed" onRetry={onRetry} defaultOpen />);
    await user.click(screen.getByRole('button', { name: /Retry/ }));
    expect(onRetry).toHaveBeenCalled();
    return true;
  }
  if (subject === 'Switch' && prop === 'jest-axe') return false;
  if (subject === 'Pricing Plans' && prop === 'defaultBilling') {
    render(<PricingPlans defaultBilling="monthly" plans={[{ id: 'team', name: 'Team', monthly: 24, yearly: 20, features: [{ label: 'SSO', included: true }] }]} />);
    expect(screen.getByRole('radio', { name: 'Monthly' })).toHaveAttribute('aria-checked', 'true');
    return true;
  }
  return false;
}
