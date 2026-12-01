// AES-256-GCM authenticated encryption using Web Crypto API (Deno runtime)
const TEXT_ENCODER = new TextEncoder();
const TEXT_DECODER = new TextDecoder();

function toBase64(bytes: Uint8Array): string {
  return btoa(String.fromCharCode(...bytes));
}

function fromBase64(b64: string): Uint8Array {
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) {
    bytes[i] = bin.charCodeAt(i);
  }
  return bytes;
}

function toArrayBuffer(bytes: Uint8Array): ArrayBuffer {
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  return copy.buffer;
}

async function getAesKey(): Promise<CryptoKey> {
  const rawKey = Deno.env.get('MOODLE_ENCRYPTION_KEY') ?? '';
  if (!rawKey || rawKey.length < 32) {
    throw new Error('Server encryption key is missing or too short (minimum 32 characters).');
  }
  const keyHash = await crypto.subtle.digest(
    'SHA-256',
    toArrayBuffer(TEXT_ENCODER.encode(rawKey))
  );
  return crypto.subtle.importKey('raw', keyHash, { name: 'AES-GCM' }, false, [
    'encrypt',
    'decrypt',
  ]);
}

export async function encryptFeedUrl(
  plaintext: string
): Promise<{ ciphertext: string; iv: string }> {
  const key = await getAesKey();
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const encrypted = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv: toArrayBuffer(iv) },
    key,
    toArrayBuffer(TEXT_ENCODER.encode(plaintext))
  );
  return {
    ciphertext: toBase64(new Uint8Array(encrypted)),
    iv: toBase64(iv),
  };
}

export async function decryptFeedUrl(
  ciphertextB64: string,
  ivB64: string
): Promise<string> {
  const key = await getAesKey();
  const iv = fromBase64(ivB64);
  const ciphertext = fromBase64(ciphertextB64);
  const decrypted = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv: toArrayBuffer(iv) },
    key,
    toArrayBuffer(ciphertext)
  );
  return TEXT_DECODER.decode(decrypted);
}
