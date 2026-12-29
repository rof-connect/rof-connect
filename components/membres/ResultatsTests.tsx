// Section « Mes tests » de la fiche athlète. Composant serveur : aucun état, aucune dépendance.
import { REPERES, TESTS, type DefTest, type Resultat } from "@/lib/tests-physiques";

// La couleur rouge n'est volontairement pas utilisée devant les joueuses.
const POS_STD = 40, POS_ELITE = 75;

/** Position 0-100 : la droite est toujours meilleure, que le test soit un temps ou une vitesse. */
function position(v: number, [std, elite]: [number, number]) {
  return Math.min(98, Math.max(2, POS_STD + ((v - std) / (elite - std)) * (POS_ELITE - POS_STD)));
}

export function ResultatsTests({ resultats, locale }: { resultats: Resultat[]; locale: string }) {
  if (!resultats.length) return null;
  const en = locale === "en";
  const jour = (d: string) =>
    new Date(d + "T12:00:00").toLocaleDateString(en ? "en-CA" : "fr-CA", { day: "numeric", month: "short", year: "numeric" });
  const tri = [...resultats].sort((a, b) => a.date_test.localeCompare(b.date_test));
  const dernier = tri[tri.length - 1];
  const passes = TESTS.map((def) => ({ def, serie: tri.filter((r) => r.test === def.cle) })).filter((t) => t.serie.length);

  return (
    <section aria-labelledby="titre-tests" className="rounded-xl border border-rof-ligne bg-rof-blanc p-4">
      <h2 id="titre-tests" className="font-condensed text-xs font-bold uppercase tracking-[0.2em] text-rof-or">
        {en ? "My tests" : "Mes tests"}
      </h2>
      <p className="mt-1 text-sm text-rof-gris">
        {en ? "Latest session" : "Dernière séance"} : {jour(dernier.date_test)} · {en ? "Benchmarks" : "Repères"} {dernier.categorie}.{" "}
        {en ? "The further right the bar goes, the better the result." : "Plus la barre va vers la droite, meilleur est le résultat."}
      </p>
      <div className="mt-4 grid gap-5">
        {passes.map(({ def, serie }) => {
          const r = serie[serie.length - 1];
          const rep = REPERES[r.categorie][def.cle];
          const nom = en ? def.nomEn : def.nom;
          const txt = `${r.valeur.toFixed(def.dec)} ${def.unite}`;
          const dec = def.unite === "s" ? 2 : 0;
          const elite = en ? "Elite" : "Élite";
          return (
            <div key={def.cle}>
              <div className="flex items-baseline justify-between gap-3">
                <span className="font-semibold text-rof-texte">{nom}</span>
                <span className="font-condensed text-2xl font-bold text-rof-texte">{txt}</span>
              </div>
              {/* Test non refait à la dernière séance : on date la valeur pour qu'elle n'ait pas l'air récente. */}
              {r.date_test !== dernier.date_test && (
                <p className="text-xs text-rof-gris">
                  {jour(r.date_test)}
                  {r.categorie !== dernier.categorie && ` · ${en ? "Benchmarks" : "Repères"} ${r.categorie}`}
                </p>
              )}
              {rep && (
                <>
                  <div role="img" aria-label={`${nom} : ${txt}. Standard ${rep[0]}, ${elite} ${rep[1]}.`} className="relative mt-1.5 mb-1 h-2.5 rounded-full bg-rof-ligne">
                    <div className="h-full rounded-full bg-rof-poudre" style={{ width: `${position(r.valeur, rep)}%` }} />
                    {[POS_STD, POS_ELITE].map((p) => (
                      <div key={p} className="absolute -top-[3px] h-4 w-0.5 bg-rof-or" style={{ left: `${p}%` }} />
                    ))}
                  </div>
                  <div aria-hidden="true" className="relative h-4 text-[11px] text-rof-gris">
                    <span className="absolute -translate-x-1/2 whitespace-nowrap" style={{ left: `${POS_STD}%` }}>Standard {rep[0].toFixed(dec)}</span>
                    <span className="absolute -translate-x-1/2 whitespace-nowrap" style={{ left: `${POS_ELITE}%` }}>{elite} {rep[1].toFixed(dec)}</span>
                  </div>
                </>
              )}
              {serie.length > 1 && <Progression serie={serie} def={def} jour={jour} nom={nom} />}
            </div>
          );
        })}
      </div>
      <p className="mt-4 text-[11px] text-rof-gris">
        {en
          ? "Indicative benchmarks from published sources and ROF estimates. They help you track your progress."
          : "Repères indicatifs, tirés de sources publiées et d'estimations ROF. Ils servent à suivre ta progression."}
      </p>
    </section>
  );
}

function Progression({ serie, def, jour, nom }: { serie: Resultat[]; def: DefTest; jour: (d: string) => string; nom: string }) {
  const v = serie.map((r) => r.valeur);
  const min = Math.min(...v), e = Math.max(...v) - min || 1;
  const x = (i: number) => 14 + (i * 272) / (v.length - 1);
  // Comme la barre : vers le haut, c'est toujours mieux.
  const y = (n: number) => {
    const p = (n - min) / e;
    return 10 + (def.plusBas ? p : 1 - p) * 34;
  };
  return (
    <svg viewBox="0 0 300 66" width="100%" role="img" className="mt-2.5 block max-w-sm"
      aria-label={`${nom} : ${serie.map((r) => `${jour(r.date_test)}, ${r.valeur.toFixed(def.dec)} ${def.unite}`).join(" ; ")}`}>
      <polyline fill="none" stroke="var(--rof-poudre)" strokeWidth="2" points={v.map((n, i) => `${x(i)},${y(n)}`).join(" ")} />
      {v.map((n, i) => (
        <circle key={i} cx={x(i)} cy={y(n)} r="4" fill={i === v.length - 1 ? "var(--rof-or)" : "var(--rof-poudre)"} />
      ))}
      <text x="4" y="62" fontSize="10" fill="var(--rof-gris)">{jour(serie[0].date_test)}</text>
      <text x="296" y="62" fontSize="10" fill="var(--rof-gris)" textAnchor="end">{jour(serie[serie.length - 1].date_test)}</text>
    </svg>
  );
}
