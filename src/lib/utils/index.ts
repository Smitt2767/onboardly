import type { ClassValue } from 'clsx'
import { clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// Neon's HTTP driver returns timestamps as strings instead of Date objects.
// These overloads let callers get `string` or `string | null` based on input type.
export function toISO(val: Date | string): string
export function toISO(val: Date | string | null | undefined): string | null
export function toISO(val: Date | string | null | undefined): string | null {
  if (!val) return null
  if (val instanceof Date) return val.toISOString()
  return new Date(val).toISOString()
}
