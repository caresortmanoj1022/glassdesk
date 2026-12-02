import { SetMetadata } from '@nestjs/common';
import type { Permission } from '@glassdesk/shared';

export const IS_PUBLIC = 'isPublic';
export const PERMISSION = 'permission';
export const DEVICE_ONLY = 'deviceOnly';

/** Route needs no session. */
export const Public = () => SetMetadata(IS_PUBLIC, true);
/** Route needs this permission (from the effective role). */
export const RequirePermission = (permission: Permission) => SetMetadata(PERMISSION, permission);
/** Route only for a logged-in shared device account. */
export const DeviceOnly = () => SetMetadata(DEVICE_ONLY, true);
