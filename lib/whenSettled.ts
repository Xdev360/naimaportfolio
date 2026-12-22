/**
 * Run `fn` once the page has finished loading and either the visitor has done something or a few quiet
 * seconds have passed. For fetching art and sound that is only needed later. Returns a cancel function.
 */
export function whenSettled(fn: () => void, quietMs = 3500): () => void {
  const events = ["pointerdown", "pointermove", "keydown", "scroll"] as const;
  let timer: number | undefined;
  const cancel = () => {
    window.clearTimeout(timer);
    window.removeEventListener("load", arm);
    events.forEach((e) => window.removeEventListener(e, run));
  };
  const run = () => {
    cancel();
    fn();
  };
  const arm = () => {
    events.forEach((e) => window.addEventListener(e, run, { once: true, passive: true }));
    timer = window.setTimeout(run, quietMs);
  };
  if (document.readyState === "complete") arm();
  else window.addEventListener("load", arm, { once: true });
  return cancel;
}
