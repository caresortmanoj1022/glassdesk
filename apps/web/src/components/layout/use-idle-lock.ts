'use client';

import { DEVICE_IDLE_LOCK_MINUTES } from '@glassdesk/shared';
import { useEffect, useRef } from 'react';

const IDLE_MS = DEVICE_IDLE_LOCK_MINUTES * 60_000;
const ACTIVITY = ['pointerdown', 'keydown', 'wheel', 'touchstart'] as const;

/**
 * Locks the shared iPad after 15 minutes without a tap or key press. The server's own idle
 * check cannot do this on Today and Calendar, because their background refresh counts as
 * activity there. Checked on a short interval and when the iPad wakes, so a sleeping iPad locks
 * as soon as it is picked up again.
 */
export function useIdleLock(active: boolean, onIdle: () => void): void {
  const onIdleRef = useRef(onIdle);
  useEffect(() => {
    onIdleRef.current = onIdle;
  }, [onIdle]);

  useEffect(() => {
    if (!active) return;
    let last = Date.now();
    const touch = () => {
      last = Date.now();
    };
    const check = () => {
      if (Date.now() - last < IDLE_MS) return;
      last = Date.now();
      onIdleRef.current();
    };
    for (const e of ACTIVITY) window.addEventListener(e, touch, { capture: true, passive: true });
    document.addEventListener('visibilitychange', check);
    const timer = window.setInterval(check, 15_000);
    return () => {
      for (const e of ACTIVITY) window.removeEventListener(e, touch, { capture: true });
      document.removeEventListener('visibilitychange', check);
      window.clearInterval(timer);
    };
  }, [active]);
}
