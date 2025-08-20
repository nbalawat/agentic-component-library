import { type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import clsx from 'clsx';
export function cn(...c: ClassValue[]) { return twMerge(clsx(c)); }
