/**
 * The built screen against the real node of network-awai-apex, in a real Chromium with a virtual authenticator.
 *
 *   node hataraku.e2e.mts --apex <checkout of network-awai-apex> [--browser <path of a Chromium>]
 *
 * Writes evidence/hataraku-e2e.json and, for the eye, screenshots to .agent-output/. No money moves, and nothing but this
 * machine is called.
 */
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import type { Server } from "node:http";
import type { AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { parseArgs } from "node:util";
import { chromium } from "playwright-core";

const { values: a } = parseArgs({ options: { apex: { type: "string" }, browser: { type: "string" } } });
if (!a.apex) throw new Error("--apex <checkout of network-awai-apex> is needed");
const browserAt = a.browser ?? ["/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/usr/bin/chromium", "/usr/bin/google-chrome"].find((p) => existsSync(p));
if (!browserAt) throw new Error("no Chromium found; name one with --browser");
const root = resolve(import.meta.dirname, ".."), apex = resolve(a.apex), from = (f: string): Promise<any> => import(pathToFileURL(join(apex, "ontology", f)).href);
const { HatarakuNode, serveScreen } = await from("scripts/hataraku-node.mts"), { CAN_CONFINE, MarketNode, serve } = await from("scripts/market-node.mts"), { Link, appProgram, daysAgo, deploy, participationOf } = await from("scripts/market-loop.mts"), { addressOf, packageOf } = await from("otehon/resource-market.mts");
const git = (dir: string, ...x: string[]): string => execFileSync("git", ["-C", dir, ...x], { encoding: "utf8" }).trim();
const commit = (dir: string, ...paths: string[]) => ({ commit: git(dir, "rev-parse", "HEAD"), changed: git(dir, "status", "--porcelain", "--untracked-files=no", "--", ...paths) !== "" });

const work = mkdtempSync(join(tmpdir(), "hataraku-e2e-")), screen = join(work, "screen"), shots = join(root, ".agent-output", "screens");
cpSync(join(root, "ui", "dist"), screen, { recursive: true }); mkdirSync(shots, { recursive: true });
assert.ok(!readFileSync(join(screen, "app.js"), "utf8").includes(root), "the build carries a path of this machine: it is not a production build");
const results: { check: string; ok: true; seen: unknown }[] = [], saw = (check: string, seen: unknown): void => { results.push({ check, ok: true, seen }); console.log(`ok  ${check}`); };
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

// The node, large enough for one package S out of its share, and another node that asks for room.
let clock = 0;
const recorder = { secret: new Uint8Array(randomBytes(32)) }, common = { region: "jp", recorders: [addressOf(recorder.secret)], pricePerHour: "100", now: () => Math.floor(Date.now() / 1000) + clock, unconfined: !CAN_CONFINE };
const node = new HatarakuNode({ ...common, dir: join(work, "p"), hostId: "machine-1", failureDomain: "p", machine: { vcpuMilli: 32_000, memoryMiB: 65_536, diskGB: 1000, diskFreeGB: 800 }, rpIds: ["localhost"] });
const requester = new MarketNode({ ...common, dir: join(work, "r"), hostId: "r", failureDomain: "r", capacity: { total: packageOf("v1", "S").vector, controlReserve: { ...packageOf("v1", "S").vector, vcpuMilli: 0 } }, app: appProgram("requester") });
const servers: Server[] = [], listen = (s: Server, host: string, port = 0): Promise<number> => new Promise((ok) => { servers.push(s); s.listen(port, host, () => ok((s.address() as AddressInfo).port)); });
const link = async (n: any) => { const t = randomBytes(8).toString("hex"); return new Link({ url: `http://127.0.0.1:${await listen(serve(n, t), "127.0.0.1")}`, hostId: n.o.hostId }, t); };
const p = await link(node), r = await link(requester);
node.peers = { [requester.account]: r.at.url };
const lease = (): Promise<any> => deploy(r, p, [], participationOf(recorder, requester.account, daysAgo(1), []), 600);
const ask = (l: any): Promise<any> => node.use({ leaseId: l.lease.body.leaseId, fence: 1, line: "count" });
const token = randomBytes(24).toString("base64url");
let web = serveScreen(node, token, screen);
const port = await listen(web, "localhost"), home = `http://localhost:${port}/`;

const browser = await chromium.launch({ executablePath: browserAt, headless: true });
try {
  const context = await browser.newContext({ locale: "ja-JP", reducedMotion: "reduce" }), page = await context.newPage(), cdp = await context.newCDPSession(page);
  const asked: string[] = [], problems: string[] = []; let quiet = false;
  page.on("request", (q) => asked.push(q.url())); page.on("console", (m) => { if (!quiet && m.type() === "error") problems.push(m.text()); }); page.on("pageerror", (e) => problems.push(e.message));
  await cdp.send("WebAuthn.enable");
  const { authenticatorId } = await cdp.send("WebAuthn.addVirtualAuthenticator", { options: { protocol: "ctap2", transport: "internal", hasResidentKey: true, hasUserVerification: true, isUserVerified: true, automaticPresenceSimulation: true } });
  const button = (name: string) => page.getByRole("button", { name, exact: true }), text = (t: string) => page.getByText(t).first().waitFor(), notice = (t: string) => page.getByRole("status").filter({ hasText: t }).waitFor();
  const reread = () => page.evaluate(() => { document.dispatchEvent(new Event("visibilitychange")); });
  const shot = async (name: string): Promise<void> => {
    for (const [w, h] of [[360, 740], [1280, 900]] as const) for (const colorScheme of ["light", "dark"] as const) {
      await page.setViewportSize({ width: w, height: h }); await page.emulateMedia({ colorScheme });
      // As high as the page, so that the bar at the bottom is at the bottom.
      await page.setViewportSize({ width: w, height: Math.max(h, await page.evaluate(() => { document.documentElement.scrollTop = 0; return document.querySelector("main")!.parentElement!.scrollHeight; })) });
      const wide = await page.evaluate(() => document.documentElement.scrollWidth);
      assert.ok(wide <= w, `${name}: ${wide} px wide at ${w}`);
      await page.screenshot({ path: join(shots, `${name}-${w}-${colorScheme}.png`) });
    }
    await page.setViewportSize({ width: 360, height: 740 });
  };

  await page.goto(`${home}#${token}`);
  await text("資源を貸す");
  assert.equal(page.url(), home);
  saw("the token leaves the address bar", { address: "/" });
  assert.deepEqual(node.offer({ package: "S" }).reasons, ["no-signed-delegation"]);
  const before = await lease(); assert.deepEqual(before.answer.reasons, ["no-signed-delegation"]);
  assert.equal(await button("止める").count(), 0);
  saw("no offer and no lease before a signature", { offer: ["no-signed-delegation"], lease: before.answer.reasons, appsStarted: node.starts });
  await shot("1-offer");

  await button("内容を確かめる").click(); await text("この内容で承認しますか");
  const { credentials } = await cdp.send("WebAuthn.getCredentials", { authenticatorId });
  assert.deepEqual(credentials.map((c) => [c.rpId, c.isResidentCredential]), [["localhost", true]]);
  assert.deepEqual(node.offer({ package: "S" }).reasons, ["no-signed-delegation"]);
  for (const t of ["25%", "15%", "10%", "月に 30 GB まで", "公開データのアプリだけ", "支払いはありません", "このネットワークの他のノード"]) await page.getByRole("group").getByText(t).first().waitFor();
  await shot("2-confirm");
  await cdp.send("WebAuthn.setUserVerified", { authenticatorId, isUserVerified: false });
  await button("パスキーで承認する").click(); await notice("まだ何も変わっていません");
  assert.deepEqual(node.offer({ package: "S" }).reasons, ["no-signed-delegation"]);
  saw("a new passkey and a person who was not verified give nothing", { passkeys: 1, offer: ["no-signed-delegation"] });
  await cdp.send("WebAuthn.setUserVerified", { authenticatorId, isUserVerified: true });
  await button("パスキーで承認する").click(); await notice("ノードが承認を受け取りました");
  assert.equal(node.offer({ package: "S" }).ok, true);
  saw("an offer after the passkey signed", { limits: node.view().delegation.limits, taking: node.view().taking });

  const one = await lease(); assert.ok(one.answer.ok, one.answer.reasons.join()); await reread(); await text("いま動いている仕事: 1件");
  assert.ok((await ask(one)).ok);
  saw("a lease of another node runs and is on the screen", { appsStarted: node.starts });
  await shot("3-running");
  for (const y of [0, 100_000]) { await page.evaluate((v) => scrollTo(0, v), y); const b = await button("止める").boundingBox(); assert.ok(b && b.y >= 0 && b.y + b.height <= 740, `stop is at ${b?.y} after a scroll to ${y}`); }
  saw("'止める' is inside a window of 360 x 740 at the top and at the end of the page", true);

  const signal = (level: string): void => writeFileSync(join(work, "p", "host-signal.json"), JSON.stringify({ level }));
  signal("low"); await reread(); await text("「控えめに」という合図"); const low = await lease(); assert.deepEqual(low.answer.reasons, ["host-asked-for-less"]); assert.ok((await ask(one)).ok); await shot("4-low");
  signal("normal"); await reread(); await text("新しい仕事を受けています");
  saw("the machine's low signal is shown, stops new work and leaves the running one", { lease: low.answer.reasons, runningAnswers: true });

  const wider = { change: { limits: { cpuPercent: 40 } } };
  assert.equal(node.propose(wider).mode, "ask"); await reread(); await text("25% → 40%"); await shot("5-proposal");
  await button("いいえ").click(); await notice("7日間");
  const again = node.propose(wider); assert.deepEqual(again.reasons, ["asked-within-seven-days"]); assert.equal(node.view().delegation.limits.cpuPercent, 25); assert.equal(await button("いいえ").count(), 0);
  saw("a wider proposal asks; 'いいえ' changes nothing and quiets it", { shown: "25% → 40%", askedAgain: again.reasons, cpuPercent: 25 });

  await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
  let steps = 0; while (await page.evaluate(() => document.activeElement?.textContent) !== "止める") { assert.ok(++steps < 40, "the keyboard does not reach '止める'"); await page.keyboard.press("Tab"); }
  const [atStop, signatures] = [node.running.size, (await cdp.send("WebAuthn.getCredentials", { authenticatorId })).credentials[0]!.signCount];
  await page.keyboard.press("Enter"); await notice("新しい仕事は受けません");
  const after = await lease(); assert.deepEqual(after.answer.reasons, ["stopped-by-person"]); assert.ok((await ask(one)).ok); assert.equal(node.running.size, atStop);
  assert.equal((await cdp.send("WebAuthn.getCredentials", { authenticatorId })).credentials[0]!.signCount, signatures);
  saw("'止める', one press with the keyboard and no passkey: no new lease, the running one answers", { lease: after.answer.reasons, runningAnswers: true, signaturesByStop: 0 });
  await shot("6-stopped");
  await button("今すぐ止める").click(); await notice("動いていた仕事も終わりました"); await text("いま動いている仕事はありません");
  const gone = await ask(one); assert.equal(gone.ok, false);
  saw("'今すぐ止める' ends the running one", { running: gone.reasons, ended: [...node.running.values()].map((x: any) => x.ended) });

  await sleep(1100); // the node counts in seconds, and a signature has to be younger than the stop
  await button("内容を確かめる").click(); await text("また始まります"); await button("パスキーで承認する").click(); await notice("ノードが承認を受け取りました");
  const two = await lease(); assert.ok(two.answer.ok, two.answer.reasons.join());
  saw("only a new signature starts again", { lease: two.answer.ok });

  clock = 7 * 86_400 + 60; assert.equal(node.propose(wider).mode, "ask"); await reread(); await button("はい").click(); await text("この内容で承認しますか");
  assert.equal(node.view().delegation.limits.cpuPercent, 25); await button("パスキーで承認する").click(); await notice("ノードが承認を受け取りました"); assert.equal(node.view().delegation.limits.cpuPercent, 40);
  saw("after seven days it may ask again; 'はい' alone changes nothing, the signature does", { afterYes: 25, afterSignature: 40 });

  const until = Date.now() + 5000; while ([...node.running.values()].some((x: any) => !x.ended)) { assert.ok(Date.now() < until, "a lease goes on after its end"); await sleep(100); }
  await reread(); await text("いま動いている仕事はありません");
  saw("a lease that came to its end is no longer shown as running", { ended: [...node.running.values()].map((x: any) => x.ended) });

  const day = (n: number): string => new Date(Date.now() + n * 86_400_000).toISOString(), account = node.view().account;
  for (const [state, records, days] of [["lapsed", [[15, true], [16, false]], 17], ["dormant", [[15, true], [16, false], [60, false]], 61]] as const) {
    clock = days * 86_400; writeFileSync(join(work, "p", "floor.json"), JSON.stringify({ records: records.map(([n, met]) => ({ account, windowEnd: day(n), met, receiptRootCid: "" })), points: 40_500_000 }));
    const f = node.view().floor; assert.equal(f.state, state); await reread(); await text(state === "lapsed" ? "お休み中（猶予の期間）" : "期間は終わっています");
    const [download] = await Promise.all([page.waitForEvent("download"), button("自分のデータを書き出す").click()]), file = readFileSync(await download.path(), "utf8");
    assert.equal(JSON.parse(file).node, node.nodeDid); assert.ok(!file.includes(token) && !/PRIVATE|secret/i.test(file));
    await button("出金する").click(); await notice("0 TEST-EN"); await shot(`7-${state}`);
    saw(`${state}: export and withdrawal are there and work`, { points: f.points, remaining: f.remaining, graceDaysLeft: f.graceDaysLeft, gated: f.gated.length, exportBytes: file.length, blocked: node.view().blocked });
  }

  quiet = true; web.closeAllConnections(); await new Promise((ok) => web.close(ok)); await reread(); await text("ノードが答えません");
  assert.equal(await page.getByText("参加の状態").count(), 0); assert.equal(await button("出金する").isEnabled(), true); await shot("8-silent");
  web = serveScreen(node, token, screen); await listen(web, "localhost", port); await button("もう一度聞く").click(); await text("参加の状態");
  saw("a silent node is said to be silent, nothing old stays, and a retry brings it back", true);

  assert.deepEqual([...new Set(asked.map((u) => new URL(u).protocol === "data:" || u.startsWith("blob:") ? "local" : new URL(u).origin))].filter((o) => o !== "local"), [home.slice(0, -1)]); assert.deepEqual(problems, []);
  const kept = await page.evaluate(() => Object.keys(localStorage)); assert.deepEqual(kept, ["hataraku:passkey"]);
  saw("the page called only its own origin, broke no rule of the CSP and keeps only the public key", { requests: asked.length, localStorage: kept });

  writeFileSync(join(root, "evidence", "hataraku-e2e.json"), `${JSON.stringify({
    schema: "awai.hataraku.e2e.v1", observedAt: new Date().toISOString(), app: commit(root, "ui", "osdk", "e2e"), apex: commit(apex, "ontology/scripts", "ontology/otehon/*.mts"), browser: `Chromium ${browser.version()}`, node: process.version, platform: process.platform, confined: CAN_CONFINE,
    passkey: "A virtual authenticator of the browser was used (WebAuthn.addVirtualAuthenticator). No person's passkey was used, and no person confirmed anything.",
    fundsMoved: false, results,
    notShown: ["a real passkey device", "another browser engine", "another machine as the requester: both nodes ran on this one", "passing days: the node's clock was moved forward", "points measured from work: floor.json was written by this test"],
  }, null, 2)}\n`);
} finally {
  await browser.close(); node.close(); requester.close(); for (const s of servers) { s.closeAllConnections(); s.close(); }
  rmSync(work, { recursive: true, force: true });
}
