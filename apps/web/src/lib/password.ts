/**
 * Password hashing utilities using Node.js built-in crypto (scrypt).
 */
import { randomBytes, scryptSync, timingSafeEqual } from "crypto";

/**
 * Hash a password using scrypt with a random salt.
 * Format: scrypt:<salt_hex>:<hash_hex>
 */
export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const derivedKey = scryptSync(password, salt, 64).toString("hex");
  return `scrypt:${salt}:${derivedKey}`;
}

/**
 * Verify a password against a stored hash.
 */
export function verifyPassword(password: string, storedHash: string): boolean {
  try {
    const [method, salt, hash] = storedHash.split(":");
    if (method !== "scrypt") return false;
    const derivedKey = scryptSync(password, salt, 64).toString("hex");
    const stored = Buffer.from(hash, "hex");
    const derived = Buffer.from(derivedKey, "hex");
    if (stored.length !== derived.length) return false;
    return timingSafeEqual(stored, derived);
  } catch {
    return false;
  }
}