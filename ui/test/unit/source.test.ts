import { readFileSync, readdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { NodeClient } from "../../src/awai-osdk/node-client.ts";
import { takeToken } from "../../src/token.ts";

const src = resolve(import.meta.dirname, "../../src"), files = (readdirSync(src, { recursive: true }) as string[]).filter((f) => /\.(tsx?|css|html)$/.test(f));
const read = (f: string) => readFileSync(join(src, f), "utf8");

describe("the source", () => {
  const bad = /\bstyle=\{|dangerouslySetInnerHTML|innerHTML|\b(?:alert|confirm|prompt)\(|XMLHttpRequest|WebSocket|EventSource|sendBeacon|@keyframes|animation|transition|--awai-error|console\./;
  it.each(files)("%s: no inline style, HTML injection, blocking dialog, motion, alarm colour or log", (f) => expect(read(f)).not.toMatch(bad));
  it("control: the check does find them", () => { for (const x of ["<p style={{}}>", "@keyframes x", "console.log(token)", "color:var(--awai-error)"]) expect(x).toMatch(bad); });
  it("only the transport calls the network, and the page only its own origin", () => {
    expect(files.filter((f) => /\bfetch\(/.test(read(f)))).toEqual(["awai-osdk/node-client.ts"]);
    expect(read("index.html")).toContain("connect-src 'self'"); expect(read("index.html")).toContain("script-src 'self'");
  });
  it("every Action of the ontology is used by the screen", () => { for (const a of ["delegateResources", "stopContributing", "stopContributingNow", "answerProposal"]) expect(read("HatarakuScreen.tsx")).toContain(`useOsdkAction(${a})`); });
});

describe("the token", () => {
  afterEach(() => history.replaceState(null, "", "/"));
  it("leaves the address bar, stays in this tab only and goes to the node in the header", async () => {
    location.hash = "t0ken"; expect(takeToken()).toBe("t0ken"); expect(location.href).not.toContain("t0ken"); expect(takeToken()).toBe("t0ken");
    expect(JSON.stringify({ ...localStorage })).not.toContain("t0ken");
    let seen: RequestInit | undefined, url = ""; await new NodeClient("t0ken", (async (u: string, i: RequestInit) => { url = u; seen = i; return new Response('{"ok":true}'); }) as never).call("view");
    expect([url, seen!.method, (seen!.headers as Record<string, string>)["x-hataraku"]]).toEqual(["/api/view", "POST", "t0ken"]);
  });
  it("control: without one there is none", () => expect(takeToken()).toBe(""));
});
