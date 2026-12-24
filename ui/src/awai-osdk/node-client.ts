// The transport of the generated OSDK client: it answers the client's Foundry v2 REST calls from the person's own node.
// Objects are cut out of the node's `view()`, Actions are calls to the node. Nothing is kept here, so there is one truth.
// Made from the on-device kit of network-awai/app-memo (ui/src/awai-osdk/engine.ts), without its journal and queries.
import { createClient, type Client } from "@osdk/client";
import metadata from "../../../osdk/ontology-metadata.json" with { type: "json" };
import { ONTOLOGY_API_NAME, ONTOLOGY_DISPLAY_NAME, ONTOLOGY_RID } from "../../../osdk/constants.mts";
import { reasonText } from "../texts.ts";

type Row = Record<string, unknown>;
export type Reply = { readonly ok: boolean; readonly reasons: readonly string[]; readonly [k: string]: unknown };
export interface Limits { readonly cpuPercent: number; readonly ramPercent: number; readonly diskPercent: number; readonly transferGBMonth: number; readonly apps: string }
/** What the node made for the person to sign, and the bytes the passkey signs. */
export interface Prepared { readonly body: { readonly account: string; readonly nodeDid: string; readonly scope: readonly string[]; readonly limits: Limits; readonly issuedAt: string; readonly validUntil: string }; readonly payload: string }

/** "silent": no answer, so nothing is known. "refused": this page does not have the node's token. "part": the answer lacks this part. */
export class NodeError extends Error { readonly kind: "silent" | "refused" | "part"; constructor(kind: "silent" | "refused" | "part") { super(kind); this.kind = kind; } }

/** Placeholder origin of the OSDK client; `fetch` below answers it and only ever calls this page's own origin. */
const ORIGIN = "https://ontology.awai.invalid";
const json = (x: unknown, status = 200): Response => new Response(JSON.stringify(x), { status, headers: { "content-type": "application/json" } });
const types = metadata.objectTypes as unknown as Record<string, { objectType: { primaryKey: string; titleProperty: string }; linkTypes: unknown[] }>;
const actions = metadata.actionTypes as unknown as Record<string, unknown>;

const obj = (x: unknown): Row => { if (typeof x !== "object" || x === null || Array.isArray(x)) throw new NodeError("part"); return x as Row; };
const arr = (x: unknown): Row[] => { if (!Array.isArray(x)) throw new NodeError("part"); return x.map(obj); };

/** Each object type from its part of the view. A part that is missing fails alone. */
const ROWS: Record<string, (v: Row) => Row[]> = {
  HatarakuNode: (v) => {
    const n = obj(v.node), m = obj(n.machine), d = obj(v.defaults), l = obj(d.limits);
    return [{ nodeDid: n.did, hostId: n.hostId, region: n.region, account: v.account, vcpuMilli: m.vcpuMilli, memoryMiB: m.memoryMiB, diskGB: m.diskGB, taking: v.taking, blocked: v.blocked, stoppedAt: v.stoppedAt, hostSignal: v.hostSignal, tier: v.tier, stopCosts: v.stopCosts,
      defaultCpuPercent: l.cpuPercent, defaultRamPercent: l.ramPercent, defaultDiskPercent: l.diskPercent, defaultTransferGBMonth: l.transferGBMonth, defaultDays: d.days }];
  },
  ResourceDelegation: (v) => {
    if (v.delegation === null) return [];
    const d = obj(v.delegation);
    return [{ nodeDid: obj(v.node).did, ...obj(d.limits), scope: d.scope, issuedAt: d.issuedAt, validUntil: d.validUntil, transferLeftGB: (v.transferGB as Row | undefined)?.left }];
  },
  ContributionStanding: (v) => { const f = obj(v.floor); return [{ nodeDid: obj(v.node).did, state: f.state, points: f.points, remaining: f.remaining, needed: f.needed, graceDaysLeft: f.graceDaysLeft, gated: f.gated }]; },
  ResourceLease: (v) => arr(v.leases).map((x) => ({ leaseId: x.leaseId, package: x.package, until: x.until, ended: x.ended })),
  HatarakuProposal: (v) => arr(v.proposals).map((x) => { const c = obj(x.change); return { proposalId: x.id, ...(c.limits as Row | undefined), scope: c.scope, validUntil: c.validUntil, widens: x.widens, proposedAt: x.proposedAt }; }),
};

export class NodeClient {
  readonly #token: string; readonly #fetch: typeof fetch; #view: Promise<Reply> | null = null;
  constructor(token: string, f: typeof fetch = (a, b) => globalThis.fetch(a, b)) { this.#token = token; this.#fetch = f; }

  /** One call to the node. Throws when it did not answer; a refusal with reasons is an answer. */
  async call(name: string, params: unknown = {}): Promise<Reply> {
    let status: number, body: Partial<Reply>;
    try {
      const r = await this.#fetch(`/api/${name}`, { method: "POST", headers: { "content-type": "application/json", "x-hataraku": this.#token }, body: JSON.stringify(params), signal: AbortSignal.timeout(8000) });
      status = r.status; body = await r.json() as Partial<Reply>;
    } catch { throw new NodeError("silent"); }
    if (typeof body.ok !== "boolean") throw new NodeError(status === 401 || status === 403 ? "refused" : "silent");
    return { reasons: [], ...body } as Reply;
  }
  /** The next objects come from a new reading; all of them from the same one. */
  forget(): void { this.#view = null; }
  #read(): Promise<Reply> { return (this.#view ??= this.call("view")); }

  async #rows(type: string): Promise<Row[]> {
    const { primaryKey, titleProperty } = types[type]!.objectType;
    return ROWS[type]!(await this.#read()).map((row) => ({
      __apiName: type, __primaryKey: row[primaryKey], __title: String(row[titleProperty]), __rid: `ri.awai.node.object.${type}.${String(row[primaryKey])}`,
      ...Object.fromEntries(Object.entries(row).filter(([, x]) => x !== undefined && x !== null)),
    }));
  }
  async #act(name: string, p: Row, only: boolean): Promise<Reply> {
    switch (name) {
      case "delegate-resources": {
        if (only) return this.call("prepare", { limits: { cpuPercent: p.cpuPercent, ramPercent: p.ramPercent, diskPercent: p.diskPercent, transferGBMonth: p.transferGBMonth, apps: "public-data" }, scope: p.scope, days: p.days });
        return typeof p.signedDelegation === "string" ? this.call("delegate", { delegation: JSON.parse(p.signedDelegation) }) : { ok: false, reasons: ["no-signed-delegation"] };
      }
      // A stop is never held back by a check: VALIDATE_ONLY only shows that the node answers.
      case "stop-contributing": return this.call(only ? "view" : "stop");
      case "stop-contributing-now": return this.call(only ? "view" : "stop-now");
      case "answer-proposal": {
        if (!only) return this.call("answer", { id: p.objectToModifyParameter, yes: p.answer === "yes" });
        const open = arr((await this.call("view")).proposals).some((x) => x.id === p.objectToModifyParameter);
        return { ok: open, reasons: open ? [] : ["no-such-proposal"] };
      }
      default: return { ok: false, reasons: ["no-such-method"] };
    }
  }

  readonly fetch: typeof fetch = async (input, init) => {
    const q = new Request(input, init), url = new URL(q.url), seg = url.pathname.split("/").filter(Boolean).slice(4).map(decodeURIComponent); // after /api/v2/ontologies/<rid>
    if (url.origin !== ORIGIN) throw new Error("only the ontology of this page's own node");
    try {
      if (q.method === "GET") {
        if (seg.length === 0) return json({ apiName: ONTOLOGY_API_NAME, rid: ONTOLOGY_RID, displayName: ONTOLOGY_DISPLAY_NAME, description: "" });
        const found = seg[0] === "actionTypes" ? actions[seg[1]!] : seg[0] === "objectTypes" ? (seg[2] === "outgoingLinkTypes" ? { data: types[seg[1]!]?.linkTypes ?? [] } : seg[2] === "fullMetadata" ? types[seg[1]!] : types[seg[1]!]?.objectType) : undefined;
        if (found) return json(found);
      } else if (seg[0] === "objectSets" && seg[1] === "loadObjects") {
        const set = (await q.json() as { objectSet: { type: string; objectType: string } }).objectSet;
        if (set.type === "base" && Object.hasOwn(ROWS, set.objectType)) { const data = await this.#rows(set.objectType); return json({ data, totalCount: String(data.length) }); }
      } else if (seg[0] === "actions" && seg[2] === "apply") {
        const b = await q.json() as { parameters: Row; options?: { mode?: string } }, only = b.options?.mode === "VALIDATE_ONLY", r = await this.#act(seg[1]!, b.parameters, only);
        const validation = { result: r.ok ? "VALID" : "INVALID", parameters: {}, submissionCriteria: r.ok ? [] : [{ result: "INVALID", configuredFailureMessage: r.reasons.map(reasonText).join(" ") }], ...(only && r.ok && r.body ? { prepared: { body: r.body, payload: r.payload } } : {}) };
        return json({ validation, ...(only || !r.ok ? {} : { edits: { type: "edits", edits: [], addedObjectCount: 0, modifiedObjectsCount: 0, deletedObjectsCount: 0, addedLinksCount: 0, deletedLinksCount: 0 } }) });
      }
      return json({ errorCode: "NOT_FOUND", errorName: "NotFound", parameters: {} }, 404);
    } catch (e) {
      // A 4xx, so that the client does not try again by itself: the screen says what happened and the person decides.
      return json({ errorCode: "CUSTOM_CLIENT", errorName: e instanceof NodeError ? e.kind : "silent", parameters: {} }, 400);
    }
  };
  createClient(): Client { return createClient(ORIGIN, ONTOLOGY_RID, async () => "not-used", {}, this.fetch); }
}

/** What went wrong with a call, whether it came through the OSDK client or not. */
export function kindOf(e: unknown): NodeError["kind"] | null {
  const k = e instanceof NodeError ? e.kind : (e as { errorName?: string } | null)?.errorName;
  return k === "silent" || k === "refused" || k === "part" ? k : null;
}
