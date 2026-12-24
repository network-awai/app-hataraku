import { ActionValidationError, type Client } from "@osdk/client";
import { useOsdkAction } from "@osdk/react";
import { Button, Card, Container, Disclosure, Field, Heading, Stack, Status } from "@awai/ui/react";
import { answerProposal, delegateResources, stopContributing, stopContributingNow } from "@hataraku/osdk";
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { kindOf, type NodeClient, type Prepared } from "./awai-osdk/node-client.ts";
import { accountOf, createKey, savedKey, signPayload, type SavedKey } from "./passkey.ts";
import { ALWAYS_OPEN, LIMIT_KEYS, LIMIT_LABEL, appsText, dayText, endedText, gatedText, limitText, reasonText, stateText, timeText, workText, type LimitKey } from "./texts.ts";
import { useNode, type Reading } from "./useNode.ts";

type Terms = Readonly<Record<LimitKey, number>> & { readonly scope: readonly string[]; readonly days: number };
type Machine = NonNullable<Reading["node"]>;
/** A message for the person, thrown to leave a piece of work early. */
class Say extends Error {}

function whatHappened(e: unknown): string {
  if (e instanceof Say) return e.message;
  if (e instanceof ActionValidationError) return e.validation.submissionCriteria.map((c) => c.configuredFailureMessage).join(" ") || "ノードが断りました。";
  const kind = kindOf(e);
  if (kind === "silent") return "ノードが答えませんでした。できたかどうかは、まだ確認できていません。";
  if (kind === "refused") return "この画面からは、ノードを操作できません。ノードが表示した住所から開き直してください。";
  if ((e as Error | null)?.name === "NotAllowedError") return "パスキーの確認が終わりませんでした。まだ何も変わっていません。";
  return "うまくいきませんでした。まだ何も変わっていないはずです。もう一度お試しください。";
}

export function HatarakuScreen({ node, client }: { node: NodeClient; client: Client }) {
  const { seen, refresh } = useNode(node, client);
  const delegate = useOsdkAction(delegateResources), stop = useOsdkAction(stopContributing), stopNow = useOsdkAction(stopContributingNow), answer = useOsdkAction(answerProposal);
  const [said, setSaid] = useState({ text: "", done: false }), [busy, setBusy] = useState(false), [editing, setEditing] = useState(false), [prepared, setPrepared] = useState<Prepared | null>(null);
  const now = seen.phase === "ready" ? seen.now : null, me = now?.node, d = now?.delegation;

  /** Says "done" only after the node said yes and its state was read again. */
  const work = async (what: () => Promise<string>): Promise<void> => {
    setSaid({ text: "", done: false });
    let next: typeof said;
    try { next = { text: await what(), done: true }; } catch (e) { next = { text: whatHappened(e), done: false }; }
    await refresh();
    setSaid(next);
  };
  const alone = async (what: () => Promise<string>): Promise<void> => { setBusy(true); try { await work(what); } finally { setBusy(false); } };

  const ownKey = async (m: Machine): Promise<SavedKey> => {
    const saved = savedKey();
    if (!m.account) {
      const k = saved ?? await createKey(), r = await node.call("pair", { accountKey: k.accountKey });
      if (!r.ok) throw new Say(r.reasons.map(reasonText).join(" "));
      return k;
    }
    if (!saved || await accountOf(saved) !== m.account) throw new Say("このノードの持ち主のパスキーの情報が、このブラウザにありません。最初に承認したブラウザで開いてください。止めることと、データの書き出しは、ここでもできます。");
    return saved;
  };
  const prepare = async (m: Machine, t: Terms): Promise<void> => {
    const v = await delegate.validateAction({ nodeDid: m.nodeDid!, ...t }) as { result: string; submissionCriteria: { configuredFailureMessage?: string }[]; prepared?: Prepared } | undefined;
    if (v?.result !== "VALID" || !v.prepared) throw new Say(v?.submissionCriteria.map((c) => c.configuredFailureMessage).join(" ") || "ノードが内容を作れませんでした。");
    setPrepared(v.prepared);
  };
  const check = (m: Machine, t: Terms) => alone(async () => { await ownKey(m); await prepare(m, t); return ""; });
  const sign = (m: Machine, p: Prepared) => alone(async () => {
    const passkey = await signPayload(await ownKey(m), p.payload), { apps: _, ...limits } = p.body.limits;
    try { await delegate.applyAction({ nodeDid: p.body.nodeDid, ...limits, scope: p.body.scope, signedDelegation: JSON.stringify({ ...p.body, passkey }) }); }
    finally { setPrepared(null); }
    setEditing(false);
    return "ノードが承認を受け取りました。";
  });
  const reply = (m: Machine, id: string, yes: Terms | null) => alone(async () => {
    if (yes) await ownKey(m);
    await answer.applyAction({ objectToModifyParameter: id, answer: yes ? "yes" : "no" });
    if (!yes) return "範囲は変えません。同じ提案は、7日間出しません。";
    await prepare(m, yes);
    return "";
  });
  // Not "alone": to stop never waits for anything else on this screen.
  const halt = (at: boolean) => {
    setPrepared(null);
    return work(async () => {
      await (at ? stopNow : stop).applyAction({ objectToModifyParameter: me?.nodeDid ?? "this-node" });
      return at ? "ノードが止めました。動いていた仕事も終わりました。" : "ノードが止めました。新しい仕事は受けません。動いている仕事は、決めた時間の終わりまで続きます。";
    });
  };

  // What the node once confirmed is not repeated next to "the node does not answer".
  const notice = said.done && seen.phase !== "ready" ? "" : said.text;
  // Hidden only when the node itself says that there is nothing to stop.
  const running = now?.leases?.filter((l) => !l.ended), nothingToStop = seen.phase === "loading" || seen.phase === "refused" || (d === null && running?.length === 0);
  const giving = d && !me?.stoppedAt && !me?.blocked?.includes("delegation-expired");
  return (
    <Container className="page">
      <main>
        <Stack>
          <header>
            <Heading level={1}>Hataraku</Heading>
            <p className="awai-muted">この機械の空いている力を、ネットワークの他の人に貸す画面です。</p>
          </header>
          {seen.phase === "loading" && <p>ノードに聞いています。</p>}
          {seen.phase === "silent" && <Card><Heading level={2}>ノードが答えません</Heading><p>いまの状態は確認できません。ノードが動いているか確かめてください。</p><div className="row"><Button variant="tonal" label="もう一度聞く" onClick={() => void refresh()} /></div></Card>}
          {seen.phase === "refused" && <Card><Heading level={2}>この画面からは開けません</Heading><p>ノードが表示した住所（「#」の後ろまで全部）から開き直してください。</p><div className="row"><Button variant="tonal" label="もう一度聞く" onClick={() => void refresh()} /></div></Card>}
          {now && <NowCard now={now} />}
          {now && me && !prepared && now.proposals?.map((p) => <ProposalCard key={p.proposalId} proposal={p} now={now} busy={busy} onAnswer={(yes) => void reply(me, p.proposalId!, yes)} />)}
          {me && prepared && <ConfirmCard prepared={prepared} machine={me} busy={busy} restarts={Boolean(me.stoppedAt)} onSign={() => void sign(me, prepared)} onClose={() => setPrepared(null)} />}
          {me && !prepared && d !== undefined && (giving && !editing
            ? <Button variant="tonal" label="貸す範囲を変える" onClick={() => setEditing(true)} />
            : <OfferCard key={d?.issuedAt ?? "first"} machine={me} delegation={d} busy={busy} onCheck={(t) => void check(me, t)} onClose={giving ? () => setEditing(false) : undefined} />)}
          {now && <StandingCard standing={now.standing} />}
          <DataCard node={node} onSay={(what) => void work(what)} />
        </Stack>
      </main>
      <div className="dock">
        <div className="notice"><Status text={notice} />{notice && <Button variant="text" label="閉じる" onClick={() => setSaid({ text: "", done: false })} />}</div>
        {!nothingToStop && <StopBar tier={me?.tier} costs={me?.stopCosts} stopped={Boolean(me?.stoppedAt)} onStop={(at) => void halt(at)} />}
      </div>
    </Container>
  );
}

function NowCard({ now }: { now: Reading }) {
  const { node, delegation: d, leases } = now, running = leases?.filter((l) => !l.ended) ?? [], over = leases?.filter((l) => l.ended) ?? [];
  return (
    <Card>
      <Heading level={2}>{node ? (node.taking ? "新しい仕事を受けています" : "新しい仕事は受けていません") : "受けているか確認できません"}</Heading>
      {node && !node.taking && <ul className="plain">{(node.blocked?.length ? node.blocked : ["no-reason-given"]).map((r) => <li key={r}>{reasonText(r)}</li>)}</ul>}
      {leases === undefined ? <p>動いている仕事は確認できません。</p> : running.length === 0 ? <p>いま動いている仕事はありません。</p> : <>
        <p>いま動いている仕事: {running.length}件</p>
        <ul className="plain">{running.map((l) => <li key={l.leaseId}>大きさ {l.package}、{timeText(l.until)} まで</li>)}</ul>
      </>}
      {over.length > 0 && <Disclosure label={`終わった仕事: ${over.length}件`}><ul className="plain">{over.map((l) => <li key={l.leaseId}>大きさ {l.package}、{endedText(l.ended!)}</li>)}</ul></Disclosure>}
      {d === undefined && <p>貸す範囲は確認できません。</p>}
      {d && <dl className="facts">
        <dt>貸す範囲</dt><dd>{LIMIT_KEYS.map((k) => `${LIMIT_LABEL[k]} ${limitText(k, d[k]!)}`).join("、")}</dd>
        <dt>期間</dt><dd>{dayText(d.validUntil)}まで</dd>
        {d.transferLeftGB !== undefined && <><dt>通信の残り</dt><dd>{d.transferLeftGB} GB（30日間で）</dd></>}
      </dl>}
    </Card>
  );
}

/** "8 コア": what a share is on this machine. */
function share(k: LimitKey, percent: number, m: Machine): string | null {
  const of = (all: number | undefined, unit: string): string | null => (all === undefined || !Number.isFinite(percent) ? null : `${Math.round(all * percent / 10) / 10} ${unit}（全部で ${Math.round(all * 10) / 10} ${unit}）`);
  return k === "cpuPercent" ? of(m.vcpuMilli === undefined ? undefined : m.vcpuMilli / 1000, "コア") : k === "ramPercent" ? of(m.memoryMiB === undefined ? undefined : m.memoryMiB / 1024, "GB") : k === "diskPercent" ? of(m.diskGB, "GB") : null;
}

/** The same facts on the offer and on the confirmation. */
function CommonFacts({ machine, apps, scope }: { machine: Machine; apps: string; scope: readonly string[] }) {
  return <>
    <dt>動かすもの</dt><dd>{appsText(apps)}（{scope.map(workText).join("、")}）</dd>
    <dt>お金</dt><dd>支払いはありません。お金を預けることもありません。</dd>
    <dt>送る先</dt><dd>このネットワークの他のノード</dd>
    <dt>送るデータ</dt><dd>この機械の貸せる大きさ、地域（{machine.region ?? "確認できない値"}）と置き場所の区分、ノードの名前（{machine.hostId}）と番号</dd>
    <dt>止め方</dt><dd>いつでも、パスキーなしで止められます。</dd>
  </>;
}

function OfferCard({ machine, delegation, busy, onCheck, onClose }: { machine: Machine; delegation: Reading["delegation"]; busy: boolean; onCheck: (t: Terms) => void; onClose?: () => void }) {
  const [v, setV] = useState<Record<LimitKey | "days", string>>(() => ({
    cpuPercent: String(delegation?.cpuPercent ?? machine.defaultCpuPercent ?? ""), ramPercent: String(delegation?.ramPercent ?? machine.defaultRamPercent ?? ""), diskPercent: String(delegation?.diskPercent ?? machine.defaultDiskPercent ?? ""),
    transferGBMonth: String(delegation?.transferGBMonth ?? machine.defaultTransferGBMonth ?? ""), days: String(machine.defaultDays ?? ""),
  }));
  const scope = delegation?.scope ?? ["compute"];
  const send = (e: FormEvent): void => { e.preventDefault(); onCheck({ cpuPercent: Number(v.cpuPercent), ramPercent: Number(v.ramPercent), diskPercent: Number(v.diskPercent), transferGBMonth: Number(v.transferGBMonth), scope, days: Number(v.days) }); };
  const input = (k: LimitKey | "days", label: string, unit: string, min: number, max: number, hint: ReactNode) => (
    <Field id={k} label={label} hint={hint}>{(a) => <span className="number"><input {...a} type="number" inputMode="numeric" required min={min} max={max} step={1} value={v[k]} onChange={(e) => setV({ ...v, [k]: e.target.value })} /><span aria-hidden="true">{unit}</span></span>}</Field>
  );
  return (
    <Card>
      <Heading level={2}>{onClose ? "貸す範囲を変える" : "資源を貸す"}</Heading>
      <form onSubmit={send}>
        <fieldset>
          <legend>貸す上限</legend>
          <div className="numbers">
            {input("cpuPercent", "CPU（%）", "%", 1, 100, share("cpuPercent", Number(v.cpuPercent), machine))}
            {input("ramPercent", "メモリー（%）", "%", 1, 100, share("ramPercent", Number(v.ramPercent), machine))}
            {input("diskPercent", "ディスク（%）", "%", 1, 100, share("diskPercent", Number(v.diskPercent), machine))}
            {input("transferGBMonth", "通信（月に GB まで）", "GB", 0, 1_000_000, null)}
            {input("days", "期間（日）", "日", 1, 365, "この日数がたつと、自動で終わります。")}
          </div>
        </fieldset>
        <dl className="facts"><CommonFacts machine={machine} apps="public-data" scope={scope} /></dl>
        {!machine.account && <p className="awai-muted">はじめに、この端末にパスキーを1つ作ります。名前やメールアドレスは使いません。</p>}
        <div className="row"><Button type="submit" busy={busy} label="内容を確かめる" />{onClose && <Button variant="text" label="やめる" onClick={onClose} />}</div>
      </form>
    </Card>
  );
}

/** Every number here comes from the body the node made, which is what the passkey signs. */
function ConfirmCard({ prepared: { body }, machine, busy, restarts, onSign, onClose }: { prepared: Prepared; machine: Machine; busy: boolean; restarts: boolean; onSign: () => void; onClose: () => void }) {
  const at = useRef<HTMLDivElement>(null);
  useEffect(() => at.current?.focus(), []);
  return (
    <div ref={at} tabIndex={-1} role="group" aria-label="この内容で承認しますか">
      <Card>
        <Heading level={2}>この内容で承認しますか</Heading>
        <dl className="facts">
          {LIMIT_KEYS.map((k) => { const s = share(k, body.limits[k], machine); return <div key={k}><dt>{LIMIT_LABEL[k]}</dt><dd>{limitText(k, body.limits[k])}{s && <span className="awai-muted">　{s}</span>}</dd></div>; })}
          <dt>期間</dt><dd>{dayText(body.validUntil)}まで</dd>
          <CommonFacts machine={machine} apps={body.limits.apps} scope={body.scope} />
        </dl>
        {restarts && <p>承認すると、止めていた受付が、また始まります。</p>}
        <div className="row"><Button busy={busy} label="パスキーで承認する" onClick={onSign} /><Button variant="text" label="やめる" onClick={onClose} /></div>
      </Card>
    </div>
  );
}

/** Whole days, as the node counts them. Rounded down where nobody asked for a later end. */
const daysUntil = (end: string | undefined, round: (n: number) => number): number => Math.max(1, round((Date.parse(end ?? "") - Date.now()) / 86_400_000) || 1);

function ProposalCard({ proposal: p, now, busy, onAnswer }: { proposal: NonNullable<Reading["proposals"]>[number]; now: Reading; busy: boolean; onAnswer: (yes: Terms | null) => void }) {
  const d = now.delegation, unknown = "確認できない値", works = (x: readonly string[] | undefined): string => x?.map(workText).join("、") ?? unknown;
  const rows: [string, string, string][] = [
    ...LIMIT_KEYS.filter((k) => p[k] !== undefined).map((k): [string, string, string] => [LIMIT_LABEL[k], d?.[k] === undefined ? unknown : limitText(k, d[k]), limitText(k, p[k]!)]),
    ...(p.apps ? [["動かすもの", d?.apps ? appsText(d.apps) : unknown, appsText(p.apps)] as [string, string, string]] : []),
    ...(p.scope?.length ? [["仕事の種類", works(d?.scope), works(p.scope)] as [string, string, string]] : []),
    ...(p.validUntil ? [["期間", `${dayText(d?.validUntil)}まで`, `${dayText(p.validUntil)}まで`] as [string, string, string]] : []),
  ];
  // As the node does: the limits in force with the change laid over them. The end stays as it is unless the proposal names another.
  const yes: Terms | null = d ? { ...Object.fromEntries(LIMIT_KEYS.map((k) => [k, p[k] ?? d[k]!])) as Record<LimitKey, number>, scope: p.scope?.length ? p.scope : d.scope ?? [], days: p.validUntil ? daysUntil(p.validUntil, Math.ceil) : daysUntil(d.validUntil, Math.floor) } : null;
  return (
    <Card>
      <Heading level={2}>提案: 貸す範囲を広げますか</Heading>
      <dl className="facts">{rows.map(([what, from, to]) => <div key={what}><dt>{what}</dt><dd>{from} → {to}</dd></div>)}</dl>
      <p className="awai-muted">「はい」のあと、内容を確かめてパスキーで承認するまで、何も変わりません。「いいえ」なら、同じ提案は7日間出しません。</p>
      <div className="row"><Button variant="tonal" disabled={busy || !yes} label="はい" onClick={() => onAnswer(yes)} /><Button variant="tonal" disabled={busy} label="いいえ" onClick={() => onAnswer(null)} /></div>
    </Card>
  );
}

function StandingCard({ standing: s }: { standing: Reading["standing"] }) {
  const grace = s?.graceDaysLeft;
  return (
    <Card>
      <Heading level={2}>参加の状態</Heading>
      {!s?.state ? <p>参加の状態は確認できません。</p> : <>
        <p>{stateText(s.state)}</p>
        <dl className="facts">
          <dt>点</dt><dd>{s.points ?? "確認できない値"}{s.needed !== undefined && `（参加に必要な点は ${s.needed}）`}</dd>
          {s.remaining !== undefined && <><dt>必要な点まで</dt><dd>{s.remaining > 0 ? `あと ${s.remaining} 点` : "届いています"}</dd></>}
          {grace !== undefined && <><dt>{s.state === "onboarding" ? "はじめの期間" : "猶予"}</dt><dd>{grace > 0 ? `残り ${grace} 日` : "期間は終わっています"}</dd></>}
        </dl>
        {s.gated && s.gated.length > 0 && <Disclosure label="いまお休みしている機能"><ul className="plain">{s.gated.map((g) => <li key={g}>{gatedText(g)}</li>)}</ul></Disclosure>}
      </>}
      <p>{ALWAYS_OPEN}</p>
    </Card>
  );
}

/** Outside every condition: no state of participation, of the node or of this page takes these two away. */
function DataCard({ node, onSay }: { node: NodeClient; onSay: (what: () => Promise<string>) => void }) {
  const save = async (): Promise<string> => {
    const r = await node.call("export");
    if (!r.ok) throw new Say(r.reasons.map(reasonText).join(" "));
    const a = document.createElement("a"), url = URL.createObjectURL(new Blob([JSON.stringify(r, null, 2)], { type: "application/json" }));
    a.href = url; a.download = `hataraku-${new Date().toISOString().slice(0, 10)}.json`; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 60_000);
    return `自分のデータをファイルにしました（${a.download}）。`;
  };
  const withdraw = async (): Promise<string> => {
    const r = await node.call("withdraw");
    return [r.ok ? `出金できる額は ${String(r.amount)} ${String(r.unit)} です。` : "出金できませんでした。", ...(typeof r.why === "string" ? [reasonText(r.why)] : []), ...r.reasons.map(reasonText)].join(" ");
  };
  return (
    <Card>
      <Heading level={2}>自分のデータと出金</Heading>
      <div className="row"><Button variant="tonal" label="自分のデータを書き出す" onClick={() => onSay(save)} /><Button variant="tonal" label="出金する" onClick={() => onSay(withdraw)} /></div>
    </Card>
  );
}

function StopBar({ tier, costs, stopped, onStop }: { tier: number | undefined; costs: string | undefined; stopped: boolean; onStop: (now: boolean) => void }) {
  const cost = tier === undefined ? "費用がかかるかは確認できません。" : tier === 0 && costs === "nothing" ? "お金はかかりません。" : "約束の途中で終えるので、違約金がかかります。";
  return (
    <section aria-label="止める">
      <p id="stop-now-says" className="awai-caption">「今すぐ止める」を押すと、動いている仕事もその場で終わります。{cost}</p>
      <div className="row">
        <Button label="止める" disabled={stopped} onClick={() => onStop(false)} />
        <Button variant="tonal" label="今すぐ止める" aria-describedby="stop-now-says" onClick={() => onStop(true)} />
      </div>
    </section>
  );
}
