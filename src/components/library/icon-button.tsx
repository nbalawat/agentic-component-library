import { ButtonHTMLAttributes, ReactNode } from 'react';
import { Button } from '../../ui/button';
import { Tooltip } from '../../ui/tooltip';

export function IconButton({
  icon,
  label,
  pressed,
  children,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { icon?: ReactNode; label: string; pressed?: boolean }) {
  return (
    <Tooltip content={label}>
      <Button aria-label={label} aria-pressed={pressed} variant="ghost" className="w-9 px-0" {...props}>
        {icon ?? children}
      </Button>
    </Tooltip>
  );
}
