"use client";

import { useEffect, useRef, useState } from "react";

export type BoardEdition = {
  year: string;
  dates: string | null;
  note: string;
  href: string | null;
};

const positions = ["n0", "n1", "n2", "n3"] as const;
const rotations = ["rt0", "rt1", "rt2", "rt3"] as const;

export function EvidenceBoard({
  editions,
  current,
  contactEmail,
}: {
  editions: readonly BoardEdition[];
  current: BoardEdition;
  contactEmail: string;
}) {
  const archive = editions.filter((edition) => edition.href !== null);
  const [selected, setSelected] = useState<BoardEdition | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const element = dialog.current;
    if (!element) return;

    if (selected && !element.open) {
      element.showModal();
      closeButton.current?.focus();
    } else if (!selected && element.open) {
      element.close();
    }
  }, [selected]);

  const open = (edition: BoardEdition) => setSelected(edition);
  const close = () => {
    dialog.current?.close();
    setSelected(null);
  };

  return (
    <>
      <div className="boardwrap reveal">
        <div className="board" aria-label="MorganHacks edition evidence board">
          <svg className="string" viewBox="0 0 1200 860" aria-hidden="true">
            <path d="M150 130 C230 225 300 270 400 390 S550 180 640 120 S760 290 860 390 S980 275 1060 150" />
          </svg>

          {archive.map((edition, index) => (
            <button
              key={edition.year}
              type="button"
              className={`pol ${positions[index] ?? "n0"} ${rotations[index] ?? "rt0"}`}
              onClick={() => open(edition)}
              aria-label={`Open the ${edition.year} MorganHacks case file`}
            >
              <span className="tape" aria-hidden="true" />
              <span className={`img i${index}`} aria-hidden="true">
                <span className="photo-mark">MH</span>
              </span>
              <span className="cap">
                <b>{edition.year}</b>
                <small>{edition.dates ?? edition.note}</small>
              </span>
              <span className="go" aria-hidden="true">OPEN FILE</span>
            </button>
          ))}

          <button
            type="button"
            className="tgt nt"
            onClick={() => open(current)}
            aria-label={`Open the current ${current.year} case file`}
          >
            <span className="tape" aria-hidden="true" />
            <b>{current.year}</b>
            <small>THE HEIST</small>
          </button>

          <div className="note nA">5 years.<br />1 crew.<br />One more job.</div>
          <div className="note nB">Check the 2024 file.</div>
          {archive.map((edition, index) => (
            <i key={edition.year} className={`pin ${positions[index] ?? "n0"}`} aria-hidden="true" />
          ))}
          <i className="pin nt" aria-hidden="true" />
        </div>
      </div>

      <dialog
        ref={dialog}
        className="ov"
        aria-labelledby="case-title"
        onClose={() => setSelected(null)}
        onClick={(event) => {
          if (event.target === event.currentTarget) close();
        }}
      >
        <button className="ovbg" type="button" aria-label="Close case file" onClick={close} />
        {selected ? (
          <article className="dossier">
            <span className="ftab">CASE FILE {selected.year}</span>
            <span className="dstamp">Declassified</span>
            <button ref={closeButton} className="x" type="button" onClick={close}>
              Close file
            </button>

            <header className="dh">
              <div className="dy">{selected.year}</div>
              <div>
                <div className="dt">{selected.year === current.year ? "The current target" : "The MorganHacks record"}</div>
                <p className="dm">
                  {selected.dates ? `${selected.dates}. ` : "April 2027, exact dates to come. "}
                  {selected.note}
                </p>
              </div>
            </header>

            <div className="db">
              <div className="view">
                <span className="tape" aria-hidden="true" />
                <div className={`vimg i${Math.max(0, archive.findIndex((item) => item.year === selected.year))}`}>
                  <span className="photo-mark">MH</span>
                  <span className="photo-coming">Photographs coming soon</span>
                </div>
                <div className="vcap">The photo archive for this edition is being assembled.</div>
              </div>
              <div className="case-record">
                <span className="eb">FILE NOTES</span>
                <p>{selected.note}</p>
                {selected.href ? (
                  <a className="btn p" href={selected.href} target="_blank" rel="noopener noreferrer">
                    Visit the {selected.year} site ↗
                  </a>
                ) : (
                  <a className="btn p" href={`mailto:${contactEmail}?subject=MorganHacks%20${selected.year}`}>
                    Contact the crew
                  </a>
                )}
              </div>
            </div>
          </article>
        ) : null}
      </dialog>
    </>
  );
}
