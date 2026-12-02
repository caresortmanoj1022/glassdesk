'use client';

import { ROLE_LABELS, type MeResponse } from '@glassdesk/shared';
import { KeyRound, Lock, LogOut } from 'lucide-react';
import Link from 'next/link';
import { Dropdown, DropdownContent, DropdownItem, DropdownLabel, DropdownSeparator, DropdownTrigger } from '@/components/ui/dropdown';
import { useLogout } from '@/lib/queries';

function initials(name: string): string {
  return name
    .split(/\s+/)
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

export function UserMenu({ me, onLock }: { me: MeResponse; onLock?: () => void }) {
  const logout = useLogout();
  const person = me.actingUser ?? me.user;
  const isDevice = me.user.role === 'SHARED_DEVICE';
  return (
    <Dropdown>
      <DropdownTrigger
        className="flex h-11 items-center gap-2 rounded-lg px-2 hover:bg-surface-2"
        aria-label="Account menu"
        data-testid="user-menu"
      >
        <span className="flex size-9 items-center justify-center rounded-full bg-primary-soft text-sm font-semibold text-primary">
          {initials(person.name)}
        </span>
        <span className="hidden text-left lg:block">
          <span className="block text-sm leading-tight font-medium">{person.name}</span>
          <span className="block text-xs leading-tight text-muted">{ROLE_LABELS[me.effectiveRole]}</span>
        </span>
      </DropdownTrigger>
      <DropdownContent>
        <DropdownLabel>
          {person.name}
          {isDevice && <span className="block normal-case tracking-normal">on {me.user.name}</span>}
        </DropdownLabel>
        {isDevice && onLock && (
          <DropdownItem onSelect={onLock}>
            <Lock /> Lock and switch person
          </DropdownItem>
        )}
        {!isDevice && (
          <DropdownItem asChild>
            <Link href="/account">
              <KeyRound /> Change password
            </Link>
          </DropdownItem>
        )}
        <DropdownSeparator />
        <DropdownItem onSelect={() => logout.mutate()} data-testid="logout">
          <LogOut /> Sign out{isDevice ? ' this device' : ''}
        </DropdownItem>
      </DropdownContent>
    </Dropdown>
  );
}
