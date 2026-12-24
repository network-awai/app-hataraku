import type { Client, Osdk } from "@osdk/client";
import { useCallback, useEffect, useRef, useState } from "react";
import { ContributionStanding, HatarakuNode, HatarakuProposal, ResourceDelegation, ResourceLease } from "@hataraku/osdk";
import { kindOf, type NodeClient } from "./awai-osdk/node-client.ts";

/** `undefined`: this part of the node's answer could not be read. `null` or an empty list: the node says there is none. */
export interface Reading {
  readonly node: Osdk.Instance<HatarakuNode> | undefined;
  readonly delegation: Osdk.Instance<ResourceDelegation> | null | undefined;
  readonly standing: Osdk.Instance<ContributionStanding> | undefined;
  readonly leases: readonly Osdk.Instance<ResourceLease>[] | undefined;
  readonly proposals: readonly Osdk.Instance<HatarakuProposal>[] | undefined;
}
export type Seen = { readonly phase: "loading" | "silent" | "refused" } | { readonly phase: "ready"; readonly now: Reading };

/**
 * The node's state, read again every five seconds. One reading fills the whole screen or none of it: when the node does
 * not answer, what was seen before is dropped, so an old "running" cannot stand there as if it were true.
 */
export function useNode(node: NodeClient, client: Client): { readonly seen: Seen; readonly refresh: () => Promise<void> } {
  const [seen, setSeen] = useState<Seen>({ phase: "loading" }), last = useRef<Promise<void>>(Promise.resolve()), waiting = useRef(0);
  const refresh = useCallback(() => (waiting.current++, last.current = last.current.then(async () => {
    node.forget();
    const got = await Promise.allSettled([client(HatarakuNode).fetchPage(), client(ResourceDelegation).fetchPage(), client(ContributionStanding).fetchPage(), client(ResourceLease).fetchPage(), client(HatarakuProposal).fetchPage()]);
    const failed = got.flatMap((r) => (r.status === "rejected" ? [kindOf(r.reason) ?? "part"] : [])), bad = failed.find((k) => k !== "part");
    if (bad === "silent" || bad === "refused") return setSeen({ phase: bad });
    const [n, d, s, l, p] = got;
    setSeen({ phase: "ready", now: {
      node: n.status === "fulfilled" ? n.value.data[0] : undefined, delegation: d.status === "fulfilled" ? d.value.data[0] ?? null : undefined, standing: s.status === "fulfilled" ? s.value.data[0] : undefined,
      leases: l.status === "fulfilled" ? l.value.data : undefined, proposals: p.status === "fulfilled" ? p.value.data : undefined,
    } });
  }).finally(() => { waiting.current--; })), [node, client]);
  useEffect(() => {
    void refresh();
    const again = (): void => { if (document.visibilityState !== "hidden" && waiting.current === 0) void refresh(); }, timer = setInterval(again, 5000);
    document.addEventListener("visibilitychange", again);
    return () => { clearInterval(timer); document.removeEventListener("visibilitychange", again); };
  }, [refresh]);
  return { seen, refresh };
}
