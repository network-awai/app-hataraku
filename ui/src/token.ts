const KEPT = "hataraku:token";
/** The token comes after `#`. It is kept for this tab only and taken out of the address bar. */
export function takeToken(): string {
  const t = location.hash.slice(1);
  if (t) { sessionStorage.setItem(KEPT, t); history.replaceState(null, "", location.pathname + location.search); }
  return t || (sessionStorage.getItem(KEPT) ?? "");
}
