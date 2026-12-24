// The ontology of the Hataraku screen. Every object is read from the person's own node (`view()` in network-awai-apex
// ontology/scripts/hataraku-node.mts) and every Action is a call to it. Nothing is stored on this side.
import { defineCreateObjectAction, defineModifyObjectAction, defineObject } from "@osdk/maker";

// A new object each time: the maker writes display names into them.
const str = () => ({ type: "string" as const }), int = () => ({ type: "integer" as const }), num = () => ({ type: "double" as const }), bool = () => ({ type: "boolean" as const }), ts = () => ({ type: "timestamp" as const });
const strs = () => ({ type: "string" as const, array: true });
const limits = () => ({ cpuPercent: int(), ramPercent: int(), diskPercent: int(), transferGBMonth: int(), apps: str() });

export const hatarakuNode = defineObject({
  apiName: "HatarakuNode", displayName: "Hataraku Node", pluralDisplayName: "Hataraku Nodes",
  description: "The person's own node: its machine, whether it takes new work now, and why not.",
  primaryKeyPropertyApiName: "nodeDid", titlePropertyApiName: "nodeDid",
  properties: {
    nodeDid: str(), hostId: str(), region: str(), account: str(), vcpuMilli: int(), memoryMiB: int(), diskGB: int(),
    taking: bool(), blocked: strs(), stoppedAt: ts(), hostSignal: str(), tier: int(), stopCosts: str(),
    defaultCpuPercent: int(), defaultRamPercent: int(), defaultDiskPercent: int(), defaultTransferGBMonth: int(), defaultDays: int(),
  },
});

export const resourceDelegation = defineObject({
  apiName: "ResourceDelegation", displayName: "Resource Delegation", pluralDisplayName: "Resource Delegations",
  description: "What the owner's passkey signed for: how much, for which work, until when. Absent until the first signature.",
  primaryKeyPropertyApiName: "nodeDid", titlePropertyApiName: "nodeDid",
  properties: { nodeDid: str(), ...limits(), scope: strs(), issuedAt: ts(), validUntil: ts(), transferLeftGB: num() },
});

export const contributionStanding = defineObject({
  apiName: "ContributionStanding", displayName: "Contribution Standing", pluralDisplayName: "Contribution Standings",
  description: "State of participation, points, distance to the floor and days of grace, as the node worked them out.",
  primaryKeyPropertyApiName: "nodeDid", titlePropertyApiName: "state",
  properties: { nodeDid: str(), state: str(), points: int(), remaining: int(), needed: num(), graceDaysLeft: int(), gated: strs() },
});

export const resourceLease = defineObject({
  apiName: "ResourceLease", displayName: "Resource Lease", pluralDisplayName: "Resource Leases",
  description: "Work of another node that runs, or ran, on this machine.",
  primaryKeyPropertyApiName: "leaseId", titlePropertyApiName: "leaseId",
  properties: { leaseId: str(), package: str(), until: ts(), ended: str() },
});

export const hatarakuProposal = defineObject({
  apiName: "HatarakuProposal", displayName: "Hataraku Proposal", pluralDisplayName: "Hataraku Proposals",
  description: "A wider delegation that was proposed and waits for the person. Only a new passkey signature can make it real.",
  primaryKeyPropertyApiName: "proposalId", titlePropertyApiName: "proposalId",
  properties: { proposalId: str(), ...limits(), scope: strs(), validUntil: ts(), widens: strs(), proposedAt: ts(), answer: str() },
});

const required = { required: true } as const;

export const delegateResources = defineCreateObjectAction({
  objectType: resourceDelegation, apiName: "delegate-resources", displayName: "Delegate Resources",
  description: "VALIDATE_ONLY returns the exact text to sign (`prepare`). VALIDATE_AND_EXECUTE hands the node the signed delegation.",
  status: "active",
  excludedProperties: ["apps", "issuedAt", "validUntil", "transferLeftGB"],
  parameterConfiguration: {
    nodeDid: required, cpuPercent: required, ramPercent: required, diskPercent: required, transferGBMonth: required, scope: { required: { listLength: { min: 1 } } },
    days: { customParameterType: "integer", required: false, description: "How long it holds. For VALIDATE_ONLY." },
    signedDelegation: { customParameterType: "string", required: false, description: "JSON of the prepared body with the passkey's assertion. For VALIDATE_AND_EXECUTE." },
  },
});

const stop = (apiName: string, displayName: string, description: string) => defineModifyObjectAction({
  objectType: hatarakuNode, apiName, displayName, description, status: "active",
  excludedProperties: Object.keys(hatarakuNode.properties!).filter((k) => k !== "nodeDid" && k !== "stoppedAt"),
  nonParameterMappings: { stoppedAt: { type: "currentTime" } },
});
export const stopContributing = stop("stop-contributing", "Stop Contributing", "Nothing new is taken; what runs goes to its end. Needs no passkey.");
export const stopContributingNow = stop("stop-contributing-now", "Stop Contributing Now", "Nothing new is taken and what runs ends at once. Needs no passkey.");

export const answerProposal = defineModifyObjectAction({
  objectType: hatarakuProposal, apiName: "answer-proposal", displayName: "Answer Proposal",
  description: "\"no\" keeps the same proposal away for 7 days. \"yes\" changes nothing by itself: the passkey still has to sign.",
  status: "active",
  excludedProperties: Object.keys(hatarakuProposal.properties!).filter((k) => k !== "proposalId" && k !== "answer"),
  parameterConfiguration: { answer: { required: true, allowedValues: { type: "oneOf", oneOf: ["yes", "no"].map((x) => ({ label: x, value: { type: "string" as const, string: x } })) } } },
});
