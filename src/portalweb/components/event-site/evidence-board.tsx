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
const imageIndex = (yearIndex: number, photoIndex: number) => (yearIndex + photoIndex) % 4;

export function EvidenceBoard({ editions }: { editions: readonly BoardEdition[] }) {
  const archive = editions.filter((edition) => edition.href !== null);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [photoIndex, setPhotoIndex] = useState(0);
  const closeButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (selectedIndex === null) return;
    closeButton.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSelectedIndex(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedIndex]);

  const open = (index: number) => {
    setPhotoIndex(0);
    setSelectedIndex(index);
  };
  const selected = selectedIndex === null ? null : archive[selectedIndex];
  const goToYear = (delta: number) => {
    if (selectedIndex === null || archive.length === 0) return;
    setPhotoIndex(0);
    setSelectedIndex((selectedIndex + delta + archive.length) % archive.length);
  };

  return (
    <>
      <div className="boardwrap reveal">
        <div className="board" aria-label="MorganHacks edition evidence board">
          <svg className="string" viewBox="0 0 1200 860" preserveAspectRatio="none" aria-hidden="true">
            <path pathLength="1" d="M150 130 L400 390 L640 120 L860 390 L1060 150" />
          </svg>

          {archive.map((edition, index) => (
            <button
              key={edition.year}
              type="button"
              className={`pol ${positions[index] ?? "n0"} ${rotations[index] ?? "rt0"}`}
              onClick={() => open(index)}
              aria-label={`Open the ${edition.year} album`}
            >
              <span className="tape" aria-hidden="true" />
              <span className={`img i${index}`} aria-hidden="true" />
              <span className="cap">
                <b>{edition.year}</b>
                <small>Theme details to come</small>
              </span>
              <span className="go" aria-hidden="true">OPEN ALBUM</span>
            </button>
          ))}

          <div className="tgt nt" aria-label="Current target: MorganHacks 2027, The Heist">
            <span className="tape" aria-hidden="true" />
            <small>CURRENT TARGET</small>
            <b>2027</b>
            <small>THE HEIST</small>
          </div>

          <div className="note nA">5 years.<br />1 crew.</div>
          <div className="note nB">Who&apos;s the inside man? Check the 2024 album.</div>
          {archive.map((edition, index) => (
            <i key={edition.year} className={`pin ${positions[index] ?? "n0"}`} aria-hidden="true" />
          ))}
          <i className="pin nt" aria-hidden="true" />
        </div>
      </div>

      {selected && selectedIndex !== null ? (
        <div className="ov" role="dialog" aria-modal="true" aria-labelledby="case-title" onClick={(event) => {
          if (event.target === event.currentTarget) setSelectedIndex(null);
        }}>
          <button className="ovbg" type="button" aria-label="Close album" onClick={() => setSelectedIndex(null)} />
          <article className="dossier">
            <span className="ftab">CASE FILE 0{selectedIndex + 1}</span>
            <span className="dstamp">Declassified</span>
            <button ref={closeButton} className="x" type="button" onClick={() => setSelectedIndex(null)}>
              Close file
            </button>

            <header className="dh">
              <div className="dy" id="case-title">{selected.year}</div>
              <div>
                <div className="dt">Theme details to come</div>
                <p className="dm">{selected.dates ? `${selected.dates}. ` : "MorganHacks at Morgan State University. "}{selected.note}</p>
              </div>
            </header>

            <div className="db">
              <div className="view">
                <span className="tape" aria-hidden="true" />
                <div className={`vimg i${imageIndex(selectedIndex, photoIndex)}`}>
                  <span>[photo]</span>
                </div>
                <div className="vcap">Photo {photoIndex + 1} from the {selected.year} album</div>
                <button className="ar l" type="button" onClick={() => setPhotoIndex((photoIndex + 7) % 8)} aria-label="Previous photo">‹</button>
                <button className="ar r" type="button" onClick={() => setPhotoIndex((photoIndex + 1) % 8)} aria-label="Next photo">›</button>
              </div>
              <div className="thumbs">
                {Array.from({ length: 8 }, (_, index) => (
                  <button
                    key={index}
                    type="button"
                    className={`th${index === photoIndex ? " on" : ""}`}
                    onClick={() => setPhotoIndex(index)}
                    aria-label={`Photo ${index + 1}`}
                    aria-pressed={index === photoIndex}
                  >
                    <span className={`img i${imageIndex(selectedIndex, index)}`} />
                  </button>
                ))}
              </div>
            </div>

            {selected.href ? (
              <div className="df">
                <button className="btn g" type="button" onClick={() => goToYear(-1)}>← {archive[(selectedIndex + archive.length - 1) % archive.length].year} file</button>
                <span className="eb">Photo {photoIndex + 1} of 8</span>
                <button className="btn g" type="button" onClick={() => goToYear(1)}>{archive[(selectedIndex + 1) % archive.length].year} file →</button>
              </div>
            ) : null}

          </article>
        </div>
      ) : null}
    </>
  );
}
