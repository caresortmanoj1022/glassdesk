'use client';

import type { MeResponse } from '@glassdesk/shared';
import { Check, ChevronDown, MapPin } from 'lucide-react';
import { Dropdown, DropdownContent, DropdownItem, DropdownLabel, DropdownSeparator, DropdownTrigger } from '@/components/ui/dropdown';
import { useSwitchLocation } from '@/lib/queries';
import { cn } from '@/lib/utils';

export function LocationSwitcher({ me }: { me: MeResponse }) {
  const switchLocation = useSwitchLocation();
  const active = me.locations.find((l) => l.id === me.activeLocationId);
  const label = active ? active.name : 'All locations';
  const single = me.locations.length <= 1 && !me.canSeeAllLocations;

  if (single) {
    return (
      <div className="flex h-11 items-center gap-2 rounded-lg px-3 text-sm font-medium" data-testid="location-current">
        <MapPin className="size-4 text-primary" />
        {label}
      </div>
    );
  }

  return (
    <>
    <Dropdown>
      <DropdownTrigger
        className="flex h-11 items-center gap-2 rounded-lg border border-border bg-surface px-3 text-sm font-medium hover:bg-surface-2"
        aria-label="Switch location"
        data-testid="location-switcher"
        disabled={switchLocation.isPending}
      >
        <MapPin className="size-4 text-primary" />
        <span className="max-w-40 truncate">{label}</span>
        <ChevronDown className="size-4 text-muted" />
      </DropdownTrigger>
      <DropdownContent>
        <DropdownLabel>Location</DropdownLabel>
        {me.canSeeAllLocations && (
          <>
            <DropdownItem onSelect={() => switchLocation.mutate(null)}>
              <Check className={cn(me.activeLocationId === null ? 'opacity-100' : 'opacity-0')} />
              All locations
            </DropdownItem>
            <DropdownSeparator />
          </>
        )}
        {me.locations.map((l) => (
          <DropdownItem key={l.id} onSelect={() => switchLocation.mutate(l.id)}>
            <Check className={cn(me.activeLocationId === l.id ? 'opacity-100' : 'opacity-0')} />
            <span className="flex-1">{l.name}</span>
            <span className="text-xs text-muted">{l.code}</span>
          </DropdownItem>
        ))}
      </DropdownContent>
    </Dropdown>
    {switchLocation.isError && (
      <span role="alert" className="text-xs text-danger">
        Could not switch. Try again.
      </span>
    )}
    </>
  );
}
