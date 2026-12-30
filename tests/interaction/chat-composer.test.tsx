import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ChatComposer } from '../../src/components/library/chat-composer';

describe('ChatComposer', () => {
  it('sends on Enter and keeps the model in the payload', async () => {
    const user = userEvent.setup();
    const onSend = vi.fn();
    render(<ChatComposer onSend={onSend} />);
    await user.type(screen.getByRole('textbox', { name: 'Start by typing...' }), 'Ship it{Enter}');
    expect(onSend).toHaveBeenCalledWith('Ship it', { model: 'auto' });
  });
});
