import {
  createCipheriv,
  createDecipheriv,
  createHmac,
  hkdfSync,
  randomBytes,
  timingSafeEqual,
} from 'node:crypto';
import { env } from '../config/env';

/**
 * QuickBooks tokens are stored encrypted (AES-256-GCM) and the OAuth `state` is signed (HMAC-SHA256).
 * Both keys are derived from QUICKBOOKS_TOKEN_KEY, so one secret covers both uses. The app's
 * Client Secret, when the owner enters it in Settings, is encrypted the same way.
 */
export class QuickBooksCrypto {
  private readonly encKey: Buffer;
  private readonly macKey: Buffer;

  constructor(base64Key: string) {
    const master = Buffer.from(base64Key, 'base64');
    if (master.length !== 32) throw new Error('QUICKBOOKS_TOKEN_KEY must be 32 bytes, base64');
    this.encKey = Buffer.from(
      hkdfSync('sha256', master, Buffer.alloc(0), 'glassdesk quickbooks tokens', 32),
    );
    this.macKey = Buffer.from(
      hkdfSync('sha256', master, Buffer.alloc(0), 'glassdesk quickbooks state', 32),
    );
  }

  /** "v1.<iv>.<tag>.<ciphertext>", all base64url. */
  encrypt(plain: string): string {
    const iv = randomBytes(12);
    const cipher = createCipheriv('aes-256-gcm', this.encKey, iv);
    const data = Buffer.concat([cipher.update(plain, 'utf8'), cipher.final()]);
    return ['v1', iv, cipher.getAuthTag(), data]
      .map((p) => (typeof p === 'string' ? p : p.toString('base64url')))
      .join('.');
  }

  decrypt(sealed: string): string {
    const [v, iv, tag, data] = sealed.split('.');
    if (v !== 'v1' || !iv || !tag || data === undefined)
      throw new Error('Unreadable QuickBooks token');
    const decipher = createDecipheriv('aes-256-gcm', this.encKey, Buffer.from(iv, 'base64url'));
    decipher.setAuthTag(Buffer.from(tag, 'base64url'));
    return Buffer.concat([
      decipher.update(Buffer.from(data, 'base64url')),
      decipher.final(),
    ]).toString('utf8');
  }

  /** "<payload>.<mac>"; the payload is base64url JSON. */
  sign(payload: object): string {
    const body = Buffer.from(JSON.stringify(payload)).toString('base64url');
    return `${body}.${this.mac(body)}`;
  }

  /** The payload, or null if the signature doesn't match. */
  verify<T>(signed: string): T | null {
    const [body, mac] = signed.split('.');
    if (!body || !mac) return null;
    const want = Buffer.from(this.mac(body));
    const got = Buffer.from(mac);
    if (want.length !== got.length || !timingSafeEqual(want, got)) return null;
    try {
      return JSON.parse(Buffer.from(body, 'base64url').toString('utf8')) as T;
    } catch {
      return null;
    }
  }

  private mac(body: string): string {
    return createHmac('sha256', this.macKey).update(body).digest('base64url');
  }
}

let cached: { key: string; crypto: QuickBooksCrypto } | undefined;

/** The crypto for the current QUICKBOOKS_TOKEN_KEY. Throws if the server has none. */
export function tokenCrypto(): QuickBooksCrypto {
  const key = env().QUICKBOOKS_TOKEN_KEY;
  if (cached?.key !== key) cached = { key, crypto: new QuickBooksCrypto(key) };
  return cached.crypto;
}
