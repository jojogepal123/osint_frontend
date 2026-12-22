// Encrypts a sensitive query-string value (phone/email search, admin log
// search text) with AES-256-GCM via the browser's native Web Crypto API, so
// it shows up as an opaque blob in the Network tab / browser history / server
// logs instead of plain text. Decrypted server-side by App\Support\QueryCrypto
// (must share the same VITE_QUERY_ENC_KEY / QUERY_ENC_KEY hex key).
//
// Wire format: base64url( iv (12 bytes) + ciphertext + tag (16 bytes) ).

const KEY_HEX = import.meta.env.VITE_QUERY_ENC_KEY || "";

function hexToBytes(hex) {
  const bytes = new Uint8Array(hex.length / 2);
  for (let i = 0; i < bytes.length; i++) {
    bytes[i] = parseInt(hex.substring(i * 2, i * 2 + 2), 16);
  }
  return bytes;
}

function bytesToBase64Url(bytes) {
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

let cachedKeyPromise = null;

function getKey() {
  if (!KEY_HEX || KEY_HEX.length !== 64) return null;
  if (!cachedKeyPromise) {
    cachedKeyPromise = crypto.subtle.importKey(
      "raw",
      hexToBytes(KEY_HEX),
      { name: "AES-GCM" },
      false,
      ["encrypt"],
    );
  }
  return cachedKeyPromise;
}

/**
 * Encrypts `value` for use as a `q` query param. Falls back to returning
 * `value` unchanged if no key is configured or encryption isn't available,
 * so the feature degrades gracefully instead of breaking search.
 */
export async function encryptQueryParam(value) {
  try {
    const key = await getKey();
    if (!key || typeof value !== "string" || value === "") return value;

    const iv = crypto.getRandomValues(new Uint8Array(12));
    const ciphertext = new Uint8Array(
      await crypto.subtle.encrypt(
        { name: "AES-GCM", iv },
        key,
        new TextEncoder().encode(value),
      ),
    );

    const combined = new Uint8Array(iv.length + ciphertext.length);
    combined.set(iv, 0);
    combined.set(ciphertext, iv.length);

    return bytesToBase64Url(combined);
  } catch {
    return value;
  }
}

/** True if a VITE_QUERY_ENC_KEY is configured, i.e. encryption will actually run. */
export const queryCryptoEnabled = Boolean(KEY_HEX && KEY_HEX.length === 64);
