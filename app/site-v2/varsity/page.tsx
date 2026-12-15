import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Cadre } from "@/components/site-v2/Cadre";
import { CONTENU, LOGOS_VARSITY } from "@/lib/site-v2/donnees";
import { metaPage } from "@/lib/site-v2/seo";

export const metadata: Metadata = metaPage({
  titre: "Royal On Field Varsity/JV — Automne 2027",
  description: "Le niveau vitrine du softball Royal On Field : tournois aux États-Unis, préparation physique et exposition aux recruteurs universitaires.",
  chemin: "/varsity",
  sport: "softball",
});

export default function VarsityPage() {
  const v = CONTENU.softball.aVenir;
  if (!v) notFound();

  return (
    <Cadre sport="softball">
      <section className="roster-hero">
        <div className="wrap">
          <Link className="retour" href="/softball#equipes">
            ← Toutes les équipes softball
          </Link>
          <div className="kicker">Royal On Field Softball · {v.sous}</div>
          <h1>{v.titre}</h1>
          <span className="team-tags team-tags-hero">
            <span className="team-tag">{v.etiquette}</span>
            <span className="team-tag team-niveau">{v.places}</span>
          </span>
          <p className="lead">{v.intro}</p>
        </div>
      </section>

      <section className="block" style={{ paddingTop: 48 }}>
        <div className="wrap">
          <div className="head">
            <h2>
              Tu <em>veux…</em>
            </h2>
            <Link className="more" href="/inscription">Créer mon profil →</Link>
          </div>
          <ul className="envies">
            {v.envies.map((e) => (
              <li key={e}>{e}</li>
            ))}
          </ul>

          <div className="programme-annee">
            <h3>{v.periode}</h3>
            <ol>
              {v.programme.map((e, i) => (
                <li key={e}>
                  <span className="n">{String(i + 1).padStart(2, "0")}</span>
                  <span>{e}</span>
                </li>
              ))}
            </ol>
          </div>

          <div className="logos-varsity">
            <h3>Showcases et tournois visés</h3>
            <ul className="partners">
              {LOGOS_VARSITY.map((l) => (
                <li className={`logo${l.sombre ? " logo-sombre" : ""}`} key={l.nom}>
                  <Image src={l.src} alt={l.nom} fill loading="lazy" sizes="(max-width: 600px) 50vw, 200px" />
                </li>
              ))}
            </ul>
          </div>

          <div className="avenir-conclusion">
            <p className="c1">{v.conclusion}</p>
            <p className="c2">{v.signature}</p>
          </div>

          <ul className="avenir-points">
            {v.details.map((d) => (
              <li key={d}>{d}</li>
            ))}
          </ul>

          <div className="org-contact">
            <div>
              <h3>{v.places}</h3>
              <p>Écris-nous pour réserver ta place et être informé des prochaines étapes. Plus de détails à venir.</p>
            </div>
            <a className="btn solid" href="mailto:royal@lentrepotdubaseball.com">royal@lentrepotdubaseball.com</a>
          </div>
        </div>
      </section>
    </Cadre>
  );
}
