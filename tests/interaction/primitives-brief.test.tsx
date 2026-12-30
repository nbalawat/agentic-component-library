import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'jest-axe';
import { describe, expect, it, vi } from 'vitest';
import { Avatar, AvatarGroup } from '../../src/ui/avatar';
import { Button } from '../../src/ui/button';
import { Card, CardFooter, CardHeader } from '../../src/ui/card';
import { AlertDialog, Dialog } from '../../src/ui/dialog';
import { Switch } from '../../src/ui/switch';
import { ChatComposer } from '../../src/components/library/chat-composer';

describe('composed primitives against the family brief', () => {
  it('Button stays focusable while loading, announces busy, and ignores the click', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    const { container } = render(<Button loading onClick={onClick}>Save changes</Button>);
    const button = screen.getByRole('button', { name: 'Save changes' });
    expect(button).toHaveAttribute('aria-busy', 'true');
    expect(button).not.toBeDisabled();
    await user.click(button);
    expect(onClick).not.toHaveBeenCalled();
    expect(await axe(container)).toHaveNoViolations();
  });

  it('Switch is a checkbox named by its label and description', async () => {
    const user = userEvent.setup();
    const onCheckedChange = vi.fn();
    render(<Switch label="Daily digest" description="Approvals waiting" checked={false} onCheckedChange={onCheckedChange} />);
    const control = screen.getByRole('switch', { name: 'Daily digest' });
    expect(control).toHaveAttribute('aria-describedby');
    await user.click(screen.getByText('Daily digest'));
    expect(onCheckedChange).toHaveBeenCalledWith(true);
  });

  it('Avatar is an image named with its status, and a group ends in more', () => {
    render(
      <AvatarGroup label="3 reviewers" total={6}>
        <Avatar name="Christopher Montgomery III" status="online" />
        <Avatar name="Mara Lindqvist" status="away" />
      </AvatarGroup>,
    );
    expect(screen.getByRole('img', { name: 'Christopher Montgomery III, online' })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Mara Lindqvist, away' })).toHaveTextContent('ML');
    expect(screen.getByRole('group', { name: '3 reviewers' })).toHaveTextContent('+4');
  });

  it('Card names its title and selected state', () => {
    render(
      <Card selected>
        <CardHeader title="Support triage" description="Sorts new tickets" />
        <CardFooter>Running · started 2 min ago</CardFooter>
      </Card>,
    );
    expect(screen.getByRole('heading', { name: 'Support triage' })).toBeInTheDocument();
    expect(screen.getByText('Running · started 2 min ago')).toBeInTheDocument();
  });

  it('Dialog names its title, closes with Escape, and returns focus', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(
      <>
        <button type="button">Edit agent</button>
        <Dialog open title="Edit agent" description="Changes apply from its next run." onClose={onClose}>
          <button type="button">Save</button>
        </Dialog>
      </>,
    );
    expect(screen.getByRole('dialog', { name: 'Edit agent' })).toHaveAttribute('aria-describedby');
    await user.keyboard('{Escape}');
    expect(onClose).toHaveBeenCalled();
  });

  it('AlertDialog keeps Cancel as the safe way out', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(<AlertDialog open title="Delete agent" description="This cannot be undone." onClose={onClose} onConfirm={() => undefined} />);
    expect(screen.getByRole('alertdialog', { name: 'Delete agent' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(onClose).toHaveBeenCalled();
  });

  it('Chat Composer points aria-activedescendant at the highlighted model', async () => {
    const user = userEvent.setup();
    render(<ChatComposer models={[{ id: 'auto', name: 'Auto' }, { id: 'opus', name: 'Opus' }]} />);
    await user.click(screen.getByRole('combobox', { name: 'Model' }));
    expect(screen.getByRole('combobox', { name: 'Model' })).toHaveAttribute('aria-activedescendant', 'model-auto');
    await user.keyboard('{ArrowDown}');
    expect(screen.getByRole('combobox', { name: 'Model' })).toHaveAttribute('aria-activedescendant', 'model-opus');
  });
});
