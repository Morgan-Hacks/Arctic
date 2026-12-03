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
  const current = siteConfig.editions.find((edition) => edition.year === siteConfig.year)!;
  const tracks: ReadonlyArray<readonly [string, string]> = [
    ["Lockpick", "Hardware"],
    ["High roller", "Entertainment"],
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
            <p className="eb rise d1">Case file no. 2027-05 · year five</p>
            <h1 className="disp h1">
              Take <span className="w2">Five.<svg className="under" viewBox="0 0 600 24" aria-hidden="true"><path d="M8 15 C160 4 330 24 592 9" /></svg></span>
            </h1>
            <span className="stamp hs" aria-hidden="true">Top secret</span>
            <p className="lede rise d2">
              Five years of building something real. Now we need a crew for the next MorganHacks.
            </p>

            <div className="file rise d2" aria-label="MorganHacks 2027 event details">
              <span className="tl" style={{ "--ch": "30ch", "--d": ".2s" } as React.CSSProperties}>
                SUBJECT: Morgan State University
              </span>
              <span className="tl" style={{ "--ch": "22ch", "--d": ".45s" } as React.CSSProperties}>
                TARGET DATE: April 2027 · exact dates to come
              </span>
              <span className="tl" style={{ "--ch": "22ch", "--d": ".7s" } as React.CSSProperties}>
                LOCATION: Baltimore, Maryland
              </span>
              <span className="tl" style={{ "--ch": "18ch", "--d": ".95s" } as React.CSSProperties}>
                CREW SIZE: 2 to 4
              </span>
              <span className="tl" style={{ "--ch": "19ch", "--d": "1.2s" } as React.CSSProperties}>
                STATUS: RECRUITING
              </span>
            </div>

            <div className="cta rise d3">
              <a className="btn p" href="#join">Sign on to the crew</a>
              <a className="btn g" href="#evidence">Open the evidence</a>
            </div>
          </div>

          <div className="collage" aria-hidden="true">
            <div className="bigfive" aria-hidden="true">5</div>
            <div className="shot s1"><span className="img i1" /><em>Year one · 2023</em></div>
            <div className="shot s2"><span className="img i2" /><em>Four years in the making</em></div>
            <div className="shot s3"><span className="img i3" /><em>The next file · 2027</em></div>
            <div className="sticky">MorganHacks<br />2027</div>
          </div>
        </div>
      </section>

      <section className="bsec" id="evidence">
        <div className="wrap bhead reveal">
          <div className="eb">Exhibit A · five editions</div>
          <h2 className="disp title">Five years of evidence.</h2>
          <p className="sub">Every edition left a trail. Open a file to visit the old site and see what came before.</p>
        </div>
        <EvidenceBoard editions={siteConfig.editions} current={current} contactEmail={contactEmail} />
        <div className="tear" aria-hidden="true" />
      </section>

      <section className="anni">
        <div className="wrap">
          <div className="sheet reveal">
            <span className="clip" aria-hidden="true" />
            <span className="five" aria-hidden="true">5</span>
            <div className="eb">Case reopened</div>
            <h2 className="disp title">Five years. One more job.</h2>
            <p className="sub">We started small and kept raising the stakes. Year five is the next chapter.</p>
            <div className="stats" aria-label="MorganHacks at a glance">
              <div className="row"><span className="cnt c1" aria-label="5" /><span>Years running</span></div>
              <div className="row"><span className="cnt c2" aria-label="6" /><span>Tracks to crack</span></div>
              <div className="row"><span className="cw">2 to 4</span><span>Hackers per crew</span></div>
              <div className="row"><span className="cw">$0</span><span>Cost to attend</span></div>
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
            <p className="sub">A weekend to make something with your crew. The full schedule will be filed here when it is ready.</p>
          </div>
          <div className="cards">
            <article className="card reveal">
              <span className="tape" aria-hidden="true" />
              <h3>The plan</h3>
              <p>Kickoff, build time, beginner-friendly workshops and demos in one weekend. Exact timings to come.</p>
            </article>
            <article className="card reveal">
              <span className="tape" aria-hidden="true" />
              <h3>The loot</h3>
              <p>Build something worth showing off. Prize and judging details will be posted with the full briefing.</p>
            </article>
            <article className="card reveal">
              <span className="tape" aria-hidden="true" />
              <h3>The crew</h3>
              <p>Teams of 2 to 4. Bring your people or find a crew when you get here. First-timers are welcome.</p>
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
            <div className="eb">Investors wanted</div>
            <h2 className="disp">Want to back the job?</h2>
          </div>
          <a className="btn p" href="/sponsors">See sponsor tiers</a>
        </div>
      </section>

      <section className="join" id="join">
        <div className="wrap">
          <div className="eb">Your move</div>
          <h2 className="disp title">Join the crew.</h2>
          <div className="slip reveal">
            <div className="l">
              <div className="eb">Hacker applications</div>
              <h3>MorganHacks 2027</h3>
              <p>Applications are not open yet. Email us if you want to hear when the briefing is ready.</p>
            </div>
            <div className="r">
              <a className="btn p ping" href={`mailto:${contactEmail}?subject=MorganHacks%202027%20updates`}>Sign on</a>
              <span className="eb">No. 2027-05</span>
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
