/* One requestAnimationFrame loop for every living demo on the page. A demo
   subscribes only while it is active, so an idle page runs no frames. */

type Sub = { cb: (dt: number) => void; every: number; acc: number };
const subs = new Set<Sub>();
let raf = 0;
let last = 0;

function loop(now: number) {
  const dt = Math.min(0.1, Math.max(0, (now - last) / 1000));
  last = now;
  for (const s of subs) {
    s.acc += dt;
    if (s.acc >= s.every) {
      const step = s.acc;
      s.acc = 0;
      s.cb(step);
    }
  }
  raf = subs.size ? requestAnimationFrame(loop) : 0;
}

/** Calls cb(dtSeconds) at most `fps` times a second until the returned function is called. */
export function subscribe(cb: (dt: number) => void, fps = 30) {
  const s: Sub = { cb, every: 1 / fps, acc: 0 };
  subs.add(s);
  if (!raf) {
    last = performance.now();
    raf = requestAnimationFrame(loop);
  }
  return () => {
    subs.delete(s);
    if (!subs.size && raf) {
      cancelAnimationFrame(raf);
      raf = 0;
    }
  };
}
