import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";

const read = (f: string): any => JSON.parse(readFileSync(join(import.meta.dirname, f), "utf8"));
const meta = read("ontology-metadata.json");

test("the ontology is the node's view and the four things a person can do", () => {
  assert.deepEqual(Object.keys(meta.objectTypes).sort(), ["ContributionStanding", "HatarakuNode", "HatarakuProposal", "ResourceDelegation", "ResourceLease"]);
  assert.deepEqual(Object.keys(meta.actionTypes).sort(), ["answer-proposal", "delegate-resources", "stop-contributing", "stop-contributing-now"]);
});

test("to stop takes nothing but the node; to give takes limits and, to run, a signature", () => {
  const p = (a: string): string[] => Object.keys(meta.actionTypes[a].parameters).sort();
  assert.deepEqual(p("stop-contributing"), ["objectToModifyParameter"]);
  assert.deepEqual(p("stop-contributing-now"), ["objectToModifyParameter"]);
  assert.deepEqual(p("answer-proposal"), ["answer", "objectToModifyParameter"]);
  assert.deepEqual(p("delegate-resources"), ["cpuPercent", "days", "diskPercent", "nodeDid", "ramPercent", "scope", "signedDelegation", "transferGBMonth"]);
});

test("no property can hold a payment, a stake or a secret", () => {
  const names = (m: any): string[] => Object.values<any>(m.objectTypes).flatMap((o) => Object.keys(o.objectType.properties)), bad = /price|stake|amount|token|secret|private|mail/i;
  assert.deepEqual(names(meta).filter((n) => bad.test(n)), []);
  assert.deepEqual(names({ objectTypes: { X: { objectType: { properties: { stakeRef: {} } } } } }).filter((n) => bad.test(n)), ["stakeRef"], "the check does find one");
});
