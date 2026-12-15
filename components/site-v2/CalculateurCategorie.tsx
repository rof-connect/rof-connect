"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ageSelonCharte, dateReferenceAge, premierSeptembre, type SportAge } from "@/lib/age-charte";

const MOIS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];

/** Parcours Royal softball par âge (voir « Royal Junior, Relève, Prospect et Élite » dans les questions des parents). */
function niveauSoftball(age: number) {
  if (age <= 11) return { nom: "Royal Junior", ages: "10U–11U", d: "Les fondations : technique, plaisir du jeu et habitudes d'athlète." };
  if (age <= 13) return { nom: "Royal Relève", ages: "12U–13U", d: "La compétition provinciale et canadienne, avec le rêve des World Series." };
  if (age <= 15) return { nom: "Royal Prospect", ages: "14U–15U", d: "Le développement élite : un calibre de jeu et une préparation qui visent le niveau supérieur." };
  return { nom: "Royal Élite", ages: "16U–18U", d: "Le niveau vitrine : tournois aux États-Unis et exposition aux recruteurs." };
}

const BORNES: Record<SportAge, { min: number; max: number; charte: string }> = {
  baseball: { min: 8, max: 18, charte: "Little League" },
  softball: { min: 10, max: 18, charte: "USA Softball" },
};

/** Âges couverts par une équipe d'après son nom : « 12U Peley » → 12, « 11/12U » → 11 à 12. Une équipe sans âge (Varsity, Prep School) est ignorée. */
function agesEquipe(nom: string): [number, number] | null {
  const m = nom.match(/(\d{1,2})(?:\s*[/-]\s*(\d{1,2}))?\s*U/i);
  if (!m) return null;
  const a = Number(m[1]);
  return [a, m[2] ? Number(m[2]) : a];
}

/** Équipes de la catégorie, sinon les plus proches (au-dessus et en dessous), pour orienter un athlète dont l'âge n'a pas d'équipe. */
function orienter(age: number, noms: string[]) {
  const liste = noms.map((n) => ({ n, r: agesEquipe(n) })).filter((x): x is { n: string; r: [number, number] } => x.r !== null);
  const exact = liste.filter((x) => age >= x.r[0] && age <= x.r[1]).map((x) => x.n);
  if (exact.length > 0) return { exact, voisines: [] as string[] };
  const dessous = liste.filter((x) => x.r[1] < age);
  const dessus = liste.filter((x) => x.r[0] > age);
  const proche = (xs: typeof liste, sens: 1 | -1) => {
    if (xs.length === 0) return [];
    const cible = sens === 1 ? Math.min(...xs.map((x) => x.r[0])) : Math.max(...xs.map((x) => x.r[1]));
    return xs.filter((x) => (sens === 1 ? x.r[0] : x.r[1]) === cible).map((x) => x.n);
  };
  return { exact: [] as string[], voisines: [...proche(dessous, -1), ...proche(dessus, 1)] };
}

/** Calculateur de catégorie d'âge. Tout se calcule dans le navigateur : la date de naissance n'est jamais envoyée. */
export function CalculateurCategorie({ sportInitial, equipes }: { sportInitial: SportAge; equipes?: Record<SportAge, string[]> }) {
  const [sport, setSport] = useState<SportAge>(sportInitial);
  const [annee, setAnnee] = useState("");
  const [mois, setMois] = useState("");
  const maintenant = new Date();
  const anneeCourante = maintenant.getFullYear();
  const annees = Array.from({ length: 16 }, (_, i) => anneeCourante - 5 - i);
  const ref = dateReferenceAge(maintenant, sport);
  const refTexte = `${ref.getDate()} ${MOIS[ref.getMonth()]} ${ref.getFullYear()}`;
  const b = BORNES[sport];
  const feminin = sport === "softball";

  const pret = annee !== "" && mois !== "";
  const { age } = pret ? ageSelonCharte(Number(annee), Number(mois), sport, maintenant) : { age: 0 };
  const dansLaGrille = pret && age >= b.min && age <= b.max;
  const niveau = dansLaGrille && sport === "softball" ? niveauSoftball(age) : null;
  const orientation = dansLaGrille && equipes ? orienter(age, equipes[sport]) : null;

  // Le formulaire d'évaluation plus bas reprend le sport, le mois et l'année : rien ne passe par le serveur.
  useEffect(() => {
    window.dispatchEvent(new CustomEvent("rof-naissance", { detail: { sport, mois, annee } }));
  }, [sport, mois, annee]);

  return (
    <div className="jr-calc">
      <fieldset className="jr-sport">
        <legend>Sport</legend>
        {(["baseball", "softball"] as const).map((s) => (
          <label key={s} className={sport === s ? "on" : undefined}>
            <input type="radio" name="calc-sport" value={s} checked={sport === s} onChange={() => setSport(s)} />
            {s === "baseball" ? "Baseball" : "Softball"}
          </label>
        ))}
      </fieldset>

      <div className="jr-champs">
        <label>
          Mois de naissance
          <select value={mois} onChange={(e) => setMois(e.target.value)}>
            <option value="">Choisir…</option>
            {MOIS.map((m, i) => (
              <option key={m} value={i + 1}>{m}</option>
            ))}
          </select>
        </label>
        <label>
          Année de naissance
          <select value={annee} onChange={(e) => setAnnee(e.target.value)}>
            <option value="">Choisir…</option>
            {annees.map((a) => (
              <option key={a} value={a}>{a}</option>
            ))}
          </select>
        </label>
      </div>

      <div className="jr-resultat" role="status" aria-live="polite">
        {!pret && <p className="jr-vide">Choisis le mois et l&apos;année de naissance pour voir la catégorie.</p>}
        {pret && dansLaGrille && (
          <>
            <p className="jr-cat-titre">Catégorie d&apos;âge {sport === "baseball" ? "baseball" : "softball"}</p>
            <p className="jr-cat">{age}U</p>
            {niveau && (
              <p className="jr-niveau">
                <b>{niveau.nom}</b> · {niveau.ages}. {niveau.d}
              </p>
            )}
            {orientation && orientation.exact.length > 0 && (
              <p className="jr-niveau">
                <b>Équipe{orientation.exact.length > 1 ? "s" : ""} {age}U :</b> {orientation.exact.join(", ")}.
              </p>
            )}
            {orientation && orientation.exact.length === 0 && orientation.voisines.length > 0 && (
              <p className="jr-niveau">
                <b>Pas d&apos;équipe {age}U cette saison.</b> Les équipes les plus proches sont {orientation.voisines.join(", ")} : c&apos;est à l&apos;évaluation que les entraîneurs
                décident où {feminin ? "elle" : "il"} s&apos;intègre le mieux.
              </p>
            )}
            <div className="jr-actions">
              <a className="btn solid" href="#evaluation">Demander une évaluation</a>
              <Link className="btn ghost-clair" href={`${sport === "baseball" ? "/baseball" : "/softball"}#equipes`}>
                Voir les équipes de {sport}
              </Link>
            </div>
          </>
        )}
        {pret && !dansLaGrille && (
          <>
            <p className="jr-cat-titre">Hors de nos catégories habituelles</p>
            <p className="jr-niveau">
              Selon la charte {b.charte}, {feminin ? "elle" : "il"} a {age <= 0 ? "moins d'un an" : `${age} an${age > 1 ? "s" : ""}`} au {refTexte}. Nos catégories {sport} vont de {b.min}U à {b.max}U. Écris-nous : nous regarderons la meilleure
              option avec toi.
            </p>
            <div className="jr-actions">
              <Link className="btn solid" href={`/organisation?sport=${sport}#contact`}>Parler à un responsable</Link>
            </div>
          </>
        )}
      </div>

      <p className="jr-note">
        L&apos;âge est calculé selon la charte {b.charte} de la saison {premierSeptembre(maintenant).getFullYear() + 1}, au {refTexte}. La catégorie d&apos;âge n&apos;est qu&apos;un point de départ : à l&apos;évaluation, chaque athlète est placé{feminin ? "e" : ""} dans l&apos;équipe qui correspond à son niveau de développement, pas seulement à son âge.
      </p>
    </div>
  );
}
