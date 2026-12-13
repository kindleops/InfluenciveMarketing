"use client";

import { useEffect, useRef } from "react";
import s from "./silk.module.css";

/* Black silk under a single moving light: a procedural fragment shader in raw
   WebGL (no library), monochrome, rendered at reduced resolution because the
   surface is soft by nature. The CSS poster underneath is the complete picture
   without WebGL; the canvas fades in over it once the first frame is drawn.
   Pauses off screen and when the tab is hidden; one still frame under reduced
   motion. */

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
    const gl = cv.getContext("webgl", { antialias: false, alpha: false, powerPreference: "low-power", preserveDrawingBuffer: false });
    if (!gl) return; // poster stays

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
        if (gl.getShaderParameter(sh, gl.COMPILE_STATUS)) return sh;
        gl.deleteShader(sh);
        return null;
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

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const scale = 0.55; // soft surface: render below CSS resolution, upscale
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
    const loop = (now: number) => {
      draw(now);
      raf = requestAnimationFrame(loop);
    };
    const start = () => {
      if (running || reduced || !res) return;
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

    if (!init()) return;
    resize();
    draw(performance.now());
    redraw.current = () => {
      if (!running) draw(performance.now());
    };

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      sync();
    });
    io.observe(host);
    const ro = new ResizeObserver(() => {
      resize();
      if (!running) draw(performance.now());
    });
    ro.observe(host);
    document.addEventListener("visibilitychange", sync);
    const lost = (e: Event) => {
      e.preventDefault(); // allow a restore
      stop();
      res = null; // its objects died with the context
      delete cv.dataset.on; // the poster shows again
    };
    const restored = () => {
      if (!init()) return;
      resize();
      draw(performance.now());
      sync();
    };
    cv.addEventListener("webglcontextlost", lost);
    cv.addEventListener("webglcontextrestored", restored);

    return () => {
      stop();
      redraw.current = null;
      io.disconnect();
      ro.disconnect();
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
