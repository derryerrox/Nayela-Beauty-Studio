"use client";
import Image from "next/image";
import { useState, useRef } from "react";
const root = process.env.NEXT_PUBLIC_BASE_PATH || "";
const url = (p: string) => root + "/" + (p ? p + "/" : "");
const names = ["Nails", "Waxing & brows", "Lash extensions", "Makeup & bridal"];
const treatments = [
  [
    "Gel polish|500",
    "Manicure + gel|1,000",
    "Gel-X|2,500",
    "Acrylic sculpting|4,000",
    "Plain pedicure|1,000",
  ],
  [
    "Eyebrow shaping|300",
    "Eyebrow tinting|600",
    "Underarm wax|500",
    "Full-leg wax|1,600",
  ],
  [
    "Classic set|1,000",
    "Hybrid set|1,300",
    "Wispy hybrid|1,500",
    "Volume set|1,800",
    "Mega volume|2,000",
  ],
  [
    "Soft glam|Enquire",
    "Bridal trial|3,000",
    "Bride-only package|10,000",
    "Bridesmaids (each)|3,500",
  ],
];
const photos = [6659424, 2698021, 6954108, 20333494, 6954112, 6954109];
const alt = [
  "Precision brush applying a red lip",
  "Glossy red manicure with gold rings",
  "Blending makeup along the cheekbone",
  "Bronze eye makeup and natural curls",
  "Choosing shades from a makeup palette",
  "Applying makeup at a vanity",
];
const links = ["services", "gallery", "studio", "menu", "faq", "contact"];
const questions = [
  [
    "How do I arrange a visit?",
    "Call or email the studio with a treatment and preferred date. Please wait for the team to confirm availability.",
  ],
  [
    "Where is Nayela?",
    "We’re in Tudor, Mombasa. Call for directions before you travel.",
  ],
  [
    "When can I request a lash infill?",
    "The menu lists infills within two to three weeks. Ask the team which set to select.",
  ],
  [
    "Can I try my bridal look first?",
    "Yes. The optional bridal trial is KSh 3,000. Contact us to discuss your wedding date.",
  ],
];
function Preview() {
  const [ref, set] = useState("");
  return (
    <section>
      <small>Fictional preview only</small>
      <h1>Plan a visit</h1>
      <p>Demo guest · No information is sent or saved. No slot is reserved.</p>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          set("TEST-" + crypto.randomUUID().slice(0, 8).toUpperCase());
        }}
        onChange={() => set("")}
      >
        <label>
          Treatment
          <select>
            {names.map((n) => (
              <option key={n}>{n}</option>
            ))}
          </select>
        </label>
        <label>
          Sample preference
          <select>
            <option>Example Saturday morning</option>
            <option>Example weekday afternoon</option>
          </select>
        </label>
        <button disabled={!!ref}>Preview test request</button>
        <p role="status">
          {ref &&
            ref +
              " · Simulated pending review. For a real visit, contact the studio."}
        </p>
      </form>
    </section>
  );
}
export default function Studio({ page }: { page: string }) {
  const [open, toggle] = useState(false),
    [index, select] = useState(0);
  const rail = useRef<HTMLDivElement>(null),
    menu = useRef<HTMLButtonElement>(null);
  const show = (s: string) => !page || page === s;
  const Sub = page ? "h2" : "h3";
  const Title = page ? "h1" : "h2";
  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <header
        onKeyDown={(e) => {
          if (e.key === "Escape") {
            toggle(false);
            menu.current?.focus();
          }
        }}
      >
        <a href={url("")}>
          <Image
            priority
            width={84}
            height={78}
            src={root + "/logo.png"}
            alt="Nayela Beauty Studio home"
          />
        </a>
        <button
          ref={menu}
          className="burger"
          aria-expanded={open}
          aria-controls="links"
          onClick={() => toggle(!open)}
        >
          {open ? "Close" : "Explore"}
        </button>
        <nav id="links" className={open ? "open" : ""}>
          {links.map((l) => (
            <a
              key={l}
              href={url(l)}
              aria-current={page === l ? "page" : undefined}
            >
              {l === "faq" ? "FAQ" : l}
            </a>
          ))}
        </nav>
        <a
          className="btn"
          href={url(
            process.env.NEXT_PUBLIC_BROCHURE === "1"
              ? "contact"
              : "appointment",
          )}
        >
          Plan a visit ↗
        </a>
      </header>
      <main
        style={
          {
            "--model": "url(" + root + "/20333494.jpg)",
            "--hand": "url(" + root + "/2698021.jpg)",
          } as React.CSSProperties
        }
        id="main"
        className={page ? "inner" : ""}
        onClick={() => toggle(false)}
      >
        {!page && (
          <div className="hero">
            <div className="portrait" />
            <div className="intro">
              <small>Nayela Beauty Studio　 /　 Tudor, Mombasa</small>
              <h1>
                Beauty in
                <br />
                <i>every detail.</i>
              </h1>
              <p>
                Nails, brows, lashes and makeup for everyday looks and wedding
                days.
              </p>
              <a className="btn" href="#services">
                Explore treatments ↓
              </a>{" "}
              <a className="line" href={url("menu")}>
                View prices
              </a>
            </div>
            <span className="credit">Editorial stock photography</span>
          </div>
        )}
        {show("services") && (
          <section id="services" className="split">
            <div className="pin">
              <small>01　 /　 Services</small>
              <Title>
                The <i>edit</i>
              </Title>
              <div className="hand" />
            </div>
            <div>
              {names.map((n, i) => (
                <a
                  key={n}
                  className="card"
                  href={url("menu") + "#category-" + i}
                >
                  <small>0{i + 1}　 /　 View prices ↗</small>
                  <Sub className="sub">{n}</Sub>
                  {
                    [
                      "Polish, sculpted sets and pedicures.",
                      "Shaping, tinting and face or body waxing.",
                      "From classic definition to mega volume.",
                      "Natural glam, bridal trials and wedding parties.",
                    ][i]
                  }
                </a>
              ))}
            </div>
          </section>
        )}
        {show("gallery") && (
          <section className="gallery">
            <small>02　 /　 Gallery</small>
            <Title>Inspiration</Title>
            <p>
              Stock photography for inspiration. These are editorial examples.
            </p>
            <figure style={{ margin: "24px 0 40px" }}>
              <video
                width="960"
                height="540"
                style={{ width: "100%", height: "auto", borderRadius: 14 }}
                controls
                playsInline
                muted
                preload="none"
                poster={root + "/lipstick.jpg"}
                src={root + "/lipstick.mp4"}
                aria-label="Makeup application, silent editorial film"
              >
                Your browser cannot play this film.
              </video>
              <figcaption>
                A woman applies lipstick in the mirror. Silent stock film from
                Pexels.
              </figcaption>
            </figure>
            <div className="controls">
              {[-1, 1].map((n) => (
                <button
                  key={n}
                  aria-label={n < 0 ? "Previous image" : "Next image"}
                  onClick={() =>
                    rail.current?.scrollBy({
                      left:
                        n *
                        ((rail.current?.firstElementChild?.clientWidth || 0) +
                          16),
                    })
                  }
                >
                  {n < 0 ? "←" : "→"}
                </button>
              ))}
            </div>
            <div
              className="rail"
              ref={rail}
              tabIndex={0}
              role="region"
              aria-label="Inspiration photos"
            >
              {photos.map((p, i) => (
                <Image
                  key={p}
                  width={600}
                  height={800}
                  src={root + "/" + p + ".jpg"}
                  alt={alt[i]}
                />
              ))}
            </div>
          </section>
        )}
        {show("studio") && (
          <section className="about">
            <small>03　 /　 About Nayela</small>
            <Title>
              In the heart of <i>Tudor.</i>
            </Title>
            <p>
              Nayela Beauty Studio brings nail care, waxing, brow shaping,
              lashes and makeup together in Mombasa. Bring a shade you love or a
              photo of the look you have in mind.
            </p>
            <a className="line" href={url("contact")}>
              Contact the studio ↗
            </a>
          </section>
        )}
        {show("menu") && (
          <section className="light">
            <small>04　 /　 Treatment menu</small>
            <Title>
              Find your <i>look.</i>
            </Title>
            <label>
              What would you like to explore?
              <select value={index} onChange={(e) => select(+e.target.value)}>
                {[
                  "Hands & feet",
                  "Smooth skin & shaped brows",
                  "Fuller lashes",
                  "Occasion & bridal looks",
                ].map((n, i) => (
                  <option key={n} value={i}>
                    {n}
                  </option>
                ))}
              </select>
            </label>
            <a href={"#category-" + index} className="btn">
              See {names[index]} ↓
            </a>
            {names.map((n, i) => (
              <div key={n} id={"category-" + i}>
                <Sub className="sub">{n}</Sub>
                {treatments[i].map((t) => {
                  const [s, p] = t.split("|");
                  return (
                    <div className="row" key={t}>
                      {s}
                      <strong>{p === "Enquire" ? p : "KSh " + p}</strong>
                    </div>
                  );
                })}
              </div>
            ))}
            <p>
              <a className="line" href={root + "/menu.pdf"}>
                Full treatment menu and prices (PDF) ↗
              </a>
            </p>
          </section>
        )}
        {show("faq") && (
          <section>
            <small>05　 /　 FAQ</small>
            <Title>Before your visit</Title>
            {questions.map(([q, a]) => (
              <details key={q}>
                <summary>{q}</summary>
                <p>{a}</p>
              </details>
            ))}
          </section>
        )}
        {process.env.NEXT_PUBLIC_BROCHURE !== "1" && page === "appointment" && (
          <Preview />
        )}
      </main>
      <footer>
        <small>Tudor　 /　 Mombasa</small>
        {page === "contact" ? (
          <h1>Contact Nayela</h1>
        ) : (
          <h2>
            Get in <i>touch.</i>
          </h2>
        )}
        <a className="btn" href="tel:+254114739032">
          +254 114 739 032 ↗
        </a>{" "}
        <a className="line" href="mailto:sales.nayelastudio@gmail.com">
          sales.nayelastudio@gmail.com
        </a>
        <p>
          © Nayela Beauty Studio ·{" "}
          <a href={root + "/credits.txt"}>Stock image credits</a>
        </p>
      </footer>
    </>
  );
}
