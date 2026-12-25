// Counts flights, not people. When somebody takes off, has taken three breaths, answers, lands, or comes back on another
// night, a tiny file is fetched, and the host knows how often it was asked for. That is how we learn where people stop.
// No cookies, no ids, and nothing about you or what you said.
export function count(what) {
  if (navigator.webdriver) return; // our own tests are not passengers
  try { fetch(`/count/${what}.txt`, { cache: 'no-store', keepalive: true }).catch(() => {}); } catch {}
}
