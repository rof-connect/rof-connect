import type { CleTest, Resultat } from "@/lib/tests-physiques";

/** Page de North Prospect qui reçoit les informations (POST : rien dans l'adresse) et ouvre le profil prérempli. */
export const RECEPTION_NP = "https://northprospect.ca/api/transfert.php";

/** Tests ROF qui ont un équivalent exact sur North Prospect. Le 5-10-5, le 60 pieds et le changement n'en ont pas. */
const EQUIVALENTS: Partial<Record<CleTest, "ev" | "arm" | "pop" | "velo">> = {
  exit_velo: "ev",
  pull_down: "arm",
  pop_time: "pop",
  rapide: "velo",
};

const POSITIONS: [RegExp, string][] = [
  [/lanceu/i, "P"],
  [/receveu/i, "C"],
  [/1er but/i, "1B"],
  [/2e but/i, "2B"],
  [/3e but/i, "3B"],
  [/arr[êe]t-court/i, "SS"],
  [/champ ext|voltigeu/i, "OF"],
  [/avant-champ/i, "IF"],
  [/utilitaire|polyvalent/i, "UTL"],
];
const COTES: Record<string, string> = { Droite: "R", Gauche: "L", Ambidextre: "S" };

export type InfosNP = {
  langue: string;
  prenom: string;
  nom: string;
  courriel: string;
  courriel_parent: string;
  naissance: string;
  cohorte: string;
  position: string;
  frappe: string;
  lance: string;
  /** Meilleur résultat par test : [métrique, valeur, date]. */
  resultats: [string, number, string][];
};

/** Année de fin du secondaire au Québec (5e secondaire) : l'année scolaire se coupe au 30 septembre. */
function finSecondaire(naissance: string) {
  const [an, mois] = naissance.split("-").map(Number);
  return an + (mois >= 10 ? 18 : 17);
}

export function infosPourNP(j: {
  locale: string;
  nomComplet: string;
  courriel: string;
  courrielParent: string;
  naissance: string;
  moinsDe14: boolean;
  fin?: number;
  position: string;
  frappe: string;
  lance: string;
  tests: Resultat[];
}): InfosNP {
  const [prenom = "", ...reste] = j.nomComplet.trim().split(/\s+/);
  const meilleurs = new Map<CleTest, Resultat>();
  for (const r of j.tests) {
    const m = meilleurs.get(r.test);
    if (EQUIVALENTS[r.test] && (!m || (r.test === "pop_time" ? r.valeur < m.valeur : r.valeur > m.valeur))) meilleurs.set(r.test, r);
  }
  // Avant 14 ans, North Prospect demande deux courriels différents : celui du compte et celui du parent.
  const parent = j.moinsDe14 ? j.courrielParent || j.courriel : "";
  return {
    langue: j.locale === "en" ? "en" : "fr",
    prenom,
    nom: reste.join(" "),
    courriel: parent && parent.toLowerCase() === j.courriel.toLowerCase() ? "" : j.courriel,
    courriel_parent: parent,
    naissance: j.naissance,
    cohorte: String(j.fin || (j.naissance ? finSecondaire(j.naissance) : "")),
    position: POSITIONS.filter(([re]) => re.test(j.position)).map(([, p]) => p).join(" / "),
    frappe: COTES[j.frappe] ?? "",
    lance: COTES[j.lance] ?? "",
    resultats: [...meilleurs.values()].map((r) => [EQUIVALENTS[r.test]!, r.valeur, r.date_test]),
  };
}
