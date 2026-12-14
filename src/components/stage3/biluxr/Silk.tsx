"use client";

import { useEffect, useRef } from "react";
import { declineSoftware, forceGl, gpuWorthTrying } from "../gpu";
import s from "./silk.module.css";

/* Black silk under a single moving light: a procedural fragment shader in raw
   WebGL (no library), monochrome, rendered at reduced resolution because the
   surface is soft by nature. The CSS poster underneath is the complete picture
   without WebGL; the canvas fades in over it once the first frame is drawn.
   Under reduced motion, Save-Data, on low-end devices and where the browser
   would draw in software, WebGL is never started and the poster is the
   picture. Otherwise the shader compiles after first paint without blocking
   (KHR_parallel_shader_compile where offered), the loop pauses off screen and
   in hidden tabs, and resolution and frame rate step down on a slow device. */

const VERT = `attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`;

const FRAG = `precision mediump float;
uniform vec2 r;uniform float t;uniform float k;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float v=0.,a=.5;for(int i=0;i<4;i++){v+=a*n(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return v;}
float H(vec2 p){
  vec2 q=vec2(fb(p+vec2(0.,t*.035)),fb(p+vec2(5.2,1.3)-t*.025));
  return fb(p*.9+1.6*q+vec2(t*.02,0.));
}
void main(){
  vec2 uv=gl_FragCoord.xy/r;vec2 p=uv*vec2(r.x/r.y,1.)*1.55;
  p=vec2(p.x*.82+p.y*.38,p.y*.9-p.x*.21);
  float e=.006;float c=H(p);
  vec3 N=normalize(vec3(H(p+vec2(e,0.))-c,H(p+vec2(0.,e))-c,e*.55));
  vec3 L=normalize(vec3(-.55+.18*sin(t*.05),.62,.56));
  float d=max(dot(N,L),0.);
  float sp=pow(max(dot(reflect(-L,N),vec3(0,0,1)),0.),26.);
  float v=.012+.10*d*d+.62*sp*smoothstep(.25,.9,c);
  float vg=smoothstep(1.25,.2,length((uv-vec2(.62,.58))*vec2(1.25,1.)));
  v*=vg*k;
  v+=(h(gl_FragCoord.xy+fract(t)*91.)-.5)*.018;
  gl_FragColor=vec4(vec3(v)*vec3(1.,.985,.96),1.);
}`;

export function Silk({ label, intensity = 1 }: { label: string; intensity?: number }) {
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  // Read by the frame loop, so a new intensity never rebuilds the GL program.
  const level = useRef(intensity);
  const redraw = useRef<(() => void) | null>(null);

  useEffect(() => {
    level.current = intensity;
    redraw.current?.();
  }, [intensity]);

  useEffect(() => {
    const cv = canvas.current;
    const host = wrap.current;
    if (!cv || !host) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced || !gpuWorthTrying()) return; // poster stays
    const gl = cv.getContext("webgl", { antialias: false, alpha: false, powerPreference: "low-power", preserveDrawingBuffer: false, failIfMajorPerformanceCaveat: !forceGl() });
    if (!gl || declineSoftware(gl)) return; // poster stays
    const parallel = gl.getExtension("KHR_parallel_shader_compile") as { COMPLETION_STATUS_KHR: number } | null;

    type Res = { prog: WebGLProgram; vs: WebGLShader; fs: WebGLShader; buf: WebGLBuffer | null; uR: WebGLUniformLocation | null; uT: WebGLUniformLocation | null; uK: WebGLUniformLocation | null };
    let res: Res | null = null;

    const release = () => {
      if (!res || gl.isContextLost()) {
        res = null;
        return;
      }
      gl.deleteBuffer(res.buf);
      gl.detachShader(res.prog, res.vs);
      gl.detachShader(res.prog, res.fs);
      gl.deleteShader(res.vs);
      gl.deleteShader(res.fs);
      gl.deleteProgram(res.prog);
      res = null;
    };

    /* Compile, link and bind once per context (again only after a restore). */
    const init = (): boolean => {
      const compile = (type: number, src: string) => {
        const sh = gl.createShader(type);
        if (!sh) return null;
        gl.shaderSource(sh, src);
        gl.compileShader(sh);
        return sh; // status is checked through the link, once it has finished
      };
      const vs = compile(gl.VERTEX_SHADER, VERT);
      const fs = compile(gl.FRAGMENT_SHADER, FRAG);
      const prog = gl.createProgram();
      if (!vs || !fs || !prog) {
        if (vs) gl.deleteShader(vs);
        if (fs) gl.deleteShader(fs);
        if (prog) gl.deleteProgram(prog);
        return false;
      }
      gl.attachShader(prog, vs);
      gl.attachShader(prog, fs);
      gl.linkProgram(prog);
      const buf = gl.createBuffer();
      res = { prog, vs, fs, buf, uR: null, uT: null, uK: null };
      return true;
    };
    /* Bind once linking has finished; asking for LINK_STATUS any earlier would block. */
    const ready = () => !parallel || !res || gl.getProgramParameter(res.prog, parallel.COMPLETION_STATUS_KHR);
    const bind = (): boolean => {
      if (!res) return false;
      const { prog, buf } = res;
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
        release();
        return false;
      }
      gl.useProgram(prog);
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      const loc = gl.getAttribLocation(prog, "p");
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
      res.uR = gl.getUniformLocation(prog, "r");
      res.uT = gl.getUniformLocation(prog, "t");
      res.uK = gl.getUniformLocation(prog, "k");
      return true;
    };

    let scale = 0.55; // soft surface: render below CSS resolution, upscale
    const resize = () => {
      if (!res) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      const w = Math.max(2, Math.round(host.clientWidth * dpr * scale));
      const hh = Math.max(2, Math.round(host.clientHeight * dpr * scale));
      if (cv.width !== w || cv.height !== hh) {
        cv.width = w;
        cv.height = hh;
      }
      gl.viewport(0, 0, cv.width, cv.height);
      gl.uniform2f(res.uR, cv.width, cv.height);
    };

    let raf = 0;
    let visible = true;
    let running = false;
    const t0 = performance.now() - 40000; // start mid-drift, not at the seed
    const draw = (now: number) => {
      if (!res) return;
      gl.uniform1f(res.uT, (now - t0) / 1000);
      gl.uniform1f(res.uK, level.current);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      cv.dataset.on = "1";
    };
    /* Adaptive quality: if frames run long, render fewer pixels, then draw
       every other frame. The silk is slow-moving, so neither step shows. */
    let last = 0;
    let slow = 0;
    let skip = false;
    let odd = false;
    const loop = (now: number) => {
      const dt = last ? now - last : 16;
      last = now;
      if (dt > 24) slow++;
      else if (slow > 0) slow--;
      if (slow > 30) {
        slow = 0;
        if (scale > 0.36) {
          scale = Math.max(0.35, scale - 0.1);
          resize();
        } else skip = true;
      }
      odd = !odd;
      if (!skip || odd) draw(now);
      raf = requestAnimationFrame(loop);
    };
    const start = () => {
      if (running || !res) return;
      running = true;
      raf = requestAnimationFrame(loop);
    };
    const stop = () => {
      running = false;
      cancelAnimationFrame(raf);
      raf = 0;
    };
    // No loop on a lost context: `res` is null until the context is restored.
    const sync = () => (visible && !document.hidden && res ? start() : stop());

    let alive = true;
    let wait = 0;
    let io: IntersectionObserver | null = null;
    let ro: ResizeObserver | null = null;
    const boot = () => {
      if (!alive) return;
      if (!ready()) {
        wait = requestAnimationFrame(boot); // poll, never block
        return;
      }
      if (!bind()) return;
      resize();
      draw(performance.now());
      redraw.current = () => {
        if (!running) draw(performance.now());
      };
      io = new IntersectionObserver(([e]) => {
        visible = e.isIntersecting;
        sync();
      });
      io.observe(host);
      ro = new ResizeObserver(() => {
        resize();
        if (!running) draw(performance.now());
      });
      ro.observe(host);
    };
    // After first paint and when the main thread is idle: start compiling.
    const hasIdle = typeof window.requestIdleCallback === "function";
    const idle = (cb: () => void): number => (hasIdle ? window.requestIdleCallback(cb, { timeout: 1500 }) : globalThis.setTimeout(cb, 300) as unknown as number);
    const startId = idle(() => {
      if (!alive || !init()) return;
      boot();
    });
    document.addEventListener("visibilitychange", sync);
    const lost = (e: Event) => {
      e.preventDefault(); // allow a restore
      stop();
      res = null; // its objects died with the context
      delete cv.dataset.on; // the poster shows again
    };
    const restored = () => {
      if (!init()) return;
      const after = () => {
        if (!alive) return;
        if (!ready()) {
          wait = requestAnimationFrame(after);
          return;
        }
        if (!bind()) return;
        resize();
        draw(performance.now());
        sync();
      };
      after();
    };
    cv.addEventListener("webglcontextlost", lost);
    cv.addEventListener("webglcontextrestored", restored);

    return () => {
      alive = false;
      if (hasIdle) window.cancelIdleCallback(startId);
      else globalThis.clearTimeout(startId);
      cancelAnimationFrame(wait);
      stop();
      redraw.current = null;
      io?.disconnect();
      ro?.disconnect();
      document.removeEventListener("visibilitychange", sync);
      cv.removeEventListener("webglcontextlost", lost);
      cv.removeEventListener("webglcontextrestored", restored);
      release();
    };
  }, []);

  return (
    <div ref={wrap} className={s.silk}>
      <div className={s.poster} />
      <canvas ref={canvas} className={s.canvas} role="img" aria-label={label} />
    </div>
  );
}
