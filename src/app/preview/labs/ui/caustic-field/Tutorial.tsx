/* Tutorial for the caustic field (D9: tutorials ship beside resources). */
export function Tutorial() {
  return (
    <>
      <p>
        The bright, moving web on the floor of a pool is a caustic: light bent by the water&rsquo;s surface and gathered where rays cross. Most caustic shaders
        imitate the look with layered noise. This one follows the light, which takes fewer lines than you might expect and keeps the field honest at any scale.
      </p>

      <h3>1. A surface made of waves</h3>
      <p>
        The water is twelve plane waves added together, each with its own direction, wavelength and starting phase, all drawn from the <code>seed</code>. Long
        waves move faster than short ones, at the deep-water rate ω = √(g·k), which is why the pattern drifts and reforms instead of sliding as one sheet.
      </p>

      <h3>2. Where the light lands</h3>
      <p>
        A ray passing through a tilted patch of surface is pushed sideways in proportion to the slope. Follow every ray down to the floor and you get a map from
        surface to floor. Where that map squeezes a patch of rays into a smaller area, the floor is brighter by exactly the ratio of the areas: the inverse of
        the map&rsquo;s Jacobian determinant. The determinant depends on the surface&rsquo;s curvature, and the curvature of a sine wave is known exactly, so the
        shader computes the brightness of each pixel directly, with no texture and no second pass.
      </p>
      <p>
        <code>focus</code> sets how far below the surface the floor lies. Below 1 the rays never cross and the light only ripples; above 1 they fold over each
        other and the sharp lines appear. <code>dispersion</code> gives red, green and blue slightly different depths, so the lines split into colour at their
        edges, as they do under thick glass.
      </p>

      <h3>3. Cheap to run</h3>
      <p>
        The phases of the twelve waves are advanced on the CPU and wrapped to one turn, so the GPU only ever sees small numbers, and long sessions stay sharp on
        phones. The shared Ascervon GPU runtime caps the frame rate at 30 for this slow motion, caps the pixel ratio at 1.5, and stops drawing when the field is
        off screen or the tab is hidden.
      </p>

      <h3>4. Poster first, still when asked</h3>
      <p>
        A CSS gradient in the same colours is painted before any script runs; the canvas fades in over it once its first frame exists. If WebGL is missing, or the
        visitor asks to save data, the poster simply stays. With reduced motion the field renders one frame and stops; you can choose which moment with{" "}
        <code>stillTime</code>.
      </p>

      <h3>Ripples</h3>
      <p>
        With <code>ripples</code>, a touch or click on the field&rsquo;s container drops a ring into the same water. A ring is a packet of waves travelling
        outward from a point, so its curvature is written in polar form: the second derivative along the radius, plus the first derivative over the radius
        across it. For short waves the second derivative is close to minus the wavenumber squared times the height, so the ring needs no extra texture or
        simulation: it is four more terms in the same Hessian, and the light focuses through it exactly as it does through the ambient waves. A ring spreads,
        weakens and is gone within about three seconds; at most four are in the water at once. <code>lightPosition</code> moves the pool of light, for example
        below a wall lit from a pool.
      </p>

      <h3>Use it</h3>
      <ol>
        <li>Install it with the command above.</li>
        <li>
          Give the section you want to light <code>position: relative</code> and put <code>{`<CausticField />`}</code> first inside it. Position your content
          above it.
        </li>
        <li>
          The field is decoration and has no contrast of its own: text over it needs a scrim or a surface, as the example does. The brightest the field gets is
          the <code>light</code> colour, so test your text against that.
        </li>
        <li>Tune it in the demo, then copy the JSX or the link.</li>
      </ol>
    </>
  );
}
