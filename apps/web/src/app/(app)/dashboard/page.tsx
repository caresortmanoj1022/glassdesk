'use client';

import { ROLE_LABELS } from '@glassdesk/shared';
import Link from 'next/link';
import { NAV_ITEMS } from '@/components/layout/nav';
import { Badge, Card, CardBody, PageHeader } from '@/components/ui/card';
import { useMe } from '@/lib/queries';

export default function DashboardPage() {
  const me = useMe().data;
  if (!me) return null;
  const person = me.actingUser ?? me.user;
  const location = me.locations.find((l) => l.id === me.activeLocationId);
  const items = NAV_ITEMS.filter((i) => i.href !== '/dashboard' && (!i.permission || me.permissions.includes(i.permission)));

  return (
    <>
      <PageHeader
        title={`Hello, ${person.name.split(' ')[0]}`}
        description={`${ROLE_LABELS[me.effectiveRole]} · ${location ? location.name : 'All locations'}`}
      />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <Link key={item.href} href={item.href} className="group">
              <Card className="h-full transition-colors group-hover:border-primary">
                <CardBody className="flex items-start gap-4">
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary">
                    <Icon className="size-5" />
                  </span>
                  <span className="flex flex-col gap-1">
                    <span className="font-medium">{item.label}</span>
                    {item.milestone ? (
                      <Badge>Milestone {item.milestone}</Badge>
                    ) : (
                      <Badge tone="success">Available</Badge>
                    )}
                  </span>
                </CardBody>
              </Card>
            </Link>
          );
        })}
      </div>
    </>
  );
}
