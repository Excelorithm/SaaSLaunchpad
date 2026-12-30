import bcrypt from 'bcryptjs';
import crypto from 'crypto';

const BCRYPT_ROUNDS = 12;

export const hashPassword = (password: string) => bcrypt.hash(password, BCRYPT_ROUNDS);

const isBcryptHash = (hash: string) => /^\$2[aby]\$\d{2}\$/.test(hash);

/**
 * Checks a password against a stored hash.
 * New hashes use bcrypt. Older installs stored an unsalted SHA-256 hex digest;
 * those still verify (in constant time) and are flagged so the caller can re-hash.
 */
export async function verifyPassword(password: string, storedHash: string) {
    if (isBcryptHash(storedHash)) {
        return { valid: await bcrypt.compare(password, storedHash), needsRehash: false };
    }
    const legacy = crypto.createHash('sha256').update(password).digest();
    let stored: Buffer;
    try {
        stored = Buffer.from(storedHash, 'hex');
    } catch {
        return { valid: false, needsRehash: false };
    }
    const valid = stored.length === legacy.length && crypto.timingSafeEqual(stored, legacy);
    return { valid, needsRehash: valid };
}
