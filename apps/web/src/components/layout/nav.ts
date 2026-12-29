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
  /** One line on the dashboard saying what the screen is for. */
  description: string;
}

export const NAV_ITEMS: NavItem[] = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, description: 'Your start page, with a short guide to every screen.' },
  {
    href: '/today',
    label: 'Today',
    icon: ListChecks,
    permission: 'jobs.read',
    description: 'Jobs booked for today at your shop, as big cards. Start and finish work from the shop floor.',
  },
  {
    href: '/jobs',
    label: 'Jobs',
    icon: ClipboardList,
    permission: 'jobs.read',
    description: 'Every quote and job. Add parts and labour, and follow each job from quote to paid.',
  },
  {
    href: '/calendar',
    label: 'Calendar',
    icon: CalendarDays,
    permission: 'jobs.read',
    description: 'Book jobs into time slots, see who is on what, and move bookings around.',
  },
  {
    href: '/customers',
    label: 'Customers',
    icon: Users,
    permission: 'customers.read',
    description: 'Walk-in and business customers, their vehicles, past jobs and monthly statements.',
  },
  {
    href: '/price-list',
    label: 'Price list',
    icon: Tags,
    permission: 'catalog.read',
    description: 'The glass, parts and services you sell, with their prices, ready to add to a job.',
  },
  {
    href: '/invoices',
    label: 'Invoices',
    icon: ReceiptText,
    permission: 'invoices.read',
    description: 'Invoices sent, payments received, what is still owed, and business statements.',
  },
  {
    href: '/stock',
    label: 'Stock',
    icon: Boxes,
    permission: 'stock.read',
    description: 'Parts on the shelf at each shop. Adjust, count, and move stock between shops.',
  },
  {
    href: '/ordering',
    label: 'Ordering',
    icon: Truck,
    permission: 'purchasing.read',
    description: 'Orders to your suppliers. Receive the parts into stock when they arrive.',
  },
  {
    href: '/reports',
    label: 'Reports',
    icon: BarChart3,
    permission: 'reports.read',
    description: 'Sales and GST, unpaid invoices, stock value, and downloads for your accountant.',
  },
  {
    href: '/settings',
    label: 'Settings',
    icon: Settings,
    permission: 'settings.read',
    description: 'Business details, shops, staff and PINs, QuickBooks, and the activity log.',
  },
];
