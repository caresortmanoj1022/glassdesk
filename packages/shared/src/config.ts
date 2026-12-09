/**
 * Product-level constants. The product name is a placeholder and must only
 * ever be read from here.
 */
export const APP_CONFIG = {
  name: 'GlassDesk',
  currency: 'CAD',
  locale: 'en-CA',
  defaultTimezone: 'America/Edmonton',
  defaultProvince: 'AB',
  /** The client's own business branding, shown in the app header and sign-in page. */
  clientBrand: { name: 'Perfect Auto Glass', logo: '/brand/client-logo.png', logoWidth: 1581, logoHeight: 444 },
} as const;

/** Header the web client sends on every API call; part of CSRF defence. */
export const CLIENT_HEADER = 'x-glassdesk-client';

export const PASSWORD_MIN_LENGTH = 10;
export const LOGIN_MAX_FAILURES = 5;
export const LOGIN_LOCK_MINUTES = 15;
export const PIN_MAX_FAILURES = 5;
export const PIN_LOCK_MINUTES = 15;
/** Shared device auto-locks the acting technician after this much idle time. */
export const DEVICE_IDLE_LOCK_MINUTES = 15;
