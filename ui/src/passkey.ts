// The owner's passkey. The private key never leaves the authenticator; the public key and the credential's id may stay here.
export interface SavedKey { readonly accountKey: string; readonly credentialId: string }
export interface Proof { readonly accountKey: string; readonly rpId: string; readonly authenticatorData: string; readonly clientDataJSON: string; readonly signature: string }
const RP_ID = "localhost", SAVED = "hataraku:passkey";

const bytes = (s: string): Uint8Array<ArrayBuffer> => Uint8Array.from(atob(s.replaceAll("-", "+").replaceAll("_", "/")), (c) => c.charCodeAt(0));
export const base64url = (b: ArrayBuffer | Uint8Array): string => btoa(Array.from(new Uint8Array(b), (x) => String.fromCharCode(x)).join("")).replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/, "");
const random = (n: number): Uint8Array<ArrayBuffer> => crypto.getRandomValues(new Uint8Array(n));

export function savedKey(): SavedKey | null {
  try { const k = JSON.parse(localStorage.getItem(SAVED) ?? "null") as SavedKey | null; return typeof k?.accountKey === "string" && typeof k.credentialId === "string" ? k : null; } catch { return null; }
}
/** The name the node gives this key's owner (`accountIdOf`). */
export async function accountOf(k: SavedKey): Promise<string> {
  return `account:p256:${Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", bytes(k.accountKey))), (b) => b.toString(16).padStart(2, "0")).join("")}`;
}
export async function createKey(): Promise<SavedKey> {
  const c = await navigator.credentials.create({ publicKey: {
    rp: { id: RP_ID, name: "Hataraku" }, user: { id: random(16), name: "Hataraku", displayName: "Hataraku" }, challenge: random(32),
    pubKeyCredParams: [{ type: "public-key", alg: -7 }], authenticatorSelection: { userVerification: "required", residentKey: "preferred" }, attestation: "none",
  } }) as PublicKeyCredential | null;
  const spki = (c?.response as AuthenticatorAttestationResponse | undefined)?.getPublicKey(), point = spki ? new Uint8Array(spki).slice(-65) : null;
  if (!c || point?.length !== 65 || point[0] !== 4) throw new Error("not a P-256 passkey");
  const k = { accountKey: base64url(point), credentialId: base64url(c.rawId) };
  localStorage.setItem(SAVED, JSON.stringify(k));
  return k;
}
/** Signs exactly the bytes the node prepared: the challenge is their SHA-256. */
export async function signPayload(k: SavedKey, payload: string): Promise<Proof> {
  const c = await navigator.credentials.get({ publicKey: {
    rpId: RP_ID, challenge: await crypto.subtle.digest("SHA-256", bytes(payload)), allowCredentials: [{ type: "public-key", id: bytes(k.credentialId) }], userVerification: "required",
  } }) as PublicKeyCredential | null;
  if (!c) throw new Error("no assertion");
  const r = c.response as AuthenticatorAssertionResponse;
  return { accountKey: k.accountKey, rpId: RP_ID, authenticatorData: base64url(r.authenticatorData), clientDataJSON: base64url(r.clientDataJSON), signature: base64url(r.signature) };
}
