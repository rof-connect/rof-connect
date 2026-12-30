// Section « Mes tests » de la fiche athlète. Composant serveur : aucun état.
import type { ReactNode } from "react";
import { REPERES, TESTS, type DefTest, type Resultat } from "@/lib/tests-physiques";

// La couleur rouge n'est volontairement pas utilisée devant les joueuses.

/**
 * Échelle commune à toutes les séances d'un test : plus la barre est longue, meilleur est le résultat
 * (pour un temps, l'échelle est inversée). Elle couvre les résultats et les repères, pour que
 * les débutantes voient aussi leur progression.
 */
function echelle(valeurs: number[], rep: [number, number] | undefined, plusBas?: boolean) {
  const sens = plusBas ? -1 : 1;
  const points = [...valeurs, ...(rep ?? [])].map((v) => v * sens);
  const min = Math.min(...points), max = Math.max(...points);
  const etendue = Math.max(max - min, rep ? Math.abs(rep[1] - rep[0]) * 2 : Math.abs(max) * 0.1);
  const bas = min - etendue * 0.35, haut = max + etendue * 0.1;
  return (v: number) => ((v * sens - bas) / (haut - bas)) * 100;
}

export function ResultatsTests({ resultats, locale, children }: { resultats: Resultat[]; locale: string; children?: ReactNode }) {
  if (!resultats.length) return null;
  const en = locale === "en";
  const loc = en ? "en-CA" : "fr-CA";
  const date = (d: string, options: Intl.DateTimeFormatOptions) => new Date(d + "T12:00:00").toLocaleDateString(loc, options);
  const tri = [...resultats].sort((a, b) => a.date_test.localeCompare(b.date_test));
  const dernier = tri[tri.length - 1];
  const passes = TESTS.map((def) => ({ def, serie: tri.filter((r) => r.test === def.cle) })).filter((t) => t.serie.length);

  return (
    <section aria-labelledby="titre-tests" className="rounded-xl border border-rof-ligne bg-rof-blanc p-4">
      <h2 id="titre-tests" className="font-condensed text-xs font-bold uppercase tracking-[0.2em] text-rof-or">
        {en ? "My tests" : "Mes tests"}
      </h2>
      <p className="mt-1 text-sm text-rof-gris">
        {en ? "Latest session" : "Dernière séance"} : {date(dernier.date_test, { day: "numeric", month: "short", year: "numeric" })} ·{" "}
        {en ? "Benchmarks" : "Repères"} {dernier.categorie}.{" "}
        {en ? "The longer the bar, the better the result." : "Plus la barre est longue, meilleur est le résultat."}
      </p>
      <div className="mt-4 flex flex-col divide-y divide-rof-ligne">
        {passes.map(({ def, serie }) => (
          <Test key={def.cle} def={def} serie={serie} categorie={dernier.categorie} en={en} date={date} />
        ))}
      </div>
      <p className="mt-3 text-[11px] text-rof-gris">
        {en
          ? "Standard and Elite are indicative benchmarks from published sources and ROF estimates. They help you track your progress."
          : "Standard et Élite sont des repères indicatifs, tirés de sources publiées et d'estimations ROF. Ils servent à suivre ta progression."}
      </p>
      {children}
    </section>
  );
}

function Test({
  def,
  serie,
  categorie,
  en,
  date,
}: {
  def: DefTest;
  serie: Resultat[];
  categorie: Resultat["categorie"];
  en: boolean;
  date: (d: string, options: Intl.DateTimeFormatOptions) => string;
}) {
  const actuel = serie[serie.length - 1];
  const premier = serie[0];
  const rep = REPERES[actuel.categorie][def.cle];
  const pct = echelle(serie.map((r) => r.valeur), rep, def.plusBas);
  const nom = en ? def.nomEn : def.nom;
  const mois = (d: string) => date(d, { month: "short", year: "numeric" });
  // Deux séances le même mois (ex. 4 et 19 déc.) : on ajoute le jour pour les distinguer.
  const quand = (d: string) =>
    serie.filter((r) => r.date_test.slice(0, 7) === d.slice(0, 7)).length > 1 ? date(d, { day: "numeric", month: "short", year: "numeric" }) : mois(d);
  const elite = en ? "Elite" : "Élite";

  return (
    <div className="py-4 first:pt-0 last:pb-0">
      <h3 className="font-condensed text-xl font-bold uppercase text-rof-texte">{nom}</h3>
      {serie.length > 1 && <Progres def={def} avant={premier} apres={actuel} depuis={mois(premier.date_test)} en={en} />}
      {rep && (
        // Les deux repères, nommés au-dessus de leur trait : Standard se termine au trait, Élite y commence.
        <div className="mt-2 grid h-8 grid-cols-[4.75rem_1fr_4.75rem] gap-2">
          <div className="relative col-start-2">
            {[
              { nom: "Standard", v: rep[0], place: "-translate-x-full border-r-2 pr-1.5 text-right" },
              { nom: elite, v: rep[1], place: "border-l-2 pl-1.5" },
            ].map((x, i) => (
              <p
                key={x.nom}
                className={`absolute inset-y-0 whitespace-nowrap border-rof-or text-[11px] leading-4 text-rof-or ${x.place}`}
                style={{ left: `calc(${pct(x.v)}% ${i ? "- 1px" : "+ 1px"})` }}
              >
                <span className="block font-semibold uppercase">{x.nom}</span>
                <span className="block tabular-nums">
                  {x.v.toFixed(def.unite === "s" ? 2 : 0)} {def.unite}
                </span>
              </p>
            ))}
          </div>
        </div>
      )}
      <div className="relative">
      {rep && (
        // Les traits traversent toutes les séances, comme des lignes d'arrivée.
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-10 grid grid-cols-[4.75rem_1fr_4.75rem] gap-2">
          <div className="relative col-start-2">
            {rep.map((v) => (
              <span key={v} className="absolute inset-y-0 -ml-px w-0.5 bg-rof-or" style={{ left: `${pct(v)}%` }} />
            ))}
          </div>
        </div>
      )}
      <ul className={`flex flex-col gap-1.5 ${rep ? "" : "mt-2"}`}>
        {serie.map((r) => {
          const recent = r === actuel;
          return (
            <li key={r.date_test} className="grid grid-cols-[4.75rem_1fr_4.75rem] items-center gap-2">
              <span className={`whitespace-nowrap text-xs ${recent ? "font-semibold text-rof-texte" : "text-rof-gris"}`}>{quand(r.date_test)}</span>
              {/* Sans repère (changement de vitesse), pas de barre : plus long ne voudrait pas dire meilleur. */}
              {rep ? (
                <span aria-hidden="true" className="relative block h-3 rounded-r bg-rof-ligne">
                  <span className={`block h-full rounded-r ${recent ? "bg-rof-poudre" : "bg-rof-poudre/45"}`} style={{ width: `${pct(r.valeur)}%` }} />
                </span>
              ) : (
                <span />
              )}
              <span className={`whitespace-nowrap text-right font-condensed tabular-nums ${recent ? "text-xl font-bold text-rof-texte" : "text-base text-rof-gris"}`}>
                {r.valeur.toFixed(def.dec)} {def.unite}
              </span>
            </li>
          );
        })}
      </ul>
      </div>
      {rep && actuel.categorie !== categorie && (
        <p className="mt-1.5 text-[11px] text-rof-gris">
          {en ? "Benchmarks" : "Repères"} {actuel.categorie}
        </p>
      )}
    </div>
  );
}

/** Une phrase : de combien le résultat a changé depuis la première séance. */
function Progres({ def, avant, apres, depuis, en }: { def: DefTest; avant: Resultat; apres: Resultat; depuis: string; en: boolean }) {
  const ecart = Number((apres.valeur - avant.valeur).toFixed(def.dec));
  const taille = `${Math.abs(ecart).toFixed(def.dec)} ${def.unite}`;
  // Changement de vitesse : aller plus vite n'est pas forcément mieux, on donne seulement l'écart.
  const mieux = def.cle !== "changement" && (def.plusBas ? ecart < 0 : ecart > 0);
  const temps = def.unite === "s";
  let texte: string;
  if (ecart === 0) texte = en ? `Same as ${depuis}` : `Pareil qu'en ${depuis}`;
  else if (mieux)
    texte = en
      ? `▲ ${taille} ${temps ? "faster" : "harder"} than ${depuis}`
      : `▲ ${taille} ${temps ? "plus vite" : "de plus"} qu'en ${depuis}`;
  else
    texte = en
      ? `${taille} ${ecart > 0 ? "more" : "less"} than ${depuis}`
      : `${taille} ${ecart > 0 ? "de plus" : "de moins"} qu'en ${depuis}`;
  return <p className={`text-sm font-semibold ${mieux ? "text-rof-gazon" : "text-rof-gris"}`}>{texte}</p>;
}
