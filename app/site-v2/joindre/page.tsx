import type { Metadata } from "next";
import Link from "next/link";
import { Cadre } from "@/components/site-v2/Cadre";
import { CalculateurCategorie } from "@/components/site-v2/CalculateurCategorie";
import { FormEvaluation } from "@/components/site-v2/FormEvaluation";
import { FormInfolettrePied } from "@/components/site-v2/FormInfolettrePied";
import { CONTENU, FAQ_PARENTS, NIVEAUX, sportDe } from "@/lib/site-v2/donnees";
import { accueilHref } from "@/lib/site-v2/adresses";
import { LIBELLES_STATUT, recrutementPour } from "@/lib/site-v2/recrutement";
import { chargerEquipesPubliques } from "@/lib/site-v2/equipes";
import { metaPage, cheminSport } from "@/lib/site-v2/seo";
import "./joindre.css";

export async function generateMetadata({ searchParams }: { searchParams: Promise<{ sport?: string }> }): Promise<Metadata> {
  const sport = sportDe((await searchParams).sport);
  const baseball = sport === "baseball";
  return metaPage({
    titre: `Joindre le Royal — ${baseball ? "baseball" : "softball"}, saison 2027 | Royal On Field`,
    description: "Joins Royal On Field à Repentigny : trouve la catégorie d'âge de ton enfant au baseball ou au softball, demande une évaluation et découvre le parcours du programme.",
    chemin: cheminSport("/joindre", sport),
    sport,
  });
}

export default async function JoindrePage({ searchParams }: { searchParams: Promise<{ sport?: string }> }) {
  const sport = sportDe((await searchParams).sport);
  const c = CONTENU[sport];
  const autre = sport === "softball" ? "baseball" : "softball";
  const [softball, baseball] = await Promise.all([chargerEquipesPubliques("softball"), chargerEquipesPubliques("baseball")]);
  const dispos = (sport === "softball" ? softball : baseball).equipes
    .map((e) => ({ nom: e.nom, r: recrutementPour(e.nom) }))
    .filter((x): x is { nom: string; r: NonNullable<ReturnType<typeof recrutementPour>> } => x.r !== null);
  const equipes = { softball: softball.equipes.map((e) => e.nom), baseball: baseball.equipes.map((e) => e.nom) };

  return (
    <Cadre sport={sport}>
      <section className="roster-hero">
        <div className="wrap">
          <Link className="retour" href={accueilHref(sport)}>
            ← Accueil {c.mot.toLowerCase()}
          </Link>
          <div className="kicker">Royal On Field {c.mot} · {c.saison}</div>
          <h1>Joins le Royal</h1>
          <p className="lead">
            {c.mot} de {NIVEAUX[sport]}. Trouve la catégorie de ton enfant, demande une évaluation, puis crée son profil ROF Connect.{" "}
            <Link className="jr-autre" href={`/joindre?sport=${autre}`}>
              Voir le {autre} →
            </Link>
          </p>
        </div>
      </section>

      <section className="block jr-etapes-bloc" aria-labelledby="jr-etapes-titre">
        <div className="wrap">
          <h2 id="jr-etapes-titre" className="sr">Comment ça se passe</h2>
          <ol className="jr-etapes">
            <li>
              <a href="#categorie">
                <span className="jr-n">1</span>
                <strong>Vérifier ma catégorie</strong>
                <small>Selon la date de naissance et la charte d&apos;âge du sport.</small>
              </a>
            </li>
            <li>
              <a href="#evaluation">
                <span className="jr-n">2</span>
                <strong>Demander une évaluation</strong>
                <small>Les entraîneurs placent chaque athlète selon son niveau.</small>
              </a>
            </li>
            <li>
              <Link href={`/organisation?sport=${sport}#contact`}>
                <span className="jr-n">3</span>
                <strong>Parler à un responsable</strong>
                <small>Une question avant de t&apos;engager ? Communique avec notre équipe.</small>
              </Link>
            </li>
          </ol>
        </div>
      </section>

      <section className="block jr-mist" id="categorie" aria-labelledby="jr-cat-titre">
        <div className="wrap jr-deux">
          <div>
            <div className="head">
              <h2 id="jr-cat-titre">
                Quelle <em>catégorie ?</em>
              </h2>
            </div>
            <p className="jr-texte">
              Chaque sport a sa propre charte d&apos;âge. Indique le mois et l&apos;année de naissance : le calcul se fait sur ton appareil et rien n&apos;est envoyé.
            </p>
          </div>
          <CalculateurCategorie key={sport} sportInitial={sport} equipes={equipes} />
        </div>
      </section>

      <section className="block dark jr-parcours" aria-labelledby="jr-parcours-titre">
        <div className="wrap">
          <div className="head">
            <h2 id="jr-parcours-titre">
              Le parcours <em>{c.mot.toLowerCase()}</em>
            </h2>
          </div>
          <p className="jr-texte jr-clair">{c.lead}</p>
          <ol className="jr-parcours-liste">
            {c.etapes.map((e) => (
              <li key={e.n}>
                <span className="jr-pn">{e.n}</span>
                <div>
                  <h3>{e.t}</h3>
                  <p>{e.d}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {dispos.length > 0 && (
        <section className="block jr-mist" id="disponibilites" aria-labelledby="jr-dispo-titre">
          <div className="wrap">
            <div className="head">
              <h2 id="jr-dispo-titre">
                Places <em>disponibles</em>
              </h2>
            </div>
            <ul className="jr-dispos">
              {dispos.map(({ nom, r }) => (
                <li key={nom} className={`recrut-${r.statut}`}>
                  <strong>{nom}</strong>
                  <span>{LIBELLES_STATUT[r.statut]}</span>
                  <span>{r.recherche ?? "—"}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <section className="block" id="evaluation" aria-labelledby="jr-eval-titre">
        <div className="wrap jr-deux">
          <div>
            <div className="head">
              <h2 id="jr-eval-titre">
                Demander <em>une évaluation</em>
              </h2>
            </div>
            <p className="jr-texte">
              Les évaluations ont lieu avant le début de chaque saison. Chaque athlète est évalué sur ses habiletés techniques, ses qualités athlétiques et son attitude sur le terrain.
            </p>
            <p className="jr-texte">
              Envoie ta demande : la Direction te répond par courriel avec les prochaines étapes.
            </p>
          </div>
          <FormEvaluation key={sport} sportInitial={sport} />
        </div>
      </section>

      <section className="block jr-mist jr-info-bloc" aria-labelledby="jr-info-titre">
        <div className="wrap jr-deux">
          <div>
            <div className="head">
              <h2 id="jr-info-titre">
                Reste <em>informé</em>
              </h2>
            </div>
            <p className="jr-texte">Tu n&apos;es pas prêt à demander une évaluation ? Inscris-toi à l&apos;infolettre pour recevoir les dates des évaluations dès qu&apos;elles sont connues.</p>
          </div>
          <div className="jr-infolettre">
            <FormInfolettrePied sport={sport} />
          </div>
        </div>
      </section>

      {sport === "softball" && (
      <section className="block faq" aria-labelledby="jr-faq-titre">
        <div className="wrap">
          <div className="head">
            <h2 id="jr-faq-titre">
              Questions <em>des parents</em>
            </h2>
            <Link className="more" href={`/organisation?sport=${sport}#contact`}>Une autre question ? →</Link>
          </div>
          <div className="faq-liste">
            {FAQ_PARENTS.map((f, i) => (
              <details key={f.q} open={i === 0}>
                <summary>{f.q}</summary>
                <div className="faq-rep">
                  {f.r && <p>{f.r}</p>}
                  {f.liste && (
                    <ul>
                      {f.liste.map((l) => (
                        <li key={l.t}>
                          <b>{l.t}</b> : {l.d}
                        </li>
                      ))}
                    </ul>
                  )}
                  {f.boutons && (
                    <div className="faq-boutons">
                      {f.boutons.map((b) => (
                        <Link key={b.label} className={`btn ${b.plein ? "solid" : "ghost"}`} href={b.href}>
                          {b.label}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              </details>
            ))}
          </div>
        </div>
      </section>
      )}
    </Cadre>
  );
}
