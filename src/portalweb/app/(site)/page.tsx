import { Frame, SectionHead, SplitWords, Ticker } from "@/components/event-site/frame";
import { Recap } from "@/components/event-site/recap";
import { CountUp, Reveal, RotatingWord, VaultDial } from "@/components/event-site/motion";
import { Skyline } from "@/components/event-site/skyline";
import { EVENT_SITE, isOn } from "@/lib/features";
import { siteConfig } from "@/site.config";

const {
  announcement,
  contactEmail,
  socials,
  mlh,
  edition,
  facts,
  ticker,
  figures,
  weekend,
  recap,
  sponsors,
} = siteConfig;

/**
 * The public page between editions.
 *
 * Three lines of type and a footer. There is one fact to communicate and no
 * date to put a countdown on, so the page is the sentence and nothing else --
 * no scene, no board, no client components and no state.
 *
 * Still the page `/` renders whenever enable_event_site_feature is off, which
 * is everywhere except staging. Untouched by the event site below it.
 */
function Holding() {
  return (
    <div className="screen">
      <header className="topline">
        <p className="wordmark">MorganHacks</p>

        {/* MLH require the badge hotlinked from their host and pinned to a top
            corner. A plain <img> because it is an SVG, so next/image would add
            a remote-pattern config for nothing. */}
        <a className="mlh" href={mlh.href} target="_blank" rel="noopener noreferrer">
          <img
            src={mlh.badge}
            alt={`Major League Hacking ${mlh.season} Hackathon Season`}
            width={80}
            height={139}
          />
        </a>
      </header>

      <main className="copy">
        {/* Two rules, opening and closing the block. They carry no information,
            which is why they are rules and not words: they are what makes the
            three lines between them read as one object rather than a stack. */}
        <span className="mark" aria-hidden="true" />

        <p className="eyebrow">{announcement.eyebrow}</p>
        <h1 className="headline">{announcement.headline}</h1>
        <p className="line">{announcement.line}</p>

        <span className="mark" aria-hidden="true" />
      </main>

      <footer className="foot">
        <nav className="links" aria-label="MorganHacks on social media">
          <a href={socials.instagram} target="_blank" rel="noopener noreferrer">
            Instagram
          </a>
          <a href={socials.linkedin} target="_blank" rel="noopener noreferrer">
            LinkedIn
          </a>
          <a href={socials.tiktok} target="_blank" rel="noopener noreferrer">
            TikTok
          </a>
        </nav>

        <span className="foot__sep" aria-hidden="true">
          ·
        </span>

        <a href={`mailto:${contactEmail}`}>{contactEmail}</a>
      </footer>
    </div>
  );
}

function EventHome() {
  return (
    <Frame current="home">
      <section className="es-hero">
        <div className="es-hero__top">
          <div>
            <p className="es-badge">
              <span className="es-badge__dot" aria-hidden="true" />
              {edition.eyebrow}
            </p>

            {/* The fixed part of the sentence arrives a word at a time, then
                the part that changes starts changing. */}
            <h1 className="es-hero__title">
              <SplitWords text={edition.headlineLead} />{" "}
              <RotatingWord words={edition.rotating} />
            </h1>

            <p className="es-hero__deck">{edition.deck}</p>

            <div className="es-hero__actions">
              <a className="es-btn" href="/sponsors">
                Sponsor us
              </a>
              <a className="es-btn es-btn--ghost" href="/editions">
                Every edition
              </a>
            </div>

            {/* No apply button, because there is nowhere for it to go. A
                control that opens nothing is the thing the holding page
                exists to avoid, which is a dead form left up. */}
            <p className="es-note" style={{ marginTop: "1.25rem" }}>
              Applications are not open yet. The dates are announced here first.
            </p>
          </div>

          <VaultDial />
        </div>

        <div className="es-panel">
          <dl className="es-facts">
            {facts.map((fact) => (
              <div key={fact.label}>
                <dt className="es-label">{fact.label}</dt>
                <dd>{fact.value}</dd>
              </div>
            ))}
          </dl>
        </div>

        {/* Baltimore, as a blueprint over a grid. The one piece of scenery
            that is specific to MorganHacks rather than decoration that could
            belong to anybody. */}
        <div className="es-city">
          <Skyline />
        </div>
      </section>

      {/* The band under the hero. Full bleed, moving, and every line of it
          written down at rest somewhere further down the page. */}
      <Ticker items={ticker} />

      <section className="es-sec">
        <SectionHead folio="01" kicker="The event" heading="What it is." />
        <Reveal>
        <div className="es-prose es-prose--two es-prose--drop">
          {edition.lede.map((para) => (
            <p key={para.slice(0, 24)}>{para}</p>
          ))}
        </div>
        </Reveal>
      </section>

      <section className="es-sec">
        <SectionHead
          folio="02"
          kicker="The weekend"
          heading="Saturday to Sunday."
          lede="The running order is not set yet. The shape of it has been the same for five years."
        />
        <Reveal group>
        <div className="es-weekend">
          {weekend.map((part) => (
            <div key={part.heading}>
              <h3>{part.heading}</h3>
              <p className="es-weekend__body">{part.body}</p>
            </div>
          ))}
        </div>
        </Reveal>

        <blockquote className="es-pull">
          You arrive with an idea or with none at all, and you leave having
          built something with people you had not met.
          <cite>What the weekend is</cite>
        </blockquote>
      </section>

      <section className="es-sec">
        <SectionHead
          folio="03"
          kicker="The record"
          heading="One April at a time."
          lede="Five Aprils since 2023, through a change of organizers every time."
        />

        <dl className="es-figures">
          {figures.map((figure) => (
            <div key={figure.label}>
              <dt className="es-figures__n">
                <CountUp value={figure.n} />
              </dt>
              <dd className="es-figures__label">{figure.label}</dd>
            </div>
          ))}
        </dl>

        {/* The years themselves are a ledger of text and links, and it lives
            on its own page. Five rows of it here would push the recap below
            the fold, and the recap is what somebody is actually asking for
            when they want to know what this weekend is. */}
        <p className="es-note">
          <a href="/editions">Every edition</a>, with the dates and a link out to each
          site.
        </p>
      </section>

      <section className="es-sec">
        <SectionHead
          folio="04"
          kicker="The recap"
          heading="What the weekend looks like."
          lede="Saturday morning to Sunday afternoon, in the order it happens."
        />
        <Reveal group>
          <Recap frames={recap.frames} />
        </Reveal>
        {/* The pending note is about the blanks, so it goes when the last
            one does rather than sitting under six photographs claiming
            something is missing. */}
        {recap.frames.some((frame) => frame.src === null) ? (
          <p className="es-note es-recap__pending">{recap.note}</p>
        ) : null}
      </section>

      <section className="es-sec">
        <SectionHead folio="05" kicker="Sponsors" heading="It is free because it is paid for." />
        <div className="es-closing">
          <p>{sponsors.letter[1]}</p>
          <p>
            <a className="es-btn" href="/sponsors">
              Read the prospectus
            </a>
          </p>
        </div>
      </section>
    </Frame>
  );
}

export default function Home() {
  return isOn(EVENT_SITE) ? <EventHome /> : <Holding />;
}
