import { describe, expect, it } from 'vitest';
import { can } from './permissions';

describe('permissions', () => {
  it('only the owner sees all locations', () => {
    expect(can('OWNER', 'locations.all')).toBe(true);
    expect(can('MANAGER', 'locations.all')).toBe(false);
    expect(can('TECHNICIAN', 'locations.all')).toBe(false);
  });

  it('shared device can only unlock and read', () => {
    expect(can('SHARED_DEVICE', 'device.unlock')).toBe(true);
    expect(can('SHARED_DEVICE', 'jobs.write')).toBe(false);
    expect(can('SHARED_DEVICE', 'users.read')).toBe(false);
  });

  it('technicians cannot manage users or settings', () => {
    expect(can('TECHNICIAN', 'users.manage')).toBe(false);
    expect(can('TECHNICIAN', 'settings.manage')).toBe(false);
  });

  it('everyone who works on jobs can read the price list, only the owner can change it', () => {
    for (const role of ['OWNER', 'MANAGER', 'TECHNICIAN', 'SHARED_DEVICE'] as const) expect(can(role, 'catalog.read')).toBe(true);
    expect(can('OWNER', 'catalog.manage')).toBe(true);
    expect(can('MANAGER', 'catalog.manage')).toBe(false);
    expect(can('TECHNICIAN', 'catalog.manage')).toBe(false);
  });
});
