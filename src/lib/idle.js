// Runs `fn` when the browser has a spare moment, so the studio's many stills (filmstrip, styles, variants) are drawn
// between preview frames and never hold up the first one. Returns a function that cancels it. Safari has no
// requestIdleCallback, so there it waits a short timeout instead.
export function whenIdle(fn) {
  if (typeof window === "undefined") { fn(); return () => {}; }
  if (window.requestIdleCallback) {
    const id = window.requestIdleCallback(fn, { timeout: 1500 });
    return () => window.cancelIdleCallback(id);
  }
  const id = setTimeout(fn, 60);
  return () => clearTimeout(id);
}
