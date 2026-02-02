/**
 * Crypto Utilities for PIN-based Encryption
 * 
 * Uses Web Crypto API for secure encryption:
 * - PBKDF2 for key derivation from PIN
 * - AES-GCM for authenticated encryption
 * 
 * Security Notes:
 * - PIN is never stored, only the derived key (in memory)
 * - Salt is stored alongside encrypted data
 * - Each encryption uses a unique IV
 * - Wrong PIN = failed decryption (data unrecoverable)
 */

// Configuration constants
const PBKDF2_ITERATIONS = 100000;
const SALT_LENGTH = 16;
const IV_LENGTH = 12;
const KEY_LENGTH = 256;

// Type definitions
export interface EncryptedData {
  ciphertext: string;  // Base64 encoded
  iv: string;          // Base64 encoded
  salt: string;        // Base64 encoded
  version: number;     // For future format changes
}

export interface CryptoResult {
  success: boolean;
  data?: string;
  error?: string;
}

/**
 * Convert ArrayBuffer to Base64 string
 */
function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

/**
 * Convert Base64 string to ArrayBuffer
 */
function base64ToArrayBuffer(base64: string): ArrayBuffer {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes.buffer;
}

/**
 * Generate a random salt for key derivation
 */
export function generateSalt(): Uint8Array {
  return crypto.getRandomValues(new Uint8Array(SALT_LENGTH));
}

/**
 * Generate a random IV for encryption
 */
function generateIV(): Uint8Array {
  return crypto.getRandomValues(new Uint8Array(IV_LENGTH));
}

/**
 * Derive an AES-GCM key from a PIN using PBKDF2
 * 
 * @param pin - The user's PIN (4-6 digits)
 * @param salt - Random salt for key derivation
 * @returns CryptoKey for AES-GCM operations
 */
export async function deriveKeyFromPin(
  pin: string,
  salt: Uint8Array
): Promise<CryptoKey> {
  // Convert PIN to key material
  const encoder = new TextEncoder();
  const pinData = encoder.encode(pin);

  // Import PIN as raw key material
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    pinData,
    'PBKDF2',
    false,
    ['deriveKey']
  );

  // Derive AES-GCM key using PBKDF2
  const derivedKey = await crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: salt,
      iterations: PBKDF2_ITERATIONS,
      hash: 'SHA-256',
    },
    keyMaterial,
    {
      name: 'AES-GCM',
      length: KEY_LENGTH,
    },
    false, // Not extractable
    ['encrypt', 'decrypt']
  );

  return derivedKey;
}

/**
 * Encrypt plaintext data using AES-GCM
 * 
 * @param plaintext - String data to encrypt
 * @param key - AES-GCM CryptoKey
 * @param salt - Salt used for key derivation (stored with ciphertext)
 * @returns Encrypted data object with ciphertext, IV, and salt
 */
export async function encrypt(
  plaintext: string,
  key: CryptoKey,
  salt: Uint8Array
): Promise<EncryptedData> {
  const encoder = new TextEncoder();
  const data = encoder.encode(plaintext);
  const iv = generateIV();

  const ciphertext = await crypto.subtle.encrypt(
    {
      name: 'AES-GCM',
      iv: iv,
    },
    key,
    data
  );

  return {
    ciphertext: arrayBufferToBase64(ciphertext),
    iv: arrayBufferToBase64(iv.buffer),
    salt: arrayBufferToBase64(salt.buffer),
    version: 1,
  };
}

/**
 * Decrypt ciphertext data using AES-GCM
 * 
 * @param encryptedData - Object containing ciphertext, IV, and salt
 * @param key - AES-GCM CryptoKey
 * @returns Decrypted string or throws on failure
 */
export async function decrypt(
  encryptedData: EncryptedData,
  key: CryptoKey
): Promise<string> {
  const ciphertext = base64ToArrayBuffer(encryptedData.ciphertext);
  const iv = base64ToArrayBuffer(encryptedData.iv);

  const plaintext = await crypto.subtle.decrypt(
    {
      name: 'AES-GCM',
      iv: new Uint8Array(iv),
    },
    key,
    ciphertext
  );

  const decoder = new TextDecoder();
  return decoder.decode(plaintext);
}

/**
 * Encrypt JSON data
 */
export async function encryptJSON(
  data: unknown,
  key: CryptoKey,
  salt: Uint8Array
): Promise<EncryptedData> {
  const plaintext = JSON.stringify(data);
  return encrypt(plaintext, key, salt);
}

/**
 * Decrypt and parse JSON data
 */
export async function decryptJSON<T>(
  encryptedData: EncryptedData,
  key: CryptoKey
): Promise<T> {
  const plaintext = await decrypt(encryptedData, key);
  return JSON.parse(plaintext) as T;
}

/**
 * Get salt from encrypted data as Uint8Array
 */
export function getSaltFromEncrypted(encryptedData: EncryptedData): Uint8Array {
  return new Uint8Array(base64ToArrayBuffer(encryptedData.salt));
}

/**
 * Verify a PIN by attempting to decrypt a test value
 * 
 * @param pin - PIN to verify
 * @param testData - Encrypted test data to decrypt
 * @returns true if PIN is correct, false otherwise
 */
export async function verifyPin(
  pin: string,
  testData: EncryptedData
): Promise<boolean> {
  try {
    const salt = getSaltFromEncrypted(testData);
    const key = await deriveKeyFromPin(pin, salt);
    await decrypt(testData, key);
    return true;
  } catch {
    return false;
  }
}

/**
 * Create a PIN verification token
 * This is stored to verify the PIN on subsequent unlocks
 * 
 * @param pin - The user's PIN
 * @param salt - Salt for key derivation
 * @returns Encrypted verification token
 */
export async function createPinVerificationToken(
  pin: string,
  salt: Uint8Array
): Promise<EncryptedData> {
  const key = await deriveKeyFromPin(pin, salt);
  // Encrypt a known value that we can verify later
  const verificationValue = 'life-regulation-lab-pin-verified';
  return encrypt(verificationValue, key, salt);
}
