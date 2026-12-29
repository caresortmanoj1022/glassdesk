import { clsx, type ClassValue } from 'clsx';
import { formatDateTime as sharedDateTime } from '@glassdesk/shared';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

/** "28/12/2026 3:25 PM" in the given zone (the business's zone by default). */
export function formatDateTime(iso: string | null, timeZone?: string): string {
  return iso ? sharedDateTime(iso, timeZone) : '-';
}
