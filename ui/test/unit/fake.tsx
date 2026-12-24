import { render } from "@testing-library/react";
import { vi } from "vitest";
import { App } from "../../src/App.tsx";
import { NodeClient } from "../../src/awai-osdk/node-client.ts";

export const LIMITS = { cpuPercent: 25, ramPercent: 15, diskPercent: 10, transferGBMonth: 30, apps: "public-data" };
export const DELEGATION = { limits: LIMITS, scope: ["compute"], issuedAt: "2026-12-25T00:00:00.000Z", validUntil: "2027-01-24T00:00:00.000Z" };
export const LEASE = { leaseId: "0x01", package: "S", until: "2026-12-25T03:00:00.000Z", ended: null as string | null };
type Any = Record<string, any>;

/** The node's view as `HatarakuNode.view()` gives it, before anything was signed. */
export const VIEW = (): Any => ({
  ok: true, status: 200, reasons: [], schema: "awai.hataraku.v1", node: { did: "did:pkh:eip155:31337:0xaa", hostId: "machine-1", region: "jp", machine: { vcpuMilli: 32_000, memoryMiB: 65_536, diskGB: 1000, diskFreeGB: 800 } },
  account: null, defaults: { limits: LIMITS, days: 30 }, delegation: null, stoppedAt: null, hostSignal: "normal", taking: false, blocked: ["no-signed-delegation"], tier: 0, stopCosts: "nothing",
  floor: { needed: 100, state: "onboarding", points: 40, remaining: 60, graceDaysLeft: 14, gated: [], buttons: ["export-own-data", "withdraw", "start-contributing"] },
  transferGB: { limit: 0, left: 0 }, leases: [], offers: 0, proposals: [],
});
export const RUNNING = (): Any => ({ ...VIEW(), account: "account:p256:other", delegation: DELEGATION, taking: true, blocked: [], transferGB: { limit: 30, left: 29.5 }, leases: [LEASE] });

const KEY = Uint8Array.from({ length: 65 }, (_, i) => (i === 0 ? 4 : i));
/** Answers like the real node, in memory. `down` and `answers` make it fail. */
export function fakeNode(view: Any = VIEW()) {
  const calls: { name: string; params: Any }[] = [], n = {
    view, calls, down: false, answers: {} as Record<string, () => unknown>, names: () => calls.map((c) => c.name).filter((x) => x !== "view"),
    fetch: vi.fn(async (url: string | URL | Request, init?: RequestInit): Promise<Response> => {
      const name = String(url).replace("/api/", ""), p = JSON.parse(String(init?.body)) as Any, reply = (x: unknown, status = 200): Response => new Response(JSON.stringify(x), { status });
      calls.push({ name, params: p });
      if (n.down) throw new TypeError("Failed to fetch");
      if (n.answers[name]) return reply(await n.answers[name]());
      const v = n.view;
      switch (name) {
        case "view": return reply(v);
        case "pair": v.account = `account:p256:${Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", KEY)), (b) => b.toString(16).padStart(2, "0")).join("")}`; return reply({ ok: true, status: 200, reasons: [], account: v.account });
        case "prepare": { const body = { account: v.account, nodeDid: v.node.did, scope: p.scope, limits: p.limits, issuedAt: "2026-12-25T00:00:00.000Z", validUntil: new Date(Date.UTC(2026, 11, 25) + p.days * 86_400_000).toISOString() }; return reply({ ok: true, status: 200, reasons: [], body, payload: btoa(JSON.stringify(body)).replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/, "") }); }
        case "delegate": Object.assign(v, { proposals: [], delegation: { limits: p.delegation.limits, scope: p.delegation.scope, issuedAt: p.delegation.issuedAt, validUntil: p.delegation.validUntil }, stoppedAt: null, taking: true, blocked: [] }); return reply(v);
        case "stop": case "stop-now": Object.assign(v, { stoppedAt: "2026-12-25T01:00:00.000Z", taking: false, blocked: ["stopped-by-person"], ...(name === "stop-now" ? { leases: v.leases.map((l: Any) => ({ ...l, ended: "stopped-by-provider" })) } : {}) }); return reply(v);
        case "answer": if (!p.yes) v.proposals = v.proposals.filter((x: Any) => x.id !== p.id); return reply(v); // a yes leaves it open until the signature
        case "export": return reply({ ok: true, status: 200, reasons: [], state: {} });
        case "withdraw": return reply({ ok: true, status: 200, reasons: [], unit: "TEST-EN", amount: "0", why: "no-payments-yet" });
        default: return reply({}, 404);
      }
    }),
  };
  return n;
}
export type FakeNode = ReturnType<typeof fakeNode>;
export const show = (n: FakeNode) => render(<App node={new NodeClient("t0ken", n.fetch as unknown as typeof fetch)} />);

/** A passkey that says yes, or does what `get` says. It signs nothing real: the end-to-end test does that. */
export function fakePasskey(get?: () => Promise<unknown>) {
  const response = { authenticatorData: Uint8Array.of(1).buffer, clientDataJSON: Uint8Array.of(2).buffer, signature: Uint8Array.of(3).buffer };
  const credentials = {
    create: vi.fn(async (_: CredentialCreationOptions) => ({ rawId: Uint8Array.of(9, 9).buffer, response: { getPublicKey: () => Uint8Array.from([...Array(26).fill(48), ...KEY]).buffer } })),
    get: vi.fn(async (_: CredentialRequestOptions) => (get ? get() : { response })),
  };
  Object.defineProperty(navigator, "credentials", { value: credentials, configurable: true });
  return credentials;
}
