import { ArrowUpRight } from "@/components/event-site/frame";
import { siteConfig } from "@/site.config";

const { editions } = siteConfig;

/**
 * The record, as a ledger.
 *
 * One row per edition: the year, the dates when somebody has supplied them,
 * a plain note, and the host of the site that year's team built. It replaced
 * a wall of screenshots of those sites, which argued the same five years at
 * ten times the weight and said nothing about the event.
 *
 * The host is printed rather than the words "the 2023 site", because
 * 2023.morganhacks.com is a thing a sponsor can read off the page and type
 * in themselves, and a link whose destination is visible is a stronger
 * claim than one that hides it.
 *
 * The current year is a row with no link, which is what makes the run read
 * as five Aprils with this one at the end of it rather than four and a
 * promise.
 */
export function EditionLedger() {
  return (
    <ol className="es-ledger">
      {editions.map((entry) => {
        const live = entry.href !== null;
        const Row = live ? "a" : "div";

        return (
          <li key={entry.year}>
            <Row
              {...(live ? { href: entry.href as string } : {})}
              className={`es-ledger__row${live ? "" : " es-ledger__row--now"}`}
            >
              <span className="es-ledger__year">{entry.year}</span>

              <span className="es-ledger__text">
                {entry.dates === null ? null : (
                  <span className="es-ledger__dates es-label">{entry.dates}</span>
                )}
                <span className="es-ledger__note">{entry.note}</span>
              </span>

              <span className="es-ledger__go es-label">
                {live ? (
                  <>
                    {new URL(entry.href as string).host}
                    <ArrowUpRight />
                  </>
                ) : (
                  "You are here"
                )}
              </span>
            </Row>
          </li>
        );
      })}
    </ol>
  );
}
