import argon2 from 'argon2';

const OPTIONS = { type: argon2.argon2id } as const;

export function hashSecret(plain: string): Promise<string> {
  return argon2.hash(plain, OPTIONS);
}

export async function verifySecret(hash: string, plain: string): Promise<boolean> {
  try {
    return await argon2.verify(hash, plain);
  } catch {
    return false;
  }
}

let dummy: Promise<string> | undefined;
/** Verify against a throwaway hash so unknown emails take as long as wrong passwords. */
export async function burnVerifyTime(plain: string): Promise<void> {
  dummy ??= hashSecret('dummy-password-for-timing');
  await verifySecret(await dummy, plain);
}
