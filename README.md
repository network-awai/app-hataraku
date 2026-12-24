# app-hataraku

One screen on a person's own machine: lend spare CPU, memory and disk to other nodes of the network, see how it stands, and stop at any time.

The screen decides nothing. The node (`ontology/scripts/hataraku-node.mts` in [network-awai/network-awai-apex](https://github.com/network-awai/network-awai-apex)) checks every call again: it offers nothing until its owner's passkey has signed how much, for what and until when. To stop takes one press and no passkey. No money moves and nothing is staked. Design: ADR 0031 D5 and D11, ADR 0034 D10 in that repository.

- `osdk/` the ontology (`ontology.mts`) and the client generated from it. Objects: `HatarakuNode`, `ResourceDelegation`, `ContributionStanding`, `ResourceLease`, `HatarakuProposal`. Actions: `delegateResources`, `stopContributing`, `stopContributingNow`, `answerProposal`.
- `ui/` the screen (Vite, React, `@osdk/client`, `@osdk/react`, the vendored `@awai/ui`). `src/awai-osdk/node-client.ts` answers the OSDK client from the node's `view()` and sends Actions to the node; nothing is stored on this side.
- `e2e/` the built screen against the real node in a real Chromium.

## Run

Node 24 or newer and pnpm.

```sh
pnpm --dir ui install && pnpm --dir ui run build
# in a checkout of network-awai-apex
node ontology/scripts/hataraku-node.mts --dir <state> --host-id <a name for this node> --domain <failure domain> \
  --recorders 0x.. --screen <this repository>/ui/dist
```

The node prints an address with a token after `#`. Open all of it. The token stays in that tab. Give a `--host-id`: without it the node uses the machine's own name, and other nodes see it. Add `--listen` to let other nodes reach this one.

## Test

```sh
pnpm --dir osdk install && pnpm --dir osdk run check   # the committed SDK is current, types, tests
pnpm --dir osdk run generate-sdk                       # after a change of ontology.mts
pnpm --dir ui test && pnpm --dir ui run typecheck
pnpm --dir e2e install && pnpm --dir e2e test --apex <checkout of network-awai-apex>   # needs ui/dist and a Chromium
```

The last one writes `evidence/hataraku-e2e.json`, and screenshots to `.agent-output/`.

## Not shown

- A real passkey: the end-to-end test uses the browser's virtual authenticator.
- Points measured from work: the node reads them from a file, and says 0 when there is none.
- Another browser than Chromium, and a lender and a borrower on two machines.
- The person's key moved to another browser: only the browser that made the passkey can sign again. Stopping, export and withdrawal work from any browser with the address.
