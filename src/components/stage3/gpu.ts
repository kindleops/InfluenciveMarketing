/* When a cinematic 3D scene may start (founder directive F-14D-P2A §04).

   - Never under reduced motion: callers check that first and show the
     designed still instead.
   - Never on Save-Data, or on devices reporting very little memory or very
     few cores.
   - The renderer is created with failIfMajorPerformanceCaveat, so a browser
     that would draw the scene in software (no GPU, or a blocklisted one)
     declines the context and the page keeps its poster.
   - `?gl` in the URL forces the scene on, for review recordings on machines
     without a GPU. It is never linked from the site. */

type Nav = Navigator & { connection?: { saveData?: boolean }; deviceMemory?: number };

export function forceGl(): boolean {
  return typeof location !== "undefined" && new URLSearchParams(location.search).has("gl");
}

export function gpuWorthTrying(): boolean {
  if (typeof navigator === "undefined") return false;
  if (forceGl()) return true;
  const n = navigator as Nav;
  if (n.connection?.saveData) return false;
  if (typeof n.deviceMemory === "number" && n.deviceMemory < 2) return false;
  if (typeof n.hardwareConcurrency === "number" && n.hardwareConcurrency < 3) return false;
  return true;
}

/** WebGLRenderer options shared by every scene. */
export function rendererOptions(extra: Record<string, unknown> = {}) {
  return { antialias: true, powerPreference: "high-performance" as const, failIfMajorPerformanceCaveat: !forceGl(), ...extra };
}

const SOFTWARE = /swiftshader|llvmpipe|softpipe|software|basic render|mesa offscreen/i;

/** True when the context is drawn by a CPU rasteriser rather than a GPU. */
export function isSoftwareRenderer(gl: WebGLRenderingContext | WebGL2RenderingContext): boolean {
  try {
    const ext = gl.getExtension("WEBGL_debug_renderer_info");
    const name = String(ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER));
    return SOFTWARE.test(name);
  } catch {
    return false;
  }
}

/** Decline a software context unless forced: returns true when the caller should keep the poster. */
export function declineSoftware(gl: WebGLRenderingContext | WebGL2RenderingContext): boolean {
  if (forceGl() || !isSoftwareRenderer(gl)) return false;
  gl.getExtension("WEBGL_lose_context")?.loseContext();
  return true;
}
