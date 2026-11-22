import Image from "next/image";

/**
 * The recap, as a contact sheet.
 *
 * Six frames in the order the weekend runs, which is the thing somebody
 * deciding whether to give up a Saturday actually wants to see. It stands
 * where a wall of screenshots of the five previous sites used to.
 *
 * Until a frame has a photograph the empty state is the design rather than a
 * hole in it: a blueprint grid behind a pair of crop marks and a mono index,
 * which is what a contact sheet looks like before the film is developed and is
 * honest about why it is empty. A frame with a `src` draws the photograph and
 * its blank disappears, one frame at a time, so the section is never half
 * broken while the pictures arrive.
 *
 * `next/image` with `fill`, not a plain tag, because these are photographs
 * somebody will drop in from a camera or a phone. Six untouched exports would
 * be tens of megabytes on the busiest page of the site, and the person adding
 * them should not have to know that. Next resizes and re-encodes each one and
 * picks a width from `sizes`, so a frame is no heavier than the box it fills.
 * `fill` rather than width and height because the frame is already a 3:2 box
 * in CSS and nothing here knows the dimensions of a photograph that does not
 * exist yet.
 *
 * A server component. There is nothing here to know but the data.
 */
export type RecapFrame = {
  caption: string;
  note: string;
  src: string | null;
  /**
   * What the photograph shows, for anybody who cannot see it.
   *
   * The note underneath is a caption: it says which part of the weekend the
   * frame belongs to, not what is in the picture, and the two are only the
   * same thing by accident. It stands in until a real photograph arrives with
   * a real description of itself.
   */
  alt?: string;
};

export function Recap({ frames }: { frames: readonly RecapFrame[] }) {
  return (
    <ol className="es-recap">
      {frames.map((frame, i) => (
        <li key={frame.caption} className="es-frame">
          <figure className="es-frame__fig">
            <div className="es-frame__shot">
              {frame.src === null ? (
                <div className="es-frame__blank">
                  <span className="es-label">Photo to come</span>
                </div>
              ) : (
                <Image
                  src={frame.src}
                  alt={frame.alt ?? frame.note}
                  fill
                  /* Three columns inside a 76rem shell land at about 390px,
                     and below that the grid is halves and then singles. */
                  sizes="(min-width: 76rem) 390px, (min-width: 64rem) 32vw, (min-width: 40rem) 48vw, 92vw"
                />
              )}

              {/* The index belongs to the sheet, not to the picture, so it
                  sits outside the frame's own description. */}
              <span className="es-frame__index es-label" aria-hidden="true">
                {String(i + 1).padStart(2, "0")}
              </span>
            </div>

            <figcaption className="es-frame__cap">
              <span className="es-frame__name">{frame.caption}</span>
              <span className="es-frame__note">{frame.note}</span>
            </figcaption>
          </figure>
        </li>
      ))}
    </ol>
  );
}
