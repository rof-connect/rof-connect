import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Cadre } from "@/components/site-v2/Cadre";
import { CarteVoyages } from "@/components/site-v2/CarteVoyages";
import { CONTENU, FIELDLEVEL, LOGOS_VARSITY, SPORTS, type Sport } from "@/lib/site-v2/donnees";
import { DIRECTION_SITE, chargerEntraineurs } from "@/lib/site-v2/personnel";
import { metaPage } from "@/lib/site-v2/seo";
import "./coaches.css";

export const dynamic = "force-dynamic";

const base = metaPage({
  titre: "For college coaches — Royal On Field, Québec baseball and softball",
  description:
    "Royal On Field is an elite baseball and softball program in Repentigny, Québec, Canada. College commitments, coaching staff, showcases and how to contact our recruiting staff.",
  chemin: "/coaches",
});

// L'aperçu de partage est en anglais pour que Facebook et Messenger affichent le bon texte.
export const metadata: Metadata = {
  ...base,
  openGraph: {
    type: "website",
    locale: "en_CA",
    siteName: "Royal On Field",
    title: "For college coaches — Royal On Field",
    description: "Elite baseball and softball in Québec, Canada: college commitments, staff and showcases.",
    url: "/coaches",
    images: [{ url: "/photos/cercle-equipe.jpg", alt: "Royal On Field athletes" }],
  },
};

const ROLES: Record<string, string> = {
  "Directeur Excellence": "Director of Excellence",
  "Directeur Administratif": "Administrative Director",
  "Directeur Financier": "Financial Director",
  "Directeur Adjoint Excellence": "Assistant Director of Excellence",
};

const POSITIONS: [RegExp, string][] = [
  [/Receveur(se)?/g, "Catcher"],
  [/Voltigeur(s)?/g, "Outfielder"],
  [/Lanceur(se)?/g, "Pitcher"],
  [/Arrêt-court/g, "Shortstop"],
];
const enAnglais = (t: string) => POSITIONS.reduce((s, [re, en]) => s.replace(re, en), t);

const MOIS: Record<string, string> = { MAI: "May", JUIN: "June", JUIL: "July", AOÛT: "August", AOUT: "August", SEPT: "September" };
const lieuEn = (p: string) => (p === "Lieu à confirmer" ? "Venue to be confirmed" : p.replace("États-Unis", "USA"));

const NOM: Record<Sport, string> = { softball: "Softball", baseball: "Baseball" };

export default async function CoachesPage() {
  const [staffSoftball, staffBaseball] = await Promise.all([chargerEntraineurs("softball"), chargerEntraineurs("baseball")]);
  const staff: Record<Sport, typeof staffSoftball> = { softball: staffSoftball, baseball: staffBaseball };
  const tournois = CONTENU.softball.calendrier;

  return (
    <Cadre sport="softball" langue="en">
      <div lang="en">
        <section className="roster-hero">
          <div className="wrap">
            <div className="kicker">Royal On Field · Repentigny, Québec, Canada</div>
            <h1>For college coaches</h1>
            <p className="lead">
              Royal On Field runs elite baseball and softball programs in Québec, with teams from 8U to Prep School in baseball and from 10U to Varsity in softball. This page gathers what recruiting staff most often ask for.
            </p>
            <div className="roster-cta">
              <a className="btn solid" href="#contact">Contact our staff</a>
              <Link className="btn ghost" href="/softball">Version française</Link>
            </div>
          </div>
        </section>

        <section className="block" id="commitments" aria-labelledby="cm-titre">
          <div className="wrap">
            <div className="head">
              <h2 id="cm-titre">
                College <em>commitments</em>
              </h2>
            </div>
            {SPORTS.map((s) => (
              <div key={s} className="cc-groupe">
                <h3>{NOM[s]}</h3>
                <ul className="cc-liste">
                  {CONTENU[s].engagees.map((e) => (
                    <li key={e.who}>
                      {e.photo && <Image src={e.photo} alt="" width={120} height={150} sizes="120px" />}
                      <div>
                        <strong>{e.who}</strong>
                        <span>{e.s}</span>
                        <small>{enAnglais(e.m)} · class of commitment {e.c}</small>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
            <p className="cc-note">
              Recruiting profiles: <a href={FIELDLEVEL.softball} target="_blank" rel="noopener noreferrer">Royal On Field Softball on FieldLevel</a> ·{" "}
              <a href={FIELDLEVEL.baseball} target="_blank" rel="noopener noreferrer">Royal On Field Baseball on FieldLevel</a>.
            </p>
          </div>
        </section>

        <section className="block cc-mist" id="events" aria-labelledby="ev-titre">
          <div className="wrap">
            <div className="head">
              <h2 id="ev-titre">
                Showcases <em>and events</em>
              </h2>
            </div>
            <p className="cc-texte">Circuits our teams compete in, and the 2027 softball schedule (dates and venues are confirmed as they become final).</p>
            <ul className="cc-logos">
              {LOGOS_VARSITY.map((l) => (
                <li key={l.nom}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={l.src} alt={l.nom} loading="lazy" />
                </li>
              ))}
            </ul>
            <CarteVoyages langue="en" />
            <ul className="cc-calendrier">
              {tournois.map((e) => (
                <li key={e.t}>
                  <span className="d">
                    <b>{MOIS[e.m] ?? e.m}</b> {e.y}
                  </span>
                  <span className="t">{e.t === "Championnat canadien LL" ? "Little League Canadian Championship" : e.t}</span>
                  <span className="l">{lieuEn(e.p)}</span>
                </li>
              ))}
            </ul>
            <p className="cc-texte">The baseball schedule for 2027 will be published here once confirmed.</p>
          </div>
        </section>

        <section className="block" id="staff" aria-labelledby="st-titre">
          <div className="wrap">
            <div className="head">
              <h2 id="st-titre">
                Coaching <em>staff</em>
              </h2>
            </div>
            <ul className="cc-direction">
              {DIRECTION_SITE.map((p) => (
                <li key={p.nom}>
                  <strong>{p.nom}</strong>
                  <span>{ROLES[p.role] ?? p.role}</span>
                </li>
              ))}
            </ul>
            {SPORTS.map((s) => (
              <div key={s} className="cc-groupe">
                <h3>{NOM[s]} coaches</h3>
                <ul className="cc-coachs">
                  {staff[s].map((c) => (
                    <li key={c.nom}>
                      <strong>{c.nom}</strong>
                      {c.equipes.length > 0 && <span>{c.equipes.join(" · ")}</span>}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        <section className="block dark" id="contact" aria-labelledby="ct-titre">
          <div className="wrap cc-contact">
            <div className="head">
              <h2 id="ct-titre">
                Contact <em>our staff</em>
              </h2>
            </div>
            <p className="cc-texte cc-clair">
              Looking for an athlete, a game schedule or a video? Write to the Director of Excellence, Nicholas Di Peco. Our athletes and their families are based in Québec, Canada (Eastern time).
            </p>
            <a className="btn solid" href="mailto:royal@lentrepotdubaseball.com?subject=College%20recruiting%20-%20Royal%20On%20Field">royal@lentrepotdubaseball.com</a>
          </div>
        </section>
      </div>
    </Cadre>
  );
}
