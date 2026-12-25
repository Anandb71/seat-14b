// Counts flights, not people. When somebody takes off, lands, or comes back on another night, a tiny file is fetched,
// and the host knows how often it was asked for. No cookies, no ids, and nothing about you or what you said.
export function count(what) {
  if (navigator.webdriver) return; // our own tests are not passengers
  try { fetch(`/count/${what}.txt`, { cache: 'no-store', keepalive: true }).catch(() => {}); } catch {}
}
