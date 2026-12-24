import "@awai/ui/style.css";
import "./hataraku.css";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App.tsx";
import { NodeClient } from "./awai-osdk/node-client.ts";
import { takeToken } from "./token.ts";

createRoot(document.getElementById("root")!).render(<StrictMode><App node={new NodeClient(takeToken())} /></StrictMode>);
// The node's address pasted again into the same tab changes only the part after `#`.
addEventListener("hashchange", () => location.reload());
