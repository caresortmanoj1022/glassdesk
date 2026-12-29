'use client';

import { DATE_FORMAT_HINT, formatDate, parseDisplayDate } from '@glassdesk/shared';
import { CalendarDays } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';
import { Input } from './input';

const show = (iso: string) => (iso ? formatDate(iso) : '');

/**
 * A date typed and shown as DD/MM/YYYY on every device, whatever its region setting.
 * The value going in and out is still YYYY-MM-DD ('' when empty), like a native date input.
 * The calendar button opens the device's own date picker. Like a native date input, `min` and
 * `max` limit the picker; a typed day outside them is still passed on, and shown in red.
 */
export function DateField({
  id,
  value,
  onChange,
  min,
  max,
  className,
  disabled,
  'aria-invalid': ariaInvalid,
  'aria-describedby': describedBy,
}: {
  id: string;
  value: string;
  onChange: (value: string) => void;
  min?: string;
  max?: string;
  className?: string;
  disabled?: boolean;
  'aria-invalid'?: boolean;
  'aria-describedby'?: string;
}) {
  const [text, setText] = useState(() => show(value));
  const picker = useRef<HTMLInputElement>(null);
  const sent = useRef(value);

  // Follow changes made outside the field (a reset, or the picker).
  useEffect(() => {
    if (value !== sent.current) {
      sent.current = value;
      setText(show(value));
    }
  }, [value]);

  const inRange = (iso: string) => (!min || iso >= min) && (!max || iso <= max);
  const typed = text.trim() ? parseDisplayDate(text) : '';
  const bad = typed === null || (!!typed && !inRange(typed));

  const send = (iso: string) => {
    sent.current = iso;
    onChange(iso);
  };

  const type = (next: string) => {
    setText(next);
    if (!next.trim()) return send('');
    const iso = parseDisplayDate(next);
    if (iso && iso !== value) send(iso);
  };

  const openPicker = () => {
    const el = picker.current;
    if (!el) return;
    try {
      el.showPicker();
    } catch {
      el.focus();
      el.click();
    }
  };

  return (
    <div className={cn('relative', className)}>
      <Input
        id={id}
        inputMode="numeric"
        autoComplete="off"
        placeholder={DATE_FORMAT_HINT}
        value={text}
        disabled={disabled}
        aria-invalid={ariaInvalid || bad || undefined}
        aria-describedby={describedBy}
        onChange={(e) => type(e.target.value)}
        onBlur={() => setText(show(value))}
        className="pr-12"
      />
      <button
        type="button"
        disabled={disabled}
        onClick={openPicker}
        aria-label="Pick a day"
        className="absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-r-lg text-muted hover:text-fg disabled:opacity-50"
      >
        <CalendarDays className="size-5" />
      </button>
      <input
        ref={picker}
        type="date"
        tabIndex={-1}
        aria-hidden
        value={value}
        min={min}
        max={max}
        onChange={(e) => {
          send(e.target.value);
          setText(show(e.target.value));
        }}
        className="pointer-events-none absolute right-0 bottom-0 h-px w-px opacity-0"
      />
    </div>
  );
}
