import { render } from '@testing-library/react';
import { axe } from 'jest-axe';
import { describe, expect, it } from 'vitest';
import { AIChatAgentsScreen } from '../../src/screens/chat-screens';
import { OnboardingScreen } from '../../src/screens/onboarding-screens';
import { AIChatRunScreen } from '../../src/screens/run-screens';
import { SettingsGeneralScreen } from '../../src/screens/settings-screens';

describe('representative screen accessibility', () => {
  it('has no axe violations on the agent run screen', async () => {
    const { container } = render(<AIChatRunScreen />);
    expect(await axe(container)).toHaveNoViolations();
  });

  it('has no axe violations on the agents chat screen', async () => {
    const { container } = render(<AIChatAgentsScreen />);
    expect(await axe(container)).toHaveNoViolations();
  });

  it('has no axe violations on settings general', async () => {
    const { container } = render(<SettingsGeneralScreen />);
    expect(await axe(container)).toHaveNoViolations();
  });

  it('has no axe violations on onboarding', async () => {
    const { container } = render(<OnboardingScreen />);
    expect(await axe(container)).toHaveNoViolations();
  });
});
