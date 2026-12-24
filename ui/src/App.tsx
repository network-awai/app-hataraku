import { OsdkProvider } from "@osdk/react";
import { useMemo } from "react";
import type { NodeClient } from "./awai-osdk/node-client.ts";
import { HatarakuScreen } from "./HatarakuScreen.tsx";

export function App({ node }: { node: NodeClient }) {
  const client = useMemo(() => node.createClient(), [node]);
  return <OsdkProvider client={client}><HatarakuScreen node={node} client={client} /></OsdkProvider>;
}
