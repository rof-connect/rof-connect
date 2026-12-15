/**
 * Destinations des voyages et tournois 2027 (softball), reprises du calendrier de travail de la Direction (calendrier-tournois-2027.html).
 * Prévisionnel : les mois et les équipes peuvent changer. Modifier ici, la carte se met à jour sans autre étape.
 * Les coordonnées de la carte (`point`) viennent de lib/site-v2/carte-donnees.ts.
 */
export type CleLieu = "floride" | "texas" | "windsor" | "binghamton" | "syracuse" | "oswego" | "stalbans" | "hagerstown" | "jackson";

export type EvenementVoyage = {
  nom: string;
  /** Nom en anglais, si différent. */
  nomEn?: string;
  /** Mois de début et de fin (1 à 12) en 2027. */
  mois: [number, number];
  equipes: { fr: string; en: string };
  /** Équipes concernées, si le texte ci-dessus est une catégorie (« Varsity, JV et 14U »). Sinon, elles sont lues dans le texte. */
  pour?: string[];
  /** Précision éventuelle sur la nature de l'événement. */
  note?: { fr: string; en: string };
};

export type Destination = {
  id: CleLieu;
  /** Code FIPS de l'État américain, pour le colorer sur la carte. */
  etat: string;
  nom: { fr: string; en: string };
  region: { fr: string; en: string };
  evenements: EvenementVoyage[];
};

const eq = (fr: string, en = fr) => ({ fr, en });

export const DESTINATIONS_2027: Destination[] = [
  {
    id: "floride",
    etat: "12",
    nom: eq("Floride", "Florida"),
    region: eq("États-Unis", "United States"),
    evenements: [
      { nom: "Voyage de printemps en Floride", nomEn: "Spring trip to Florida", mois: [2, 3], equipes: eq("Varsity, JV et 14U", "Varsity, JV and 14U"), pour: ["18U Di Peco", "18U Select", "16U Bertrand", "16U Select", "14U Dostaler", "16U Dostaler", "14U Riley", "14U Szilbereisz", "14U Select"], note: { fr: "Voyage d'entraînement et de matchs.", en: "Training and games trip." } },
    ],
  },
  {
    id: "texas",
    etat: "48",
    nom: eq("Texas"),
    region: eq("États-Unis", "United States"),
    evenements: [
      { nom: "Voyage de printemps au Texas", nomEn: "Spring trip to Texas", mois: [3, 4], equipes: eq("10U, 12U et 14U", "10U, 12U and 14U"), pour: ["14U Dostaler", "14U Riley", "14U Szilbereisz", "14U Select", "12U Peley", "12U Boisclair", "12U Select", "10U Puga"], note: { fr: "Voyage d'entraînement et de matchs.", en: "Training and games trip." } },
    ],
  },
  {
    id: "windsor",
    etat: "09",
    nom: eq("Windsor, Connecticut"),
    region: eq("États-Unis", "United States"),
    evenements: [
      { nom: "May Magic Fastpitch Nation", mois: [5, 5], equipes: eq("14U Riley, 14U Szilbereisz, 12U Peley, 12U Boisclair, 10U Puga") },
      { nom: "Firecrackers Fastpitch Nation", mois: [7, 7], equipes: eq("16U Select, 14U Select") },
    ],
  },
  {
    id: "binghamton",
    etat: "36",
    nom: eq("Binghamton, New York"),
    region: eq("États-Unis", "United States"),
    evenements: [{ nom: "HomerunBB Binghamton", mois: [5, 5], equipes: eq("14U Szilbereisz, 12U Peley, 12U Boisclair, 10U Puga") }],
  },
  {
    id: "syracuse",
    etat: "36",
    nom: eq("Syracuse, New York"),
    region: eq("États-Unis", "United States"),
    evenements: [
      { nom: "Central New York Fastpitch Showcase (Alliance)", mois: [6, 6], equipes: eq("18U Di Peco, 16U Bertrand, 16U Dostaler"), note: { fr: "Showcase : exposition aux recruteurs.", en: "Showcase: college recruiting exposure." } },
      { nom: "CNY Summer Blast", mois: [6, 6], equipes: eq("14U Szilbereisz, 12U Peley, 12U Boisclair, 10U Puga") },
      { nom: "Tournoi de Syracuse", nomEn: "Syracuse tournament", mois: [8, 8], equipes: eq("18U Select") },
    ],
  },
  {
    id: "oswego",
    etat: "36",
    nom: eq("Oswego, New York"),
    region: eq("États-Unis", "United States"),
    evenements: [{ nom: "Tournoi d'Oswego", nomEn: "Oswego tournament", mois: [7, 7], equipes: eq("16U Select, 12U Select, 10U Puga") }],
  },
  {
    id: "stalbans",
    etat: "50",
    nom: eq("St. Albans, Vermont"),
    region: eq("États-Unis", "United States"),
    evenements: [{ nom: "Vermont Rockets Champlain Classic", mois: [6, 6], equipes: eq("18U Select, 16U Select") }],
  },
  {
    id: "hagerstown",
    etat: "24",
    nom: eq("Hagerstown, Maryland"),
    region: eq("États-Unis", "United States"),
    evenements: [{ nom: "Memorial Day Madness", mois: [5, 5], equipes: eq("18U Di Peco, 16U Bertrand, 14U Dostaler, 14U Riley") }],
  },
  {
    id: "jackson",
    etat: "34",
    nom: eq("Jackson, New Jersey"),
    region: eq("États-Unis", "United States"),
    evenements: [{ nom: "Tournoi de Jackson", nomEn: "Jackson tournament", mois: [7, 7], equipes: eq("18U Di Peco, 16U Bertrand, 14U Dostaler, 14U Riley") }],
  },
];

const MOIS_FR = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
const MOIS_EN = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

export function quand(e: EvenementVoyage, langue: "fr" | "en") {
  const m = langue === "fr" ? MOIS_FR : MOIS_EN;
  const [a, b] = e.mois;
  const debut = m[a - 1];
  const txt = a === b ? debut : `${debut} – ${m[b - 1]}`;
  return `${langue === "fr" ? txt.charAt(0).toUpperCase() + txt.slice(1) : txt} 2027`;
}

export function nbEvenements(): number {
  return DESTINATIONS_2027.reduce((n, d) => n + d.evenements.length, 0);
}

const norm = (t: string) =>
  t
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/^(softball|baseball)\s+/, "")
    .replace(/[^a-z0-9]/g, "");

/** « 12U - Peley », « 12U Peley » et « Softball 12U - Peley » désignent la même équipe. Un nom seul (« Dostaler ») vaut pour toutes les catégories. */
function memeEquipe(cle: string, nomEquipe: string) {
  const a = norm(cle);
  const b = norm(nomEquipe);
  if (a === b) return true;
  return !/^\d/.test(a) && b.endsWith(a);
}

/** Voyages et tournois 2027 d'une équipe, par ordre de date (prévisionnel). */
export function evenementsPourEquipe(nomEquipe: string) {
  const res: { destination: Destination; evenement: EvenementVoyage }[] = [];
  for (const d of DESTINATIONS_2027) {
    for (const e of d.evenements) {
      const liste = e.pour ?? e.equipes.fr.split(",").map((x) => x.trim());
      if (liste.some((cle) => memeEquipe(cle, nomEquipe))) res.push({ destination: d, evenement: e });
    }
  }
  return res.sort((x, y) => x.evenement.mois[0] - y.evenement.mois[0]);
}
