'use client';

import { APP_CONFIG } from '@glassdesk/shared';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Gem, Menu, X } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { useMe } from '@/lib/queries';
import { cn } from '@/lib/utils';
import { DeviceLock } from './device-lock';
import { LocationSwitcher } from './location-switcher';
import { NAV_ITEMS } from './nav';
import { UserMenu } from './user-menu';

function Brand({ compact }: { compact?: boolean }) {
  return (
    <Link href="/dashboard" className="flex h-16 items-center gap-2 px-4 text-white">
      <span className="flex size-9 items-center justify-center rounded-lg bg-primary">
        <Gem className="size-5" />
      </span>
      {!compact && <span className="text-lg font-semibold tracking-tight">{APP_CONFIG.name}</span>}
    </Link>
  );
}

function NavLinks({ permissions, variant, onNavigate }: { permissions: string[]; variant: 'full' | 'rail'; onNavigate?: () => void }) {
  const pathname = usePathname();
  const items = NAV_ITEMS.filter((i) => !i.permission || permissions.includes(i.permission));
  return (
    <nav className="flex flex-col gap-1 px-2" aria-label="Main">
      {items.map((item) => {
        const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            aria-current={active ? 'page' : undefined}
            className={cn(
              'flex items-center rounded-lg text-sidebar-fg transition-colors hover:bg-white/5 hover:text-white',
              active && 'bg-sidebar-active text-white',
              variant === 'full' ? 'h-12 gap-3 px-3 text-sm font-medium' : 'h-16 flex-col justify-center gap-1 text-[11px]',
            )}
          >
            <Icon className={variant === 'full' ? 'size-5' : 'size-6'} />
            <span>{item.label}</span>
            {variant === 'full' && item.milestone && (
              <span className="ml-auto rounded bg-white/10 px-1.5 py-0.5 text-[10px] text-sidebar-fg">soon</span>
            )}
          </Link>
        );
      })}
    </nav>
  );
}

/**
 * Responsive shell:
 *  - desktop / iPad landscape (lg+): full sidebar
 *  - iPad portrait (md): icon rail with labels
 *  - phone: top bar + slide-over drawer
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

  if (me.isPending) {
    return <div className="flex min-h-dvh items-center justify-center text-muted">Loading…</div>;
  }
  if (me.isError || !me.data) {
    return <div className="flex min-h-dvh items-center justify-center text-muted">Could not load your account. Refresh to try again.</div>;
  }
  const data = me.data;
  if (data.user.role === 'SHARED_DEVICE' && !data.actingUser) return <DeviceLock me={data} />;

  return (
    <div className="min-h-dvh md:flex">
      {/* rail (md) and full sidebar (lg) */}
      <aside className="sticky top-0 hidden h-dvh shrink-0 flex-col bg-sidebar md:flex md:w-20 lg:w-64">
        <div className="lg:hidden">
          <Brand compact />
        </div>
        <div className="hidden lg:block">
          <Brand />
        </div>
        <div className="mt-2 flex-1 overflow-y-auto">
          <div className="lg:hidden">
            <NavLinks permissions={data.permissions} variant="rail" />
          </div>
          <div className="hidden lg:block">
            <NavLinks permissions={data.permissions} variant="full" />
          </div>
        </div>
      </aside>

      {/* phone drawer */}
      {drawer && (
        <div className="fixed inset-0 z-40 md:hidden">
          <button className="absolute inset-0 bg-black/40" aria-label="Close menu" onClick={() => setDrawer(false)} />
          <aside className="absolute inset-y-0 left-0 flex w-72 flex-col bg-sidebar">
            <div className="flex items-center justify-between pr-2">
              <Brand />
              <button className="flex size-11 items-center justify-center text-sidebar-fg" aria-label="Close menu" onClick={() => setDrawer(false)}>
                <X className="size-5" />
              </button>
            </div>
            <NavLinks permissions={data.permissions} variant="full" onNavigate={() => setDrawer(false)} />
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-2 border-b border-border bg-surface/95 px-3 backdrop-blur sm:px-6">
          <button
            className="flex size-11 items-center justify-center rounded-lg hover:bg-surface-2 md:hidden"
            aria-label="Open menu"
            onClick={() => setDrawer(true)}
          >
            <Menu className="size-5" />
          </button>
          <LocationSwitcher me={data} />
          <div className="ml-auto flex items-center gap-2">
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
        </header>
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 lg:px-8">{children}</main>
      </div>
    </div>
  );
}
