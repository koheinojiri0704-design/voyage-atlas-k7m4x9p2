// Client-side End-to-End Encryption (PBKDF2 + AES-GCM 256-bit)
// Travel logs & memos are encrypted in the browser before touching localStorage or Firebase.

export interface EncryptedEnvelope {
  v: 1;
  iv: string;
  ct: string;
  updatedAt: number;
}

const textEncoder = new TextEncoder();
const textDecoder = new TextDecoder();

export function toBase64Url(bytes: Uint8Array): string {
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function fromBase64Url(str: string): Uint8Array {
  const padded = str.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((str.length + 3) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

export function encodeUtf8Base64Url(text: string): string {
  return toBase64Url(textEncoder.encode(text));
}

export function decodeUtf8Base64Url(encoded: string): string {
  return textDecoder.decode(fromBase64Url(encoded));
}

export function generateSalt(bytesLen = 12): string {
  const bytes = new Uint8Array(bytesLen);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

async function sha256Hex(input: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', textEncoder.encode(input));
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
}

export async function deriveRoomId(passcode: string, salt: string): Promise<string> {
  const hex = await sha256Hex(`voyage-atlas-room-v1:${salt}:${passcode.trim()}`);
  return hex.slice(0, 40);
}

const keyCache = new Map<string, CryptoKey>();

async function deriveAesKey(passcode: string, salt: string): Promise<CryptoKey> {
  const cacheKey = `${salt}::${passcode}`;
  const cached = keyCache.get(cacheKey);
  if (cached) return cached;

  const baseKey = await crypto.subtle.importKey(
    'raw',
    textEncoder.encode(passcode.trim()),
    'PBKDF2',
    false,
    ['deriveKey']
  );

  const aesKey = await crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: textEncoder.encode(`voyage-atlas-salt-v1:${salt}`),
      iterations: 100_000,
      hash: 'SHA-256',
    },
    baseKey,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );

  keyCache.set(cacheKey, aesKey);
  return aesKey;
}

export async function encryptPayload<T>(
  data: T,
  passcode: string,
  salt: string,
  updatedAt = Date.now()
): Promise<EncryptedEnvelope> {
  const key = await deriveAesKey(passcode, salt);
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const plaintext = textEncoder.encode(JSON.stringify(data));
  const cipherBuffer = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    key,
    plaintext
  );
  return {
    v: 1,
    iv: toBase64Url(iv),
    ct: toBase64Url(new Uint8Array(cipherBuffer)),
    updatedAt,
  };
}

export async function decryptPayload<T>(
  envelope: EncryptedEnvelope,
  passcode: string,
  salt: string
): Promise<T> {
  const key = await deriveAesKey(passcode, salt);
  const iv = fromBase64Url(envelope.iv);
  const ct = fromBase64Url(envelope.ct);
  try {
    const plainBuffer = await crypto.subtle.decrypt(
      { name: 'AES-GCM', iv: new Uint8Array(iv) },
      key,
      new Uint8Array(ct)
    );
    return JSON.parse(textDecoder.decode(plainBuffer)) as T;
  } catch {
    throw new Error('WRONG_PASSCODE');
  }
}

export function isEncryptedEnvelope(val: unknown): val is EncryptedEnvelope {
  if (!val || typeof val !== 'object') return false;
  const obj = val as Record<string, unknown>;
  return obj.v === 1 && typeof obj.iv === 'string' && typeof obj.ct === 'string';
}
