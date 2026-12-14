/* Tutorial for optical glass (D9: tutorials ship beside resources). */
export function Tutorial() {
  return (
    <>
      <p>
        Most glass effects blur the backdrop and call it glass. Real glass does something else: where its edge curves, it bends light, so whatever sits behind the
        rim appears pulled in towards the middle, and blue bends a little more than red. This component models that bend from the shape of the edge, and says
        plainly which browsers can draw it.
      </p>

      <h3>1. A profile, then a normal</h3>
      <p>
        The face of the glass is flat. Only the bezel, a band <code>bezel</code> pixels wide around the edge, curves. Its cross-section is a profile: a quarter
        circle (<code>convex</code>), a softer superellipse (<code>squircle</code>) or a straight bevel (<code>chamfer</code>), rising to <code>thickness</code>{" "}
        pixels. The slope of the profile at each point tilts the surface normal outwards, away from the centre.
      </p>

      <h3>2. Snell&rsquo;s law, per pixel</h3>
      <p>
        A ray from your eye meets the tilted surface and bends by the index of refraction (<code>refraction</code>; crown glass is about 1.52). Carried through the
        glass, the bent ray lands some pixels further in. The component works that offset out for every point of the bezel and paints it into a small image:
        red for the horizontal shift, green for the vertical, 128 for none. It only depends on how far a point is from the edge, so a lookup table of 129 values
        covers every pixel.
      </p>

      <h3>3. Let the browser move the pixels</h3>
      <p>
        That image becomes an SVG <code>feImage</code>, and <code>feDisplacementMap</code> moves each backdrop pixel by the amount it encodes. The filter is applied
        with <code>backdrop-filter: url(#id)</code>. For dispersion the backdrop is displaced five times, each a little more than the last, as five wavelengths from
        red to blue would bend. Each copy gives its share of red, green and blue, so the fringe is a continuous spectrum rather than three hard copies.
        The bezel is also marked in the map&rsquo;s blue channel, and only there is the image softened by the spread, so the flat face stays sharp.
      </p>

      <h3>4. Honest tiers</h3>
      <p>
        Only Blink (Chrome, Edge and the browsers built on it) draws SVG filters inside <code>backdrop-filter</code>. Firefox and Safari accept the syntax and draw
        nothing, and no script can read back what a backdrop filter painted, so the component cannot simply test the result. It offers <b>refract</b> where
        Blink&rsquo;s own API, <code>navigator.userAgentData</code>, exists; <b>frost</b> (blur and saturation) wherever <code>backdrop-filter</code> works; and{" "}
        <b>solid</b> everywhere else. Forced colours, reduced transparency and a request for more contrast always get solid. The three panels under the demo
        show what your browser does with each request.
      </p>

      <h3>5. Contrast, enforced</h3>
      <p>
        Text on glass fails when something bright or dark slides behind it. The tint layer has opacity <var>a</var> over an unknown backdrop <var>B</var>, and the browser
        mixes them channel by channel: <code>C = a·T + (1 − a)·B</code>. Luminance rises with every channel, so whatever <var>B</var> is, the result is no brighter
        than with a white backdrop and no darker than with a black one. Blur, saturation and refraction only move or clamp backdrop colours, so that range still
        holds. The component searches for the smallest <var>a</var> at which the ink keeps 4.5:1 (or 7:1 for AAA) at both ends, rounds it up to the browser&rsquo;s
        alpha step, and never paints less, whatever <code>opacity</code> you ask for. If your ink cannot reach the target on your tint, a light or dark ink
        replaces it; if no ink can (a mid grey), the tint is darkened. A glass with no text in it gets no floor.
      </p>
      <p>
        This is why honest glass with text on it is darker than most mock-ups: a smoke tint needs to be about 0.61 opaque for light text to survive a white page
        sliding behind it. Use size, weight and the width axis for hierarchy inside the glass, not a dimmer grey, because the floor is computed for the ink
        colour.
      </p>

      <h3>6. Light</h3>
      <p>
        A one-pixel rim is lit on the side facing the light and faintly on the opposite side, and an inset glow gathers on the lit edges of the bezel.{" "}
        <code>sheen</code> lights the bevel itself, bright towards the light and darker opposite, inside the bezel where no content sits. The frost tier,
        which cannot bend the backdrop, always draws that bevel, so its edge still reads as thick glass. The light follows the pointer, eased; with reduced
        motion it holds at <code>lightAngle</code>, which defaults to the top-left light used across Ascervon.
      </p>

      <h3>Use it</h3>
      <ol>
        <li>Install it with the command above.</li>
        <li>
          Wrap a panel: <code>{`<OpticalGlass as="nav" aria-label="Main">…</OpticalGlass>`}</code>. Keep the padding: content inside the bezel stays clear of the
          rim light.
        </li>
        <li>Tune the optics in the demo, then copy the JSX or the link. The tint, ink and opacity you choose are checked, not trusted.</li>
        <li>
          To know which tier a visitor got, pass <code>onResolve</code>; it receives the tier, ink, tint, opacity and floor actually used.
        </li>
      </ol>
    </>
  );
}
