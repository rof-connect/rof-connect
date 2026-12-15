import { accueilHref } from "@/lib/site-v2/adresses";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Cadre } from "@/components/site-v2/Cadre";
import { CalendrierGameChanger } from "@/components/site-v2/CalendrierGameChanger";
import { CONTENU, engagementDe } from "@/lib/site-v2/donnees";
import { chargerRoster } from "@/lib/site-v2/roster";
import { chargerEntraineurs } from "@/lib/site-v2/personnel";
import { DonneesStructurees } from "@/components/site-v2/DonneesStructurees";
import { equipeJsonLd, metaPage } from "@/lib/site-v2/seo";
import { evenementsPourEquipe, quand } from "@/lib/site-v2/voyages";
import { LIBELLES_STATUT, recrutementPour } from "@/lib/site-v2/recrutement";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const r = await chargerRoster((await params).id);
  if (!r) return { title: "Équipe — Royal On Field" };
  const mot = CONTENU[r.sport].mot;
  return metaPage({
    titre: `Royal On Field ${r.nom} — ${mot}, saison ${r.saison}`,
    description: `${r.nom}, équipe de ${mot.toLowerCase()} de Royal On Field à Repentigny, saison ${r.saison}${r.categorie ? ` · ${r.categorie}` : ""}. Entraîneurs, calendrier des matchs et demande d'évaluation.`,
    chemin: `/equipes/${r.id}`,
    sport: r.sport,
  });
}

export default async function EquipePage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ apercu?: string }> }) {
  const { id } = await params;
  const { apercu } = await searchParams;
  const r = await chargerRoster(id, apercu === "1");
  if (!r) notFound();

  const c = CONTENU[r.sport];
  const f = r.sport === "softball";
  const entraineurs = (await chargerEntraineurs(r.sport)).filter((e) => e.equipes.includes(r.nom)).map((e) => e.nom);
  const mot = f ? "joueuse" : "joueur";
  const voyages = f ? evenementsPourEquipe(r.nom) : [];
  const recrutement = recrutementPour(r.nom);

  return (
    <Cadre sport={r.sport} provisoire={r.provisoire}>
      <DonneesStructurees data={equipeJsonLd({ nom: r.nom, sport: r.sport, chemin: `/equipes/${r.id}`, saison: r.saison })} />
      <section className="roster-hero">
        <div className="wrap">
          <Link className="retour" href={`${accueilHref(r.sport)}#equipes`}>
            ← Toutes les équipes {c.mot.toLowerCase()}
          </Link>
          <div className="kicker">Royal On Field {c.mot} · Saison {r.saison}</div>
          <h1>{r.nom}</h1>
          {r.categorie && (
            <span className="team-tags team-tags-hero">
              <span className="team-tag">{r.categorie}</span>
            </span>
          )}
          {r.description && <p className="lead">{r.description}</p>}
          {recrutement && (
            <p className={`recrut-statut recrut-${recrutement.statut}`}>
              <b>{LIBELLES_STATUT[recrutement.statut]}</b>
              {recrutement.recherche && <span> · Recherche : {recrutement.recherche}</span>}
            </p>
          )}
          <dl className="roster-meta">
            <div>
              <dt>{f ? "Joueuses" : "Joueurs"}</dt>
              <dd>{r.total || "À venir"}</dd>
            </div>
            <div>
              <dt>Saison</dt>
              <dd>{r.saison}</dd>
            </div>
            <div>
              <dt>Sport</dt>
              <dd>{c.mot}</dd>
            </div>
            {entraineurs.length > 0 && (
              <div>
                <dt>{entraineurs.length > 1 ? "Entraîneurs" : "Entraîneur"}</dt>
                <dd>{entraineurs.join(" · ")}</dd>
              </div>
            )}
          </dl>
          <div className="roster-cta">
            <Link className="btn solid" href={`/joindre?sport=${r.sport}#evaluation`}>
              Demander une évaluation
            </Link>
            <Link className="btn ghost" href={`/joindre?sport=${r.sport}#categorie`}>
              Vérifier ma catégorie
            </Link>
          </div>
        </div>
      </section>

      {voyages.length > 0 && (
        <section className="block jr-mist" id="saison-2027" aria-labelledby="saison-titre">
          <div className="wrap">
            <div className="head">
              <h2 id="saison-titre">
                Voyages et tournois
                <br />
                <em>2027</em>
              </h2>
              <Link className="more" href="/calendrier?sport=softball">Voir la carte →</Link>
            </div>
            <ul className="equipe-voyages">
              {voyages.map(({ destination, evenement }) => (
                <li key={`${destination.id}-${evenement.nom}`}>
                  <span className="q">{quand(evenement, "fr")}</span>
                  <strong>{evenement.nom}</strong>
                  <span className="l">{destination.nom.fr}</span>
                </li>
              ))}
            </ul>
            <p className="roster-note">Prévisionnel : les mois et les équipes peuvent changer. Les horaires de matchs sont publiés sur GameChanger.</p>
          </div>
        </section>
      )}

      {r.afficher && (
      <section className="block" style={{ paddingTop: 56 }}>
        <div className="wrap">
          <div className="head">
            <h2>
              Alignement
              <br />
              <em>{r.saison}</em>
            </h2>
            <Link className="more" href={`/joindre?sport=${r.sport}#evaluation`}>Demander une évaluation →</Link>
          </div>

          {!r.afficher ? (
            <div className="empty-clair">
              <h3>L&apos;alignement n&apos;est pas publié.</h3>
              <p>La liste des {mot}s de cette équipe n&apos;est pas affichée publiquement.</p>
            </div>
          ) : r.joueuses.length > 0 ? (
            <div className="roster" role="table" aria-label={`Alignement ${r.nom}`}>
              <div className="roster-row roster-th" role="row">
                <span role="columnheader" className="c-no">N°</span>
                <span role="columnheader" className="c-photo">
                  <span className="sr">Photo</span>
                </span>
                <span role="columnheader">Nom</span>
                <span role="columnheader">Pos.</span>
                <span role="columnheader" className="c-lf">L / F</span>
                <span role="columnheader" className="c-grad">Grad</span>
                <span role="columnheader" className="c-taille">Taille</span>
                <span role="columnheader" className="c-ecole">École</span>
                <span role="columnheader" className="c-ville">Ville</span>
              </div>
              {r.joueuses.map((j) => {
                const contenu = (
                  <>
                    <span role="cell" className="c-no">{j.numero || "—"}</span>
                    <span role="cell" className="c-photo">
                      {j.photo ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={j.photo} alt={`Photo de ${j.nom}`} loading="lazy" />
                      ) : (
                        <span className="initiales" aria-hidden>
                          {j.nom
                            .split(/\s+/)
                            .map((m) => m[0])
                            .slice(0, 2)
                            .join("")}
                        </span>
                      )}
                    </span>
                    <span role="cell" className="c-nom">{j.nom}{engagementDe(j.nom) && <em className="badge-commit">Committed {engagementDe(j.nom)?.c}</em>}</span>
                    <span role="cell" className="c-pos">{j.positions.join(" · ") || "—"}</span>
                    <span role="cell" className="c-lf">{[j.lance && j.lance.slice(0, 1).toUpperCase(), j.frappe && j.frappe.slice(0, 1).toUpperCase()].filter(Boolean).join(" / ") || "—"}</span>
                    <span role="cell" className="c-grad">{j.grad || "—"}</span>
                    <span role="cell" className="c-taille">{j.taille || "—"}</span>
                    <span role="cell" className="c-ecole">{j.ecole || "—"}</span>
                    <span role="cell" className="c-ville">{j.ville || "—"}</span>
                  </>
                );
                return j.lien ? (
                  <Link key={j.id} href={j.lien} className="roster-row" role="row">
                    {contenu}
                  </Link>
                ) : (
                  <div key={j.id} className="roster-row" role="row">
                    {contenu}
                  </div>
                );
              })}
            </div>
          ) : r.restreint ? (
            <div className="empty-clair">
              <h3>L&apos;alignement n&apos;est pas publié.</h3>
              <p>Pour protéger la vie privée des jeunes, les alignements ne sont publiés qu&apos;à partir de la catégorie 14U.</p>
            </div>
          ) : (
            <div className="empty-clair">
              <h3>L&apos;alignement sera publié bientôt.</h3>
              <p>
                {f
                  ? "Les joueuses de l'équipe apparaîtront ici dès qu'elles auront été acceptées par la Direction."
                  : "Les joueurs de l'équipe apparaîtront ici dès qu'ils auront été acceptés par la Direction."}
              </p>
            </div>
          )}

          {r.afficher && r.joueuses.length > 0 && (
            <p className="roster-note">
              L / F : lance (Gauche / Droite) · frappe (Gauche / Droite / Ambidextre).
              {r.joueuses.some((j) => j.lien) && ` Clique sur ${f ? "une joueuse" : "un joueur"} pour voir sa fiche.`}
            </p>
          )}
        </div>
      </section>
      )}

      {(r.gamechanger || r.gamechangerLien) && (
        <section className="block dark" id="matchs">
          <div className="wrap">
            <div className="head">
              <h2>
                Calendrier
                <br />
                <em>des matchs</em>
              </h2>
              <span className="pill">GameChanger</span>
            </div>
            {r.gamechanger && (
              <div className="gc-boite">
                <CalendrierGameChanger widgetId={r.gamechanger} />
              </div>
            )}
            {r.gamechangerLien && (
              <a className="gc-lien" href={r.gamechangerLien} target="_blank" rel="noopener noreferrer">
                <span>
                  <strong>{r.gamechanger ? "Toute la saison sur GameChanger" : "Calendrier et résultats sur GameChanger"}</strong>
                  <small>Matchs, résultats et statistiques de {r.nom}</small>
                </span>
                <span aria-hidden>→</span>
              </a>
            )}
          </div>
        </section>
      )}
    </Cadre>
  );
}
