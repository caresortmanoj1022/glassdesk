'use client';

import type { Permission } from '@glassdesk/shared';
import { BookOpenCheck, Building2, ChevronRight, History, MapPin, Trash2, Upload, Users } from 'lucide-react';
import Link from 'next/link';
import { Card, PageHeader } from '@/components/ui/card';
import { useMe } from '@/lib/queries';

const SECTIONS: { href: string; label: string; description: string; icon: typeof MapPin; permission: Permission }[] = [
  { href: '/settings/business', label: 'Business', description: 'Name, GST number, address and payment terms', icon: Building2, permission: 'settings.read' },
  { href: '/settings/locations', label: 'Locations', description: 'Shops, addresses and time zones', icon: MapPin, permission: 'locations.read' },
  { href: '/settings/users', label: 'Users', description: 'Staff, roles, locations and PINs', icon: Users, permission: 'users.read' },
  { href: '/settings/quickbooks', label: 'QuickBooks', description: 'Connect QuickBooks Online and tag each shop', icon: BookOpenCheck, permission: 'quickbooks.manage' },
  { href: '/settings/import', label: 'Import old records', description: 'Bring in customers, jobs and unpaid invoices from your old system', icon: Upload, permission: 'data.import' },
  { href: '/settings/audit', label: 'Activity log', description: 'Who changed what, and when', icon: History, permission: 'audit.read' },
  { href: '/settings/deleted', label: 'Deleted items', description: 'Bring back deleted customers, jobs, notes, photos, staff…', icon: Trash2, permission: 'audit.read' },
];

export default function SettingsPage() {
  const me = useMe().data;
  const sections = SECTIONS.filter((s) => me?.permissions.includes(s.permission));
  return (
    <>
      <PageHeader title="Settings" />
      <Card className="divide-y divide-border">
        {sections.map((s) => (
          <Link key={s.href} href={s.href} className="flex min-h-16 items-center gap-4 px-5 py-3 hover:bg-surface-2">
            <s.icon className="size-5 text-primary" />
            <span className="flex-1">
              <span className="block font-medium">{s.label}</span>
              <span className="block text-sm text-muted">{s.description}</span>
            </span>
            <ChevronRight className="size-5 text-muted" />
          </Link>
        ))}
      </Card>
    </>
  );
}
