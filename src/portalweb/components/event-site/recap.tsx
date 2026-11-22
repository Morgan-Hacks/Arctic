/**
 * The recap, as a contact sheet.
 *
 * Six frames in the order the weekend runs, which is the thing somebody
 * deciding whether to give up a Saturday actually wants to see. It stands
 * where a wall of screenshots of the five previous sites used to.
 *
 * Nobody has sent photographs yet, so the empty state is the design rather
 * than a hole in it: a blueprint grid behind a pair of crop marks and a mono
 * index, which is what a contact sheet looks like before the film is
 * developed and is honest about why it is empty. A frame with a `src` draws
 * the photograph and the blank disappears, one frame at a time, so the
 * section is never half broken while the pictures trickle in.
 *
 * A server component. There is nothing here to know but the data.
 */
export type RecapFrame = {
  caption: string;
  note: string;
  src: string | null;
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
                <img
                  src={frame.src}
                  alt={frame.note}
                  width={1200}
                  height={800}
                  loading="lazy"
                  decoding="async"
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
