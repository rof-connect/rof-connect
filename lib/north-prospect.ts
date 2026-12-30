import type { CleTest, Resultat } from "@/lib/tests-physiques";

/** Tests ROF qui ont un équivalent exact sur North Prospect. Le 5-10-5, le 60 pieds et le changement n'en ont pas. */
export const EQUIVALENTS_NP: Partial<Record<CleTest, "ev" | "arm" | "pop" | "velo">> = {
  exit_velo: "ev",
  pull_down: "arm",
  pop_time: "pop",
  rapide: "velo",
};

export type ResultatNP = { cle: "ev" | "arm" | "pop" | "velo"; test: CleTest; valeur: number; date: string };

/** Le meilleur résultat de la joueuse pour chaque test accepté par North Prospect. */
export function resultatsPourNP(resultats: Resultat[]): ResultatNP[] {
  const meilleurs = new Map<CleTest, Resultat>();
  for (const r of resultats) {
    if (!EQUIVALENTS_NP[r.test]) continue;
    const m = meilleurs.get(r.test);
    if (!m || (r.test === "pop_time" ? r.valeur < m.valeur : r.valeur > m.valeur)) meilleurs.set(r.test, r);
  }
  return (Object.keys(EQUIVALENTS_NP) as CleTest[]).flatMap((test) => {
    const r = meilleurs.get(test);
    return r ? [{ cle: EQUIVALENTS_NP[test]!, test, valeur: r.valeur, date: r.date_test }] : [];
  });
}

/**
 * Lien vers la page de réception de North Prospect. Seulement des chiffres et des dates : jamais de nom,
 * de courriel ni de date de naissance. Tout est après le « # », que le navigateur n'envoie à aucun serveur.
 */
export function lienNorthProspect(choisis: ResultatNP[], locale: string): string {
  const m = choisis.map((r) => `${r.cle}_${r.valeur}_${r.date}`).join("~");
  return `https://northprospect.ca/#rof=1~${locale === "en" ? "en" : "fr"}~${m}`;
}
