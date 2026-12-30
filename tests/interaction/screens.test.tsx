import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { AIChatAgentsScreen } from '../../src/screens/chat-screens';
import { OnboardingScreen } from '../../src/screens/onboarding-screens';
import { AIChatRunScreen } from '../../src/screens/run-screens';
import { SettingsGeneralScreen } from '../../src/screens/settings-screens';

describe('representative screens', () => {
  it('approves the waiting step on the agent run screen', async () => {
    const user = userEvent.setup();
    const onApprove = vi.fn();
    render(<AIChatRunScreen onApprove={onApprove} />);
    await user.click(screen.getByRole('button', { name: 'Approve' }));
    expect(onApprove).toHaveBeenCalledWith('approve');
    expect(screen.getByText('Nothing needs you.')).toBeInTheDocument();
    expect(screen.getByText(/Wait for approval/)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Approve' })).not.toBeInTheDocument();
  });

  it('sends a chat message from the agents chat screen', async () => {
    const user = userEvent.setup();
    const onSend = vi.fn();
    render(<AIChatAgentsScreen onSend={onSend} />);
    await user.type(screen.getByRole('textbox', { name: 'Start by typing...' }), 'Ship the memo{Enter}');
    expect(onSend).toHaveBeenCalledWith('Ship the memo');
  });

  it('saves workspace settings', async () => {
    const user = userEvent.setup();
    const onSave = vi.fn();
    render(<SettingsGeneralScreen onSave={onSave} />);
    await user.clear(screen.getByLabelText('Workspace name'));
    await user.type(screen.getByLabelText('Workspace name'), 'Northwind');
    await user.click(screen.getByRole('button', { name: 'Save workspace' }));
    expect(onSave).toHaveBeenCalledWith(expect.objectContaining({ name: 'Northwind' }));
  });

  it('continues onboarding from the tools step', async () => {
    const user = userEvent.setup();
    render(<OnboardingScreen defaultStep={2} />);
    expect(screen.getByRole('button', { name: 'Tools' })).toHaveAttribute('aria-current', 'step');
    await user.click(screen.getByRole('button', { name: 'Continue' }));
    expect(screen.getByLabelText('Invites')).toBeInTheDocument();
  });
});
