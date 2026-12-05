export const ADMIN_SESSION_COOKIE = "bookshelf_admin_session";
export const SESSION_DURATION_SECONDS = 60 * 60 * 24 * 7;

const encoder = new TextEncoder();

export async function verifyAdminPassword(candidate: string): Promise<boolean> {
  const configuredPassword = process.env.ADMIN_PASSWORD;
  if (!configuredPassword) return false;

  const [candidateDigest, configuredDigest] = await Promise.all([
    crypto.subtle.digest("SHA-256", encoder.encode(candidate)),
    crypto.subtle.digest("SHA-256", encoder.encode(configuredPassword)),
  ]);
  const candidateBytes = new Uint8Array(candidateDigest);
  const configuredBytes = new Uint8Array(configuredDigest);

  let difference = 0;
  for (let index = 0; index < candidateBytes.length; index += 1) {
    difference |= candidateBytes[index] ^ configuredBytes[index];
  }
  return difference === 0;
}

export async function createSessionToken(): Promise<string> {
  const key = await importSessionKey();
  if (!key) throw new Error("SESSION_SECRET is missing or too short");

  const expiresAt = Date.now() + SESSION_DURATION_SECONDS * 1000;
  const payload = String(expiresAt);
  const signature = await crypto.subtle.sign(
    "HMAC",
    key,
    encoder.encode(payload),
  );
  return `${payload}.${toBase64Url(new Uint8Array(signature))}`;
}

export async function verifySessionToken(
  token: string | undefined,
): Promise<boolean> {
  if (!token) return false;

  const [expiresAtValue, signatureValue, extra] = token.split(".");
  const expiresAt = Number(expiresAtValue);
  if (
    extra !== undefined ||
    !Number.isSafeInteger(expiresAt) ||
    expiresAt <= Date.now()
  ) {
    return false;
  }

  const signature = fromBase64Url(signatureValue);
  if (!signature || signature.byteLength !== 32) return false;

  const key = await importSessionKey();
  if (!key) return false;
  const signatureBuffer = new ArrayBuffer(signature.byteLength);
  new Uint8Array(signatureBuffer).set(signature);

  return crypto.subtle.verify(
    "HMAC",
    key,
    signatureBuffer,
    encoder.encode(expiresAtValue),
  );
}

async function importSessionKey(): Promise<CryptoKey | null> {
  const secret = process.env.SESSION_SECRET;
  if (!secret || encoder.encode(secret).byteLength < 32) return null;

  return crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"],
  );
}

function toBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary)
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

function fromBase64Url(value: string): Uint8Array | null {
  if (!/^[\w-]+$/.test(value)) return null;

  try {
    const base64 = value.replace(/-/g, "+").replace(/_/g, "/");
    const binary = atob(base64.padEnd(Math.ceil(base64.length / 4) * 4, "="));
    return Uint8Array.from(binary, (character) => character.charCodeAt(0));
  } catch {
    return null;
  }
}
