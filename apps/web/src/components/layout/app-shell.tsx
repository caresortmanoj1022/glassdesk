'use client';

import { APP_CONFIG } from '@glassdesk/shared';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Ellipsis, X } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { useMe } from '@/lib/queries';
import { cn } from '@/lib/utils';
import { DeviceLock } from './device-lock';
import { GlobalSearch } from './global-search';
import { HelpAssistant } from './help-assistant';
import { LocationSwitcher } from './location-switcher';
import { NAV_ITEMS, type NavItem } from './nav';
import { useIdleLock } from './use-idle-lock';
import { UserMenu } from './user-menu';

/** The client's logo; the product name stays as accessible text. */
export function ClientLogo({ className }: { className?: string }) {
  const brand = APP_CONFIG.clientBrand;
  return (
    <Image
      src={brand.logo}
      alt={brand.name}
      width={brand.logoWidth}
      height={brand.logoHeight}
      priority
      className={cn('h-auto w-auto', className)}
    />
  );
}

function Brand() {
  return (
    <Link href="/dashboard" className="flex h-11 shrink-0 items-center pr-2" aria-label={`${APP_CONFIG.clientBrand.name}, go to dashboard`}>
      <ClientLogo className="h-8 sm:h-10" />
    </Link>
  );
}

function isActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

/** Tablet and desktop: a row of tabs under the top bar. Scrolls sideways if it runs out of room. */
function NavTabs({ items }: { items: NavItem[] }) {
  const pathname = usePathname();
  return (
    <nav className="hidden overflow-x-auto border-t border-border md:block" aria-label="Main">
      <div className="mx-auto flex w-full max-w-7xl gap-1 px-4 sm:px-6 lg:px-8">
        {items.map((item) => {
          const active = isActive(pathname, item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? 'page' : undefined}
              className={cn(
                'relative flex h-12 shrink-0 items-center gap-2 px-3 text-sm font-medium text-muted transition-colors hover:text-fg',
                active && 'text-fg after:absolute after:inset-x-2 after:bottom-0 after:h-[3px] after:rounded-t after:bg-accent',
              )}
            >
              <Icon className={cn('hidden size-[18px] lg:block', active && 'text-primary')} />
              {item.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

const BAR_SLOTS = 4;

/** Phone: a thumb-reach bar with the main screens and a "More" sheet for the rest. */
function BottomBar({ items, onMore, moreOpen }: { items: NavItem[]; onMore: () => void; moreOpen: boolean }) {
  const pathname = usePathname();
  const shown = items.length <= BAR_SLOTS + 1 ? items : items.slice(0, BAR_SLOTS);
  const hasMore = shown.length < items.length;
  const moreActive = hasMore && !shown.some((i) => isActive(pathname, i.href));
  const cell = 'flex h-16 flex-1 flex-col items-center justify-center gap-1 text-[11px] font-medium text-muted';
  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-30 flex border-t border-border bg-surface pb-[env(safe-area-inset-bottom)] md:hidden"
      aria-label="Main"
    >
      {shown.map((item) => {
        const active = isActive(pathname, item.href);
        const Icon = item.icon;
        return (
          <Link key={item.href} href={item.href} aria-current={active ? 'page' : undefined} className={cn(cell, active && 'text-primary')}>
            <Icon className="size-6" />
            {item.label}
          </Link>
        );
      })}
      {hasMore && (
        <button className={cn(cell, (moreActive || moreOpen) && 'text-primary')} aria-expanded={moreOpen} onClick={onMore}>
          <Ellipsis className="size-6" />
          More
        </button>
      )}
    </nav>
  );
}

function MoreSheet({ items, onClose }: { items: NavItem[]; onClose: () => void }) {
  const pathname = usePathname();
  return (
    <div className="fixed inset-0 z-40 md:hidden">
      <button className="absolute inset-0 bg-black/40" aria-label="Close menu" onClick={onClose} />
      <div className="absolute inset-x-0 bottom-0 rounded-t-2xl bg-surface p-4 pb-[calc(1rem+env(safe-area-inset-bottom))]">
        <div className="mb-3 flex items-center justify-between">
          <p className="text-sm font-semibold">All screens</p>
          <button className="flex size-11 items-center justify-center rounded-lg hover:bg-surface-2" aria-label="Close menu" onClick={onClose}>
            <X className="size-5" />
          </button>
        </div>
        <div className="grid grid-cols-3 gap-2">
          {items.map((item) => {
            const active = isActive(pathname, item.href);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'flex h-20 flex-col items-center justify-center gap-1.5 rounded-lg border border-border text-xs font-medium',
                  active ? 'border-primary bg-primary-soft text-primary' : 'text-fg',
                )}
              >
                <Icon className="size-6" />
                {item.label}
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/**
 * Responsive shell, with no sidebar so screens get the full width:
 *  - tablet and desktop (md+): top bar plus a row of tabs
 *  - phone: top bar plus a bottom bar with a "More" sheet
 */
export function AppShell({ children }: { children: React.ReactNode }) {
  const me = useMe();
  const qc = useQueryClient();
  const [drawer, setDrawer] = useState(false);
  const pathname = usePathname();
  const lock = useMutation({
    mutationFn: () => api.post('/auth/device/lock'),
    onSuccess: () => qc.invalidateQueries(),
  });

  useEffect(() => setDrawer(false), [pathname]);
  const unlocked = me.data?.user.role === 'SHARED_DEVICE' && !!me.data.actingUser;
  useIdleLock(unlocked, lock.mutate);

  if (me.isPending) {
    return <div className="flex min-h-dvh items-center justify-center text-muted">Loading…</div>;
  }
  if (me.isError || !me.data) {
    return <div className="flex min-h-dvh items-center justify-center text-muted">Could not load your account. Refresh to try again.</div>;
  }
  const data = me.data;
  if (data.user.role === 'SHARED_DEVICE' && !data.actingUser) return <DeviceLock me={data} />;

  const items = NAV_ITEMS.filter((i) => !i.permission || data.permissions.includes(i.permission));

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-30 bg-surface/95 print:hidden shadow-[0_1px_0_var(--color-border)] backdrop-blur">
        <div className="mx-auto flex h-16 w-full max-w-7xl items-center gap-2 px-4 sm:px-6 lg:px-8">
          <Brand />
          <LocationSwitcher me={data} />
          <div className="ml-auto flex items-center gap-2">
            <GlobalSearch me={data} />
            {data.actingUser && (
              <button
                onClick={() => lock.mutate()}
                className="h-11 rounded-lg bg-primary-soft px-4 text-sm font-medium text-primary"
                data-testid="device-lock"
              >
                Lock
              </button>
            )}
            <UserMenu me={data} onLock={() => lock.mutate()} />
          </div>
        </div>
        <NavTabs items={items} />
      </header>

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 pt-6 pb-40 sm:px-6 md:pb-24 lg:px-8 print:max-w-none print:p-0">{children}</main>

      <div className="print:hidden">
        <BottomBar items={items} moreOpen={drawer} onMore={() => setDrawer((v) => !v)} />
      </div>
      {drawer && <MoreSheet items={items} onClose={() => setDrawer(false)} />}
      <HelpAssistant me={data} />
    </div>
  );
}
