// Every code of the node in plain Japanese. A code that is not known here is shown as it is, never hidden.
const text = (known: Readonly<Record<string, string>>, unknown: (code: string) => string) => (code: string): string => (Object.hasOwn(known, code) ? known[code]! : unknown(code));

export const reasonText = text({
  "no-signed-delegation": "パスキーでの承認が、まだありません。",
  "delegation-expired": "承認した期間が終わりました。",
  "outside-delegation": "承認した範囲に、この種類の仕事が入っていません。",
  "stopped-by-person": "あなたが止めました。",
  "host-asked-for-less": "この機械から「控えめに」という合図が出ています。合図がなくなれば、また受けます。",
  "share-too-small": "貸す範囲が、いちばん小さい仕事（CPU 1 コア、メモリー 2 GB、ディスク 20 GB）に足りません。",
  "monthly-transfer-used-up": "この30日間の通信の上限まで使いました。古い分から順に、また使えるようになります。",
  "limits-out-of-range": "数字が範囲の外です。",
  "limits-not-complete": "足りない項目があります。",
  "only-public-data-apps": "許可できるのは、公開データのアプリだけです。",
  "validity-out-of-range": "期間は1日から365日の間にしてください。",
  "not-signed-now": "内容を作ってから10分以上たちました。もう一度、内容を確かめてください。",
  "signed-before-stop": "止める前に作った内容なので、使えません。もう一度、内容を確かめてください。",
  "older-than-the-one-in-force": "もっと新しい承認が、もうあります。",
  "this-node-has-an-owner": "このノードには、別のパスキーの持ち主がいます。",
  "not-the-owner-of-this-node": "このノードの持ち主のパスキーではありません。",
  "no-owner-yet": "このノードに、まだパスキーが登録されていません。",
  "no-such-proposal": "この提案は、もうありません。",
  "no-payments-yet": "このノードには、まだ支払いがありません。",
}, (c) => `理由コード「${c}」（この画面では説明できません）`);

export const stateText = text({ onboarding: "はじめの期間", participant: "参加中", lapsed: "お休み中（猶予の期間）", dormant: "お休み中" }, (c) => `この画面では説明できない状態です（コード「${c}」）`);
export const endedText = text({
  "stopped-by-provider": "あなたが今すぐ止めた", "stopped-by-requester": "借りた側が終えた", "lease-over": "決めた時間が終わった", "node-closed": "ノードを閉じた",
  "app-exited": "アプリが終わった", "app-did-not-start": "アプリが始まらなかった", "app-could-not-start": "アプリが始まらなかった",
}, (c) => `理由コード「${c}」`);
export const workText = text({ compute: "計算", gpu: "GPU の計算", "useful-work": "検証できる計算", storage: "データの保管", network: "通信の中継", standby: "待機" }, (c) => `「${c}」`);
export const appsText = text({ "public-data": "公開データのアプリだけ" }, (c) => `「${c}」`);
export const gatedText = text({
  "resource-request": "他の人の機械を借りる", "dapp-network-write": "アプリからネットワークに書き込む", "dapp-publish": "アプリを公開する", "en-distribution": "EN の配分を受ける",
  "fee-distribution": "手数料の配分を受ける", vote: "投票する", sponsor: "他の人に点を分ける", "kyosai-upper-tier": "共済の上乗せ",
}, (c) => `「${c}」`);

/** Always said next to a state of participation. */
export const ALWAYS_OPEN = "自分のデータの書き出しと出金は、どの状態でもできます。";
export const LIMIT_LABEL = { cpuPercent: "CPU", ramPercent: "メモリー", diskPercent: "ディスク", transferGBMonth: "通信" } as const;
export type LimitKey = keyof typeof LIMIT_LABEL;
export const LIMIT_KEYS = Object.keys(LIMIT_LABEL) as LimitKey[];
export const limitText = (k: LimitKey, n: number): string => (k === "transferGBMonth" ? `月に ${n} GB まで` : `${n}%`);

const day = new Intl.DateTimeFormat("ja-JP", { dateStyle: "long" }), clock = new Intl.DateTimeFormat("ja-JP", { month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit" });
const when = (f: Intl.DateTimeFormat) => (s: string | undefined): string => { const t = Date.parse(s ?? ""); return Number.isNaN(t) ? "確認できない日時" : f.format(t); };
export const dayText = when(day), timeText = when(clock);
