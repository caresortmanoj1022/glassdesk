import { z } from 'zod';
import { PASSWORD_MIN_LENGTH } from '../config';
import type { Role } from '../enums';
import type { Permission } from '../permissions';
import { email, uuid } from './common';

export const passwordSchema = z
  .string()
  .min(PASSWORD_MIN_LENGTH, `Use at least ${PASSWORD_MIN_LENGTH} characters`)
  .max(200);

export const pinSchema = z.string().regex(/^\d{4,6}$/, 'PIN must be 4 to 6 digits');

export const loginSchema = z.object({
  email,
  password: z.string().min(1, 'Enter your password').max(200),
});
export type LoginInput = z.infer<typeof loginSchema>;

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1).max(200),
  newPassword: passwordSchema,
});
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;

/** null = all locations (owner only). */
export const setActiveLocationSchema = z.object({ locationId: uuid.nullable() });
export type SetActiveLocationInput = z.infer<typeof setActiveLocationSchema>;

export const deviceUnlockSchema = z.object({ userId: uuid, pin: pinSchema });
export type DeviceUnlockInput = z.infer<typeof deviceUnlockSchema>;

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  role: Role;
}

export interface LocationSummary {
  id: string;
  code: string;
  name: string;
  timezone: string;
  /** Opening hours, "HH:MM", and days open (0 = Sunday). */
  opensAt: string;
  closesAt: string;
  openDays: number[];
}

export interface MeResponse {
  user: SessionUser;
  /** Technician who unlocked a shared device, if any. */
  actingUser: SessionUser | null;
  /** Role whose permissions apply right now (acting user's role on a shared device). */
  effectiveRole: Role;
  permissions: Permission[];
  locations: LocationSummary[];
  /** null = all locations. */
  activeLocationId: string | null;
  canSeeAllLocations: boolean;
}

export interface DeviceUserOption {
  id: string;
  name: string;
  role: Role;
}
