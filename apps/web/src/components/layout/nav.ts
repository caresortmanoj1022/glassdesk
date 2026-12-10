import type { Permission } from '@glassdesk/shared';
import {
  BarChart3,
  Boxes,
  CalendarDays,
  ClipboardList,
  LayoutDashboard,
  ListChecks,
  ReceiptText,
  Settings,
  Tags,
  Truck,
  Users,
  type LucideIcon,
} from 'lucide-react';

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  permission?: Permission;
  /** Client milestone that delivers this screen; undefined = available now. */
  milestone?: number;
}

export const NAV_ITEMS: NavItem[] = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/today', label: 'Today', icon: ListChecks, permission: 'jobs.read' },
  { href: '/jobs', label: 'Jobs', icon: ClipboardList, permission: 'jobs.read' },
  { href: '/calendar', label: 'Calendar', icon: CalendarDays, permission: 'jobs.read' },
  { href: '/customers', label: 'Customers', icon: Users, permission: 'customers.read' },
  { href: '/price-list', label: 'Price list', icon: Tags, permission: 'catalog.read' },
  { href: '/invoices', label: 'Invoices', icon: ReceiptText, permission: 'invoices.read', milestone: 5 },
  { href: '/stock', label: 'Stock', icon: Boxes, permission: 'reports.read', milestone: 6 },
  { href: '/ordering', label: 'Ordering', icon: Truck, permission: 'reports.read', milestone: 7 },
  { href: '/reports', label: 'Reports', icon: BarChart3, permission: 'reports.read', milestone: 9 },
  { href: '/settings', label: 'Settings', icon: Settings, permission: 'settings.read' },
];
