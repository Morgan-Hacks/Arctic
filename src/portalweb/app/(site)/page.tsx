import { EvidenceBoard } from "@/components/event-site/evidence-board";
import { Frame } from "@/components/event-site/frame";
import { EVENT_SITE, isOn } from "@/lib/features";
import { siteConfig } from "@/site.config";

  const { announcement, contactEmail, socials, mlh } = siteConfig;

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
  const tracks: ReadonlyArray<readonly [string, string]> = [
    ["Lockpick", "Hardware"],
    ["High Roller", "Entertainment"],
    ["Robin Hood", "Social good"],
    ["Blackout", "Cybersecurity"],
    ["Mastermind", "Education"],
    ["Pulse", "Healthcare"],
  ];

  return (
    <Frame current="home">
      <section className="hero" id="top">
        <div className="wrap">
          <div className="copy">
            <div className="eb rise d1">Case file no. 2027-05</div>
            <h1 className="disp h1">
              <span>Take</span>
              <span className="w2">Five.<svg className="under" viewBox="0 0 400 30" preserveAspectRatio="none" aria-hidden="true"><path d="M4 18 C80 4 150 28 230 12 S360 20 396 8" pathLength="1" /></svg></span>
            </h1>
            <span className="stamp hs" aria-hidden="true">Top secret</span>
            <p className="lede rise d2">
              Five years of getting away with it. Now we need a crew for the biggest job yet.
            </p>

            <div className="file rise d2" aria-label="MorganHacks 2027 event details">
              <span className="tl" style={{ "--ch": "30ch", "--d": ".8s" } as React.CSSProperties}>
                SUBJECT: Morgan State vault
              </span>
              <span className="tl" style={{ "--ch": "22ch", "--d": "1.5s" } as React.CSSProperties}>
                TARGET DATE: APRIL 2027
              </span>
              <span className="tl" style={{ "--ch": "22ch", "--d": "2.1s" } as React.CSSProperties}>
                LOCATION: MORGAN STATE
              </span>
              <span className="tl" style={{ "--ch": "18ch", "--d": "2.7s" } as React.CSSProperties}>
                CREW SIZE: 2 to 4
              </span>
              <span className="tl" style={{ "--ch": "19ch", "--d": "3.2s" } as React.CSSProperties}>
                STATUS: RECRUITING
              </span>
            </div>

            <div className="cta rise d3">
              <a className="btn p" href="#join">Sign on to the crew</a>
              <a className="btn g" href="#board">Open the evidence</a>
            </div>
          </div>

          <div className="collage">
            <div className="bigfive" aria-hidden="true">5</div>
            <div className="sticky">Year 5!!</div>
          </div>
        </div>
      </section>

      <section className="bsec" id="board">
        <div className="wrap bhead reveal">
          <div className="eb">Exhibit A</div>
          <h2 className="disp title">Five years of evidence.</h2>
          <p className="sub">Every job left a trail. Follow the string from the first year to the target. Open any photo to see the full album.</p>
        </div>
        <EvidenceBoard editions={siteConfig.editions} />
        <div className="tear" aria-hidden="true" />
      </section>

      <section className="anni" id="year5" style={{ background: "var(--sheet)" }}>
        <div className="wrap">
          <div className="sheet reveal">
            <span className="clip" aria-hidden="true" />
            <span className="five" aria-hidden="true">5</span>
            <div className="eb">Re: the file we thought we closed</div>
            <h2 className="disp title">Five years. One more job.</h2>
            <p className="sub" style={{ font: "400 17px/2 var(--type)" }}>We started small and kept raising the stakes. Year five is the biggest vault yet.</p>
            <div className="stats">
              <div className="row">Years running<i /><span className="cnt c1" /></div>
              <div className="row">Tracks to crack<i /><span className="cnt c2" /></div>
              <div className="row">Crew size<i /><span className="cw">2 to 4</span></div>
              <div className="row">Prizes on the table<i /><span className="cw">Come and win</span></div>
            </div>
            <div className="big">Case<br />reopened</div>
          </div>
        </div>
      </section>

      <section className="brief" id="briefing">
        <div className="wrap">
          <div className="reveal">
            <div className="eb">The briefing</div>
            <h2 className="disp title">Plan the score.</h2>
          </div>
          <div className="cards">
            <article className="card reveal">
              <span className="tape" aria-hidden="true" />
              <h3>The plan</h3>
              <p>Kickoff, build and demos in one weekend. The full schedule gets filed here soon.</p>
            </article>
            <article className="card reveal">
              <span className="tape" aria-hidden="true" />
              <h3>The loot</h3>
              <p>Come and win prizes. The full payout gets filed here soon.</p>
            </article>
            <article className="card reveal">
              <span className="tape" aria-hidden="true" />
              <h3>The crew</h3>
              <p>Teams of 2 to 4. Bring your people or find a crew on the day.</p>
            </article>
          </div>
          <div className="tags" aria-label="Project tracks">
            {tracks.map(([name, category]) => (
              <span className="tag" key={name}><b>{name}</b><small>{category}</small></span>
            ))}
          </div>
        </div>
      </section>

      <section className="sband">
        <div className="wrap reveal">
          <div>
            <div className="eb" style={{ color: "#9fb0e0" }}>Investors wanted</div>
            <h2 className="disp" style={{ color: "#fff", fontSize: "clamp(36px,4.6vw,64px)", margin: "6px 0 0" }}>Want to back the job?</h2>
          </div>
          <a className="btn p" href="/sponsors">See sponsor tiers</a>
        </div>
      </section>

      <section className="join" id="join">
        <div className="wrap">
          <div className="eb">Your move</div>
          <h2 className="disp title" style={{ fontSize: "clamp(56px,9vw,130px)" }}>Join the crew.</h2>
          <div className="slip reveal">
            <div className="l">
              <div className="eb">Agent application</div>
              <h3>MorganHacks 2027</h3>
              <p>Spots open soon. Sign on now and we&apos;ll send the briefing.</p>
            </div>
            <div className="r">
              <a className="btn p ping" href={`mailto:${contactEmail}?subject=MorganHacks%202027%20updates`}>Sign on</a>
              <span className="eb" style={{ textAlign: "center" }}>No. 2027-05</span>
            </div>
          </div>
        </div>
      </section>
    </Frame>
  );
}

export default function Home() {
  return isOn(EVENT_SITE) ? <EventHome /> : <Holding />;
}
