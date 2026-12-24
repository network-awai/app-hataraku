import { act, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { DELEGATION, LEASE, LIMITS, RUNNING, VIEW, fakeNode, fakePasskey, show, type FakeNode } from "./fake.tsx";

const button = (name: string) => screen.findByRole("button", { name }), noButton = (name: string) => expect(screen.queryByRole("button", { name })).toBeNull();
const said = () => screen.getByRole("status").textContent, text = () => document.body.textContent ?? "";
const press = async (name: string) => userEvent.click(await button(name));
const ready = () => screen.findByText("参加の状態");
async function toConfirm(n: FakeNode) { show(n); await press("内容を確かめる"); return screen.findByRole("group", { name: "この内容で承認しますか" }); }

describe("1. the offer, before any signature", () => {
  it("shows on one card what is given, the limits, for how long, no money, to whom and which data", async () => {
    const n = fakeNode(); fakePasskey(); show(n);
    const card = (await screen.findByRole("heading", { name: "資源を貸す" })).closest("section")!, has = within(card);
    expect(["CPU（%）", "メモリー（%）", "ディスク（%）", "通信（月に GB まで）", "期間（日）"].map((l) => (has.getByLabelText(l) as HTMLInputElement).value)).toEqual(["25", "15", "10", "30", "30"]);
    for (const t of ["公開データのアプリだけ", "支払いはありません。お金を預けることもありません。", "このネットワークの他のノード", "この機械の貸せる大きさ、地域", "machine-1", "8 コア（全部で 32 コア）"]) expect(card).toHaveTextContent(t);
    expect(n.names()).toEqual([]);
  });
  it("takes the defaults from the node, not from itself (control: other defaults)", async () => {
    show(fakeNode({ ...VIEW(), defaults: { limits: { ...LIMITS, cpuPercent: 7 }, days: 3 } }));
    expect(await screen.findByLabelText("CPU（%）")).toHaveValue(7);
    expect(screen.getByLabelText("期間（日）")).toHaveValue(3);
  });
  it("shows the node's body for the signature, not what was typed, and signs exactly that text", async () => {
    const n = fakeNode(), keys = fakePasskey();
    const body = { account: "account:p256:x", nodeDid: n.view.node.did, scope: ["compute"], limits: { ...LIMITS, cpuPercent: 24 }, issuedAt: "2026-12-25T00:00:00.000Z", validUntil: "2027-02-01T03:00:00.000Z" };
    n.answers.prepare = () => ({ ok: true, reasons: [], body, payload: "aGVsbG8" });
    const card = await toConfirm(n);
    expect(card).toHaveTextContent("24%"); expect(card).not.toHaveTextContent("25%"); expect(card).toHaveTextContent("2027年2月1日まで");
    for (const t of ["公開データのアプリだけ", "支払いはありません", "このネットワークの他のノード", "machine-1"]) expect(card).toHaveTextContent(t);
    expect(card).toHaveFocus();
    expect(n.names()).toEqual(["pair", "prepare"]);
    await press("パスキーで承認する");
    await waitFor(() => expect(said()).toBe("ノードが承認を受け取りました。"));
    const hash = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode("hello"))), asked = keys.get.mock.calls[0]![0].publicKey!;
    expect(new Uint8Array(asked.challenge as ArrayBuffer)).toEqual(hash);
    expect([asked.rpId, asked.userVerification]).toEqual(["localhost", "required"]);
    expect(n.calls.find((c) => c.name === "delegate")!.params).toEqual({ delegation: { ...body, passkey: { accountKey: expect.stringMatching(/^BA/), rpId: "localhost", authenticatorData: "AQ", clientDataJSON: "Ag", signature: "Aw" } } });
    const made = keys.create.mock.calls[0]![0].publicKey!;
    expect([made.rp.id, made.user.name, made.pubKeyCredParams.map((p) => p.alg), made.authenticatorSelection]).toEqual(["localhost", "Hataraku", [-7], { userVerification: "required", residentKey: "preferred" }]);
  });
  it("does not send a number outside the range", async () => {
    const n = fakeNode(); fakePasskey(); show(n);
    const cpu = await screen.findByLabelText("CPU（%）");
    await userEvent.clear(cpu); await userEvent.type(cpu, "101"); await press("内容を確かめる");
    expect(n.names()).toEqual([]);
    await userEvent.clear(cpu); await userEvent.type(cpu, "40"); await press("内容を確かめる");
    await waitFor(() => expect(n.names()).toEqual(["pair", "prepare"]));
  });
  it("a passkey that is not confirmed changes nothing and says so", async () => {
    const n = fakeNode(); fakePasskey(async () => { throw new DOMException("no", "NotAllowedError"); });
    await toConfirm(n); await press("パスキーで承認する");
    await waitFor(() => expect(said()).toContain("まだ何も変わっていません"));
    expect(n.names()).not.toContain("delegate");
    expect(screen.getByRole("group", { name: "この内容で承認しますか" })).toBeVisible();
  });
  it("a refusal of the node is never shown as done", async () => {
    const n = fakeNode(); fakePasskey(); n.answers.delegate = () => ({ ok: false, status: 403, reasons: ["not-signed-now", "brand-new-code"] });
    await toConfirm(n); await press("パスキーで承認する");
    await waitFor(() => expect(said()).toContain("10分以上たちました"));
    expect(said()).toContain("brand-new-code"); expect(said()).not.toContain("受け取りました");
    expect(text()).toContain("新しい仕事は受けていません");
  });
  it("a browser without the owner's key is told so before anything is sent", async () => {
    const n = fakeNode({ ...VIEW(), account: "account:p256:someone" }), keys = fakePasskey(); show(n);
    await press("内容を確かめる");
    await waitFor(() => expect(said()).toContain("最初に承認したブラウザ"));
    expect(n.names()).toEqual([]); expect(keys.create).not.toHaveBeenCalled();
  });
});

describe("2. stop", () => {
  it("takes one press and no passkey", async () => {
    const n = fakeNode(RUNNING()), keys = fakePasskey(); show(n);
    await press("止める");
    await waitFor(() => expect(said()).toContain("新しい仕事は受けません"));
    expect(n.names()).toEqual(["stop"]); expect(keys.get).not.toHaveBeenCalled(); expect(keys.create).not.toHaveBeenCalled();
    expect(text()).toContain("あなたが止めました。"); expect(text()).toContain("いま動いている仕事: 1件");
  });
  it("stop now ends what runs", async () => {
    const n = fakeNode(RUNNING()); show(n);
    await press("今すぐ止める");
    await waitFor(() => expect(text()).toContain("いま動いている仕事はありません"));
    expect(n.names()).toEqual(["stop-now"]);
  });
  it.each([["a delegation", { leases: [] }, true], ["a lease", { delegation: null }, true], ["leases that cannot be read", { delegation: null, leases: null }, true], ["control: neither", { delegation: null, leases: [] }, false], ["control: only an ended lease", { delegation: null, leases: [{ ...LEASE, ended: "lease-over" }] }, false]])("is there with %s", async (_, change, there) => {
    show(fakeNode({ ...RUNNING(), ...change })); await ready();
    for (const b of ["止める", "今すぐ止める"]) there ? expect(screen.getByRole("button", { name: b })).toBeEnabled() : noButton(b);
  });
  it.each([[0, "お金はかかりません"], [1, "違約金がかかります"], [2, "違約金がかかります"], [undefined, "確認できません"]])("says before the press what stop now does and costs at tier %s", async (tier, cost) => {
    const n = fakeNode({ ...RUNNING(), tier }); show(n);
    expect(await button("今すぐ止める")).toHaveAccessibleDescription(new RegExp(`その場で終わります.*${cost}`));
    expect(n.names()).toEqual([]);
  });
  it("works while a passkey is being asked for", async () => {
    const n = fakeNode({ ...RUNNING(), account: null }); fakePasskey(() => new Promise(() => {})); show(n);
    await press("貸す範囲を変える"); await press("内容を確かめる"); await press("パスキーで承認する"); await press("止める");
    await waitFor(() => expect(n.names()).toContain("stop"));
  });
});

describe("3. the person's data and the way out", () => {
  const states = ["onboarding", "participant", "lapsed", "dormant", "a-state-of-tomorrow"].map((state): [string, Record<string, unknown>] => [state, { floor: { ...VIEW().floor, state, graceDaysLeft: 0, gated: ["vote"] } }]);
  it.each([...states, ["floor missing", { floor: undefined }], ["node missing", { node: undefined }], ["delegation broken", { delegation: "?" }], ["leases missing", { leases: undefined }]])("stay open: %s", async (_, change) => {
    const n = fakeNode({ ...RUNNING(), ...change }); vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => {}); show(n); await ready();
    expect(await button("自分のデータを書き出す")).toBeEnabled(); expect(await button("出金する")).toBeEnabled();
    await press("自分のデータを書き出す"); await waitFor(() => expect(said()).toContain("ファイルにしました"));
    await press("出金する"); await waitFor(() => expect(said()).toContain("0 TEST-EN"));
    expect(n.names()).toEqual(["export", "withdraw"]);
  });
  it("are there when the node is silent and when the token is wrong", async () => {
    const n = fakeNode(); n.down = true; show(n);
    await screen.findByText("ノードが答えません");
    expect(await button("自分のデータを書き出す")).toBeEnabled(); expect(await button("出金する")).toBeEnabled();
    n.down = false; n.answers.view = () => ({}); await press("もう一度聞く");
    expect(await button("出金する")).toBeEnabled();
  });
  it("control: an export that failed is not reported as made", async () => {
    const n = fakeNode(), click = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => {}); show(n); await ready(); n.down = true;
    await press("自分のデータを書き出す"); await waitFor(() => expect(said()).toContain("確認できていません"));
    expect(click).not.toHaveBeenCalled();
  });
  it("an unknown state is shown by its code, a known one in words", async () => {
    show(fakeNode({ ...VIEW(), ...states[4]![1] })); await ready();
    expect(text()).toContain("a-state-of-tomorrow");
  });
});

describe("4. a proposal", () => {
  const PROPOSAL = { id: "p1", key: "cpuPercent", change: { limits: { cpuPercent: 40 } }, widens: ["cpuPercent"], proposedAt: "2026-12-25T00:00:00.000Z", answer: "open", answeredAt: null };
  const asked = () => fakeNode({ ...RUNNING(), account: null, proposals: [PROPOSAL] });
  it("shows from and to; yes goes on to the passkey and applies nothing by itself", async () => {
    const n = asked(), keys = fakePasskey(); show(n);
    const card = (await screen.findByRole("heading", { name: "提案: 貸す範囲を広げますか" })).closest("section")!;
    expect(card).toHaveTextContent("25% → 40%"); expect(card).toHaveTextContent("7日間出しません");
    await press("はい");
    const confirm = await screen.findByRole("group", { name: "この内容で承認しますか" });
    expect(confirm).toHaveTextContent("40%"); expect(confirm).toHaveTextContent("15%");
    expect(n.names()).toEqual(["pair", "answer", "prepare"]); expect(n.calls.find((c) => c.name === "answer")!.params).toEqual({ id: "p1", yes: true });
    expect(keys.get).not.toHaveBeenCalled(); expect(n.view.delegation).toEqual(DELEGATION);
    await press("パスキーで承認する");
    await waitFor(() => expect(n.view.delegation.limits.cpuPercent).toBe(40));
    expect(keys.get).toHaveBeenCalledOnce();
  });
  it("who breaks off at the passkey can still answer, and more CPU does not mean longer", async () => {
    const n = asked(); fakePasskey(async () => { throw new DOMException("", "NotAllowedError"); }); show(n);
    await press("はい"); await press("パスキーで承認する");
    await waitFor(() => expect(said()).toContain("まだ何も変わっていません"));
    await press("やめる");
    expect(await screen.findByRole("button", { name: "はい" })).toBeEnabled();
    const until = Date.now() + n.calls.find((c) => c.name === "prepare")!.params.days * 86_400_000;
    expect(until).toBeLessThanOrEqual(Math.max(Date.parse(DELEGATION.validUntil), Date.now() + 86_400_000));
  });
  it("no changes nothing, asks for no passkey and says that it stays away for 7 days", async () => {
    const n = asked(), keys = fakePasskey(); show(n);
    await press("いいえ"); await waitFor(() => expect(said()).toContain("7日間出しません"));
    expect(n.names()).toEqual(["answer"]); expect(n.calls.find((c) => c.name === "answer")!.params).toEqual({ id: "p1", yes: false });
    expect(keys.get).not.toHaveBeenCalled(); noButton("はい");
  });
  it("shows every other kind of change, and an unknown one by its code", async () => {
    show(fakeNode({ ...RUNNING(), proposals: [{ ...PROPOSAL, change: { limits: { transferGBMonth: 60, apps: "any" }, scope: ["compute", "telepathy"], validUntil: "2027-03-01T03:00:00.000Z" } }] })); await ready();
    for (const t of ["月に 30 GB まで → 月に 60 GB まで", "公開データのアプリだけ → 「any」", "計算 → 計算、「telepathy」", "2027年3月1日まで"]) expect(text()).toContain(t);
  });
  it("control: without a proposal there is nothing to answer", async () => { show(fakeNode(RUNNING())); await ready(); noButton("はい"); noButton("いいえ"); });
});

describe("5. why nothing new is taken", () => {
  it.each([["no-signed-delegation", "パスキーでの承認が、まだありません"], ["delegation-expired", "承認した期間が終わりました"], ["outside-delegation", "この種類の仕事が入っていません"], ["stopped-by-person", "あなたが止めました"], ["host-asked-for-less", "「控えめに」という合図"], ["share-too-small", "いちばん小さい仕事"], ["monthly-transfer-used-up", "通信の上限まで使いました"], ["a-new-reason", "理由コード「a-new-reason」"], ["constructor", "理由コード「constructor」"]])("%s", async (code, words) => {
    show(fakeNode({ ...RUNNING(), taking: false, blocked: [code] })); await ready();
    expect(text()).toContain("新しい仕事は受けていません"); expect(text()).toContain(words);
    if (!words.includes(code)) expect(text()).not.toContain(code);
  });
  it("control: a node that takes work gives no reason", async () => { show(fakeNode(RUNNING())); await ready(); expect(text()).toContain("新しい仕事を受けています"); expect(text()).not.toContain("理由コード"); });
});

describe("6. no pressure", () => {
  const pressure = /失い|失う|失効|没収|罰|警告|危険|急いで|お早めに|残りわずか|順位|ランキング|他の人より|平均より|損/;
  it.each([["onboarding", 14], ["lapsed", 3], ["dormant", 0]])("%s with %s days is a plain fact next to what stays open", async (state, graceDaysLeft) => {
    show(fakeNode({ ...RUNNING(), floor: { ...VIEW().floor, state, graceDaysLeft, gated: ["vote", "resource-request"] } })); await ready();
    const card = screen.getByRole("heading", { name: "参加の状態" }).closest("section")!;
    expect(card).toHaveTextContent(graceDaysLeft ? `残り ${graceDaysLeft} 日` : "期間は終わっています"); expect(card).toHaveTextContent("自分のデータの書き出しと出金は、どの状態でもできます");
    expect(text()).not.toMatch(pressure); expect(document.querySelector("[data-destructive],[role=alert],[role=timer],progress,meter")).toBeNull();
  });
  it("control: the check does find such words", () => { for (const bad of ["このままだと権利を失います", "あなたの順位は3位", "残りわずか"]) expect(bad).toMatch(pressure); });
});

describe("7. a node that does not answer", () => {
  it("is said, the old state goes, and a retry brings the new one", async () => {
    const n = fakeNode(RUNNING()); show(n);
    await screen.findByText("新しい仕事を受けています");
    await press("出金する"); await waitFor(() => expect(said()).toContain("0 TEST-EN"));
    n.down = true; await act(async () => { document.dispatchEvent(new Event("visibilitychange")); });
    await screen.findByText("ノードが答えません");
    expect(said()).toBe(""); expect(text()).not.toContain("新しい仕事を受けています"); expect(text()).not.toContain("いま動いている仕事");
    n.down = false; await press("もう一度聞く"); await screen.findByText("新しい仕事を受けています"); expect(screen.queryByText("ノードが答えません")).toBeNull();
  });
  it("a stop that got no answer is not shown as done and can be pressed again", async () => {
    const n = fakeNode(RUNNING()); show(n); await button("止める"); n.down = true; await press("止める");
    await waitFor(() => expect(said()).toContain("まだ確認できていません")); expect(said()).not.toContain("止めました");
    expect(await button("止める")).toBeEnabled();
    n.down = false; await press("止める"); await waitFor(() => expect(said()).toContain("ノードが止めました"));
  });
  it("says nothing of success while the node has not answered yet", async () => {
    const n = fakeNode(RUNNING()); let go!: () => void; const wait = new Promise<void>((ok) => { go = ok; });
    n.answers.stop = async () => { await wait; delete n.answers.stop; return n.view; };
    show(n); await press("止める"); await waitFor(() => expect(n.names()).toEqual(["stop"])); expect(said()).toBe("");
    go(); await waitFor(() => expect(said()).toContain("ノードが止めました"));
  });
  it("a wrong token is another message than silence", async () => {
    const n = fakeNode(); n.fetch.mockImplementation(async () => new Response("{}", { status: 401 })); show(n);
    await screen.findByText("この画面からは開けません"); expect(screen.queryByText("ノードが答えません")).toBeNull();
  });
});

it("everything can be reached and pressed with the keyboard alone, and every field has a label", async () => {
  const n = fakeNode({ ...RUNNING(), account: null }); show(n); await ready(); await press("貸す範囲を変える");
  for (const i of screen.getAllByRole("spinbutton")) expect(i).toHaveAccessibleName();
  const reached = new Set<string>();
  document.body.focus();
  for (let i = 0; i < 20; i++) { await userEvent.tab(); reached.add(document.activeElement?.textContent || document.activeElement?.id || ""); }
  for (const b of ["cpuPercent", "days", "内容を確かめる", "自分のデータを書き出す", "出金する", "止める", "今すぐ止める"]) expect(reached).toContain(b);
  screen.getByRole("button", { name: "止める" }).focus(); await userEvent.keyboard("{Enter}");
  await waitFor(() => expect(n.names()).toEqual(["stop"]));
});
