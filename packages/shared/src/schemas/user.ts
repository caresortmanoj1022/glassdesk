import { z } from 'zod';
import { ROLES, type Role } from '../enums';
import { email, queryBool, uuid } from './common';
import { passwordSchema, pinSchema } from './auth';

export const userCreateSchema = z.object({
  email,
  name: z.string().trim().min(1).max(100),
  role: z.enum(ROLES),
  password: passwordSchema,
  locationIds: z.array(uuid).max(100).default([]),
  pin: pinSchema.optional(),
});
export type UserCreateInput = z.infer<typeof userCreateSchema>;

export const userUpdateSchema = z
  .object({
    email,
    name: z.string().trim().min(1).max(100),
    role: z.enum(ROLES),
    isActive: z.boolean(),
  })
  .partial();
export type UserUpdateInput = z.infer<typeof userUpdateSchema>;

export const userLocationsSchema = z.object({ locationIds: z.array(uuid).max(100) });
export type UserLocationsInput = z.infer<typeof userLocationsSchema>;

export const resetPasswordSchema = z.object({ newPassword: passwordSchema });
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;

export const setPinSchema = z.object({ pin: pinSchema.nullable() });
export type SetPinInput = z.infer<typeof setPinSchema>;

export const listUsersQuerySchema = z.object({
  locationId: uuid.optional(),
  role: z.enum(ROLES).optional(),
  includeDeleted: queryBool,
});
export type ListUsersQuery = z.infer<typeof listUsersQuerySchema>;

export interface UserDto {
  id: string;
  email: string;
  name: string;
  role: Role;
  isActive: boolean;
  hasPin: boolean;
  lockedUntil: string | null;
  lastLoginAt: string | null;
  locationIds: string[];
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
}
