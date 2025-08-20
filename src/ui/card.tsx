import { cn } from './utils';
export function Card({ className='', children, ...p }: any) {
  return <div className={cn('rounded-lg border bg-white', className)} {...p}>{children}</div>;
}
