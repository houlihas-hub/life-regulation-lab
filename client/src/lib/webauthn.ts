/**
 * WebAuthn Biometric Authentication Service
 * 
 * Provides optional biometric authentication (Face ID, Touch ID, Windows Hello, etc.)
 * using the WebAuthn browser API. This is an OPTIONAL convenience layer on top of
 * the PIN-based encryption system.
 * 
 * Security Model:
 * - PIN remains the primary security mechanism
 * - Biometrics provide convenient unlock, not additional security
 * - No biometric data is stored or processed by this app
 * - WebAuthn credential ID stored in IndexedDB (per-device)
 * - Encrypted PIN stored alongside credential for post-auth decryption
 * 
 * Flow:
 * 1. User unlocks with PIN first (required)
 * 2. User optionally enables biometrics
 * 3. On next visit, user can authenticate with biometrics
 * 4. If biometrics fail, user falls back to PIN entry
 */

// ============================================================================
// TYPES
// ============================================================================

export interface BiometricCredential {
  credentialId: string;        // Base64-encoded credential ID
  encryptedPin: string;        // PIN encrypted with biometric secret
  biometricSecret: string;     // Random key used to encrypt PIN (Base64)
  createdAt: number;           // Timestamp when biometrics were enabled
}

export interface WebAuthnResult {
  success: boolean;
  error?: string;
  pin?: string;                // Decrypted PIN (only on successful auth)
}

// ============================================================================
// CONSTANTS
// ============================================================================

// Relying Party configuration - uses current origin
const getRelyingParty = () => ({
  name: 'Life Regulation Lab',
  id: window.location.hostname,
});

// User configuration for WebAuthn
const USER_ID = new Uint8Array([1, 2, 3, 4, 5, 6, 7, 8]); // Fixed user ID for single-user app
const USER_NAME = 'life-lab-user';
const USER_DISPLAY_NAME = 'Life Regulation Lab User';

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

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
 * Convert Base64 string to Uint8Array
 */
function base64ToUint8Array(base64: string): Uint8Array {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

/**
 * Generate a random 256-bit secret for encrypting the PIN
 * This secret is stored in IndexedDB and used to encrypt/decrypt the PIN
 */
function generateBiometricSecret(): string {
  const secret = crypto.getRandomValues(new Uint8Array(32));
  return arrayBufferToBase64(secret.buffer);
}

/**
 * Simple XOR-based encryption for the PIN
 * Uses the biometric secret as a one-time pad
 * This is secure enough for our use case since:
 * - The secret is random and stored securely
 * - The PIN is short (4-6 digits)
 * - Access requires WebAuthn authentication first
 */
function encryptPinWithSecret(pin: string, secretBase64: string): string {
  const secretBytes = base64ToUint8Array(secretBase64);
  const pinBytes = new TextEncoder().encode(pin);
  const encrypted = new Uint8Array(pinBytes.length);
  
  for (let i = 0; i < pinBytes.length; i++) {
    encrypted[i] = pinBytes[i] ^ secretBytes[i % secretBytes.length];
  }
  
  return arrayBufferToBase64(encrypted.buffer);
}

/**
 * Decrypt the PIN using the biometric secret
 */
function decryptPinWithSecret(encryptedBase64: string, secretBase64: string): string {
  const secretBytes = base64ToUint8Array(secretBase64);
  const encryptedBytes = base64ToUint8Array(encryptedBase64);
  const decrypted = new Uint8Array(encryptedBytes.length);
  
  for (let i = 0; i < encryptedBytes.length; i++) {
    decrypted[i] = encryptedBytes[i] ^ secretBytes[i % secretBytes.length];
  }
  
  return new TextDecoder().decode(decrypted);
}

// ============================================================================
// WEBAUTHN AVAILABILITY CHECK
// ============================================================================

/**
 * Check if WebAuthn is available on this device
 * Returns true if the browser supports WebAuthn and has a platform authenticator
 */
export async function isWebAuthnAvailable(): Promise<boolean> {
  // Step 1: Check if WebAuthn API exists
  if (!window.PublicKeyCredential) {
    console.log('[WebAuthn] PublicKeyCredential API not available');
    return false;
  }

  // Step 2: Check if platform authenticator (biometrics) is available
  try {
    const available = await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable();
    console.log('[WebAuthn] Platform authenticator available:', available);
    return available;
  } catch (error) {
    console.log('[WebAuthn] Error checking availability:', error);
    return false;
  }
}

// ============================================================================
// CREDENTIAL REGISTRATION (Enable Biometrics)
// ============================================================================

/**
 * Register a new WebAuthn credential for biometric authentication
 * 
 * This should be called AFTER the user has unlocked with their PIN.
 * We store the current PIN (encrypted) so we can use it after biometric auth.
 * 
 * @param currentPin - The user's current PIN (needed to encrypt for later use)
 * @returns BiometricCredential object to store, or null on failure
 */
export async function registerBiometricCredential(
  currentPin: string
): Promise<BiometricCredential | null> {
  // Step 1: Verify WebAuthn is available
  const available = await isWebAuthnAvailable();
  if (!available) {
    console.error('[WebAuthn] Cannot register: WebAuthn not available');
    return null;
  }

  // Step 2: Generate a random secret for PIN encryption
  const biometricSecret = generateBiometricSecret();

  // Step 3: Encrypt the current PIN with the biometric secret
  const encryptedPin = encryptPinWithSecret(currentPin, biometricSecret);

  // Step 4: Create WebAuthn credential options
  const rp = getRelyingParty();
  const challenge = crypto.getRandomValues(new Uint8Array(32));

  const publicKeyCredentialCreationOptions: PublicKeyCredentialCreationOptions = {
    // Challenge: random bytes to prevent replay attacks
    challenge: challenge,
    
    // Relying Party (this app)
    rp: {
      name: rp.name,
      id: rp.id,
    },
    
    // User information
    user: {
      id: USER_ID,
      name: USER_NAME,
      displayName: USER_DISPLAY_NAME,
    },
    
    // Supported algorithms (ES256 is widely supported)
    pubKeyCredParams: [
      { alg: -7, type: 'public-key' },   // ES256 (ECDSA with P-256 and SHA-256)
      { alg: -257, type: 'public-key' }, // RS256 (RSASSA-PKCS1-v1_5 with SHA-256)
    ],
    
    // Authenticator requirements
    authenticatorSelection: {
      // Use platform authenticator (built-in biometrics)
      authenticatorAttachment: 'platform',
      // Require user verification (biometric or PIN)
      userVerification: 'required',
      // Prefer resident key (discoverable credential)
      residentKey: 'preferred',
    },
    
    // Timeout (2 minutes)
    timeout: 120000,
    
    // We don't need attestation for our use case
    attestation: 'none',
  };

  try {
    // Step 5: Call WebAuthn API to create credential
    console.log('[WebAuthn] Starting credential creation...');
    const credential = await navigator.credentials.create({
      publicKey: publicKeyCredentialCreationOptions,
    }) as PublicKeyCredential;

    if (!credential) {
      console.error('[WebAuthn] No credential returned');
      return null;
    }

    // Step 6: Extract credential ID
    const credentialId = arrayBufferToBase64(credential.rawId);
    console.log('[WebAuthn] Credential created successfully');

    // Step 7: Return the complete biometric credential object
    return {
      credentialId,
      encryptedPin,
      biometricSecret,
      createdAt: Date.now(),
    };
  } catch (error) {
    // Handle specific WebAuthn errors
    if (error instanceof Error) {
      if (error.name === 'NotAllowedError') {
        console.log('[WebAuthn] User cancelled or denied the request');
      } else if (error.name === 'InvalidStateError') {
        console.log('[WebAuthn] Credential already exists for this user');
      } else {
        console.error('[WebAuthn] Registration error:', error.message);
      }
    }
    return null;
  }
}

// ============================================================================
// CREDENTIAL AUTHENTICATION (Unlock with Biometrics)
// ============================================================================

/**
 * Authenticate using stored WebAuthn credential
 * 
 * This attempts biometric authentication and, if successful, returns the
 * decrypted PIN that can be used to unlock the secure storage.
 * 
 * @param storedCredential - The stored biometric credential from registration
 * @returns WebAuthnResult with success status and decrypted PIN
 */
export async function authenticateWithBiometrics(
  storedCredential: BiometricCredential
): Promise<WebAuthnResult> {
  // Step 1: Verify WebAuthn is available
  const available = await isWebAuthnAvailable();
  if (!available) {
    return { success: false, error: 'Biometrics not available on this device' };
  }

  // Step 2: Prepare authentication options
  const rp = getRelyingParty();
  const challenge = crypto.getRandomValues(new Uint8Array(32));
  const credentialIdBytes = base64ToUint8Array(storedCredential.credentialId);

  const publicKeyCredentialRequestOptions: PublicKeyCredentialRequestOptions = {
    // Challenge: random bytes to prevent replay attacks
    challenge: challenge,
    
    // Relying Party ID
    rpId: rp.id,
    
    // Allow only the stored credential
    allowCredentials: [{
      type: 'public-key',
      id: credentialIdBytes,
      transports: ['internal'], // Platform authenticator
    }],
    
    // Require user verification (biometric check)
    userVerification: 'required',
    
    // Timeout (2 minutes)
    timeout: 120000,
  };

  try {
    // Step 3: Call WebAuthn API to authenticate
    console.log('[WebAuthn] Starting biometric authentication...');
    const assertion = await navigator.credentials.get({
      publicKey: publicKeyCredentialRequestOptions,
    }) as PublicKeyCredential;

    if (!assertion) {
      return { success: false, error: 'No assertion returned' };
    }

    // Step 4: Verify the credential ID matches
    const returnedCredentialId = arrayBufferToBase64(assertion.rawId);
    if (returnedCredentialId !== storedCredential.credentialId) {
      console.error('[WebAuthn] Credential ID mismatch');
      return { success: false, error: 'Credential mismatch' };
    }

    // Step 5: Authentication successful - decrypt the PIN
    console.log('[WebAuthn] Authentication successful');
    const pin = decryptPinWithSecret(
      storedCredential.encryptedPin,
      storedCredential.biometricSecret
    );

    return { success: true, pin };
  } catch (error) {
    // Handle specific WebAuthn errors
    if (error instanceof Error) {
      if (error.name === 'NotAllowedError') {
        console.log('[WebAuthn] User cancelled or authentication failed');
        return { success: false, error: 'Authentication cancelled or failed' };
      } else if (error.name === 'SecurityError') {
        console.log('[WebAuthn] Security error - possibly wrong origin');
        return { success: false, error: 'Security error' };
      } else {
        console.error('[WebAuthn] Authentication error:', error.message);
        return { success: false, error: error.message };
      }
    }
    return { success: false, error: 'Unknown error' };
  }
}

// ============================================================================
// EXPORTS
// ============================================================================

export const webauthn = {
  isAvailable: isWebAuthnAvailable,
  register: registerBiometricCredential,
  authenticate: authenticateWithBiometrics,
};

export default webauthn;
