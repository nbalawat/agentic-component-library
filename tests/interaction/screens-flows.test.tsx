import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ScreensGallery } from '../../src/pages/screens-gallery';
import { AgentInboxScreen, AgentSkillsScreen } from '../../src/screens/agent-screens';
import {
  AIChatAgentsScreen,
  AIChatOverviewScreen,
  AIChatSpendPlannerScreen,
  AIChatStartScreen,
} from '../../src/screens/chat-screens';
import { OnboardingBrandScreen, OnboardingReadyScreen, OnboardingScreen, OnboardingToneScreen } from '../../src/screens/onboarding-screens';
import { AgentOrchestrationScreen, AIChatAgentRunScreen, AIChatRunScreen } from '../../src/screens/run-screens';
import {
  SettingsGeneralScreen,
  SettingsModelsScreen,
  SettingsNotificationsScreen,
  SettingsPrivacyScreen,
  SettingsProfileScreen,
  SettingsSecurityScreen,
} from '../../src/screens/settings-screens';
import { AppShellInsetScreen, FoldersOverviewScreen } from '../../src/screens/workspace-screens';
import { orchestrationAgents } from '../../src/screens/fixtures';

describe('composed screen flows', () => {
  it('opens every catalog screen from the gallery', async () => {
    const user = userEvent.setup();
    render(<ScreensGallery />);
    expect(screen.getByText('69 screens')).toBeInTheDocument();
    for (const name of ['Agent / Orchestration', 'Settings / General', 'Onboarding', 'Accounts / Database', 'AI Chat / Run']) {
      await user.click(screen.getByRole('button', { name }));
      expect(screen.getAllByRole('heading', { name }).length).toBeGreaterThan(0);
    }
    await user.type(screen.getByLabelText('Search screens'), 'billing');
    await user.click(screen.getByRole('button', { name: 'Settings / Billing' }));
    expect(screen.getAllByRole('heading', { name: 'Settings / Billing' }).length).toBeGreaterThan(0);
  });

  it('stops a run, hides the work area, and collapses the sidebar', async () => {
    const user = userEvent.setup();
    const onStop = vi.fn();
    render(<AIChatRunScreen onStop={onStop} />);
    await user.click(screen.getByRole('button', { name: 'Stop run' }));
    expect(onStop).toHaveBeenCalled();
    await user.click(screen.getByRole('button', { name: 'Hide work area' }));
    expect(screen.queryByLabelText('Work area')).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Collapse sidebar' }));
    expect(screen.getByRole('button', { name: 'Open sidebar' })).toHaveAttribute('aria-expanded', 'false');
  });

  it('sends chat from agents, start, overview, and agent-run screens', async () => {
    const user = userEvent.setup();
    const onSend = vi.fn();
    const { unmount } = render(<AIChatAgentsScreen onSend={onSend} />);
    await user.type(screen.getByRole('textbox', { name: 'Start by typing...' }), 'Ship the memo{Enter}');
    expect(onSend).toHaveBeenCalledWith('Ship the memo');
    unmount();
    onSend.mockClear();
    const start = render(<AIChatStartScreen onSend={onSend} />);
    await user.click(screen.getByRole('button', { name: 'Draft the board memo' }));
    expect(onSend).toHaveBeenCalledWith('Draft the board memo');
    start.unmount();
    onSend.mockClear();
    const overview = render(<AIChatOverviewScreen onSend={onSend} />);
    await user.type(screen.getByRole('textbox', { name: 'Ask the workspace...' }), 'What ran today?{Enter}');
    expect(onSend).toHaveBeenCalledWith('What ran today?', expect.anything());
    overview.unmount();
    onSend.mockClear();
    render(<AIChatAgentRunScreen onSend={onSend} />);
    await user.type(screen.getByRole('textbox', { name: 'Start by typing...' }), 'Use the 12% source{Enter}');
    expect(onSend).toHaveBeenCalledWith('Use the 12% source', expect.anything());
  });

  it('selects an orchestration agent, pauses the run, and switches cost', async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    const onRunControl = vi.fn();
    render(<AgentOrchestrationScreen agents={orchestrationAgents} onSelect={onSelect} onRunControl={onRunControl} />);
    await user.click(screen.getByRole('treeitem', { name: 'Researcher: Done' }));
    expect(onSelect).toHaveBeenCalledWith(expect.objectContaining({ name: 'Researcher' }));
    await user.click(screen.getByRole('button', { name: 'Pause run' }));
    expect(onRunControl).toHaveBeenCalledWith('pause');
    await user.click(screen.getByRole('tab', { name: 'Tokens & cost' }));
    expect(screen.getByRole('tab', { name: 'Tokens & cost' })).toHaveAttribute('aria-selected', 'true');
  });

  it('gates workspace delete and announces a save', async () => {
    const user = userEvent.setup();
    const onSave = vi.fn();
    const onDelete = vi.fn();
    render(<SettingsGeneralScreen onSave={onSave} onDelete={onDelete} />);
    expect(screen.getByRole('button', { name: 'Delete workspace' })).toBeDisabled();
    await user.type(screen.getByLabelText('Type the workspace name to delete'), 'Acme');
    await user.click(screen.getByRole('button', { name: 'Delete workspace' }));
    expect(onDelete).toHaveBeenCalled();
    await user.click(screen.getByRole('button', { name: 'Save workspace' }));
    expect(screen.getByRole('status')).toHaveTextContent('Workspace saved');
  });

  it('walks onboarding through the last step and the brand, tone, and ready screens', async () => {
    const user = userEvent.setup();
    const onComplete = vi.fn();
    const { unmount } = render(<OnboardingScreen defaultStep={1} onComplete={onComplete} />);
    await user.click(screen.getByRole('button', { name: 'Continue' }));
    await user.click(screen.getByRole('button', { name: 'Continue' }));
    await user.click(screen.getByRole('button', { name: 'Continue' }));
    await user.click(screen.getByRole('button', { name: 'Create agent' }));
    expect(onComplete).toHaveBeenCalledWith(expect.objectContaining({ workspace: 'Acme', template: 'Research' }));
    unmount();
    const brand = render(<OnboardingBrandScreen />);
    await user.clear(screen.getByLabelText('Company name'));
    await user.type(screen.getByLabelText('Company name'), 'Northwind');
    expect(screen.getAllByText('Assistant card: Northwind').length).toBeGreaterThan(0);
    brand.unmount();
    const tone = render(<OnboardingToneScreen />);
    await user.selectOptions(screen.getByLabelText('Tone'), 'Direct');
    expect(screen.getByText(/direct tone/)).toBeInTheDocument();
    tone.unmount();
    const onNavigate = vi.fn();
    render(<OnboardingReadyScreen onNavigate={onNavigate} />);
    await user.click(screen.getByRole('button', { name: 'Open dashboard' }));
    expect(onNavigate).toHaveBeenCalledWith('Home');
  });

  it('toggles skills, folders, settings switches, inbox, spend, and the inset shell', async () => {
    const user = userEvent.setup();
    const skills = render(<AgentSkillsScreen />);
    await user.click(screen.getByRole('switch', { name: 'Enable Cite sources' }));
    expect(screen.getByRole('switch', { name: 'Enable Cite sources' })).toHaveAttribute('aria-checked', 'false');
    skills.unmount();
    const folders = render(<FoldersOverviewScreen />);
    await user.click(screen.getByRole('button', { name: 'List' }));
    expect(screen.getByRole('button', { name: 'List' })).toBeInTheDocument();
    folders.unmount();
    const models = render(<SettingsModelsScreen />);
    await user.click(screen.getByRole('switch', { name: 'Enable Opus' }));
    expect(screen.getByRole('switch', { name: 'Enable Opus' })).toHaveAttribute('aria-checked', 'false');
    models.unmount();
    const notes = render(<SettingsNotificationsScreen />);
    await user.click(screen.getByRole('switch', { name: 'Daily digest' }));
    expect(screen.getByRole('switch', { name: 'Daily digest' })).toHaveAttribute('aria-checked', 'false');
    notes.unmount();
    const privacy = render(<SettingsPrivacyScreen />);
    await user.click(screen.getByRole('switch', { name: 'Train on chats' }));
    expect(screen.getByRole('switch', { name: 'Train on chats' })).toHaveAttribute('aria-checked', 'true');
    privacy.unmount();
    const security = render(<SettingsSecurityScreen />);
    await user.click(screen.getByRole('switch', { name: 'Require SSO' }));
    expect(screen.getByRole('switch', { name: 'Require SSO' })).toHaveAttribute('aria-checked', 'false');
    security.unmount();
    const profile = render(<SettingsProfileScreen />);
    await user.clear(screen.getByLabelText('Name'));
    await user.type(screen.getByLabelText('Name'), 'Priya Shah');
    await user.click(screen.getByRole('button', { name: 'Save profile' }));
    profile.unmount();
    const inbox = render(<AgentInboxScreen />);
    await user.click(screen.getByRole('button', { name: 'Send' }));
    expect(screen.getAllByText('Which empty state for the dashboard?').length).toBeGreaterThan(0);
    inbox.unmount();
    const spend = render(<AIChatSpendPlannerScreen />);
    await user.click(screen.getByLabelText('Cache hits'));
    spend.unmount();
    render(<AppShellInsetScreen />);
    expect(screen.getByRole('heading', { name: 'App Shell Inset' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'New chat' }));
  });
});
