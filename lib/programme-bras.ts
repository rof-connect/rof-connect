/** Programme de bras à la maison : 8 semaines, 3 séances par semaine. Contenu unique de la page /membres/bras (version à imprimer : public/programme-bras-maison.pdf). */

import { BRAS_EN } from "@/lib/programme-bras-en";

export type LangueBras = "fr" | "en";
export type GroupeBras = "jeune" | "grand";

/** Texte du programme dans la langue de l'application. Les quantités (« 2 × 10 par bras ») sont traduites par morceaux. */
export function texteBras(fr: string, langue: LangueBras): string {
  if (langue === "fr") return fr;
  return (
    BRAS_EN[fr] ??
    fr
      .replace(/^Dès la semaine (\d+)( : )?/, (_, n, suite) => `From week ${n}${suite ? ": " : ""}`)
      .replace("par côté", "per side").replace("par jambe", "per leg").replace("par bras", "per arm").replace("par sens", "each way")
      .replace("de chaque", "of each").replace("secondes", "seconds").replace("lancers", "throws").replace(" %", "%")
  );
}

export const GROUPES: Record<GroupeBras, string> = { jeune: "12U et moins", grand: "13U et plus" };

/** Groupe selon le statut d'âge (« 12U », « 15U »…). null pour Prospect ou statut inconnu. */
export function groupeSelonStatut(nom: string | null | undefined): GroupeBras | null {
  const m = /^(\d+)U$/.exec(nom ?? "");
  return m ? (Number(m[1]) <= 12 ? "jeune" : "grand") : null;
}

export type Video = { youtube: string } | { vimeo: string };
/** quantite : même valeur pour toutes, ou une valeur par groupe d'âge. */
export type ExerciceBras = { nom: string; comment: string; quantite: string | Record<GroupeBras, string>; video?: Video };
export type BlocBras = { id: string; titre: string; info: string; exercices: ExerciceBras[] };

const yt = (youtube: string): Video => ({ youtube });
const vm = (vimeo: string): Video => ({ vimeo });
const q = (jeune: string, grand: string) => ({ jeune, grand });

export const BLOCS: BlocBras[] = [
  {
    id: "echauffement", titre: "Échauffement", info: "5 minutes, avant chaque séance.",
    exercices: [
      { nom: "Sauts avec écart", comment: "Bras et jambes s'ouvrent et se ferment. Trouve un rythme facile.", quantite: "1 minute", video: yt("Nm3cNG94bEs") },
      { nom: "Bascule des hanches", comment: "À quatre pattes, une jambe allongée sur le côté. Recule les fesses vers le talon, puis reviens.", quantite: "6 par côté", video: yt("wd3L3Siryl0") },
      { nom: "Rotation du haut du dos", comment: "À quatre pattes, une main derrière la tête. Amène le coude vers le sol, puis ouvre-le vers le plafond.", quantite: "6 par côté", video: yt("hS9cXSo099Y") },
      { nom: "Balancement de jambe", comment: "Une main au mur, balance la jambe devant et derrière sans plier le dos.", quantite: "8 par jambe", video: yt("UN9j_8l3keM") },
      { nom: "Cercles de bras", comment: "Petits cercles qui grandissent, vers l'avant puis vers l'arrière.", quantite: "10 par sens", video: yt("hne3nHGXPRM") },
    ],
  },
  {
    id: "jour-a", titre: "Jour A · Épaule", info: "Termine par les lancers 1 et 2 du Jour C, à 50 % d'effort, puis la récupération.",
    exercices: [
      { nom: "Ouverture à l'élastique", comment: "Élastique devant toi, bras allongés. Ouvre les bras en serrant les omoplates. Épaules basses.", quantite: q("2 × 10", "3 × 12"), video: yt("B5pg51YcXiU") },
      { nom: "Tirage", comment: "Élastique attaché à hauteur du nombril. Tire les coudes derrière toi, reviens lentement.", quantite: q("2 × 10", "3 × 12"), video: yt("yzJTZzOoFt4") },
      { nom: "Rotation, coude au corps", comment: "Coude plié à 90°, serviette roulée entre le coude et les côtes. Tourne la main vers l'extérieur.", quantite: q("2 × 10 par bras", "2 × 12 par bras"), video: yt("fO9SE9fgne8") },
      { nom: "Rotation, bras levé", comment: "Coude à la hauteur de l'épaule, plié à 90°. Tourne l'avant-bras vers le plafond. Lent dans les deux sens.", quantite: q("Dès la semaine 6 : 1 × 8 par bras", "2 × 10 par bras"), video: yt("LzWLqzqczjk") },
      { nom: "Pompe des omoplates", comment: "En planche, sur les genoux au besoin, bras droits. Laisse les omoplates se rapprocher, puis pousse le sol.", quantite: q("2 × 8", "3 × 10"), video: yt("LeMk15TN0No") },
      { nom: "Planche de côté", comment: "Sur l'avant-bras, corps droit. Genoux au sol pour commencer.", quantite: q("2 × 15 s par côté", "2 × 30 s par côté"), video: yt("lPNSAx6AwJA") },
    ],
  },
  {
    id: "jour-b", titre: "Jour B · Corps", info: "Jambes, hanches et tronc. Aucun lancer.",
    exercices: [
      { nom: "Fente arrière", comment: "Grand pas derrière, descends droit, pousse dans le pied d'en avant.", quantite: q("2 × 6 par jambe", "3 × 8 par jambe"), video: yt("9R4XeYtlmWk") },
      { nom: "Pont sur une jambe", comment: "Sur le dos, un pied au sol. Monte le bassin sans le laisser tourner.", quantite: q("2 × 8 par jambe", "3 × 10 par jambe"), video: yt("3NXv0Nany-Q") },
      { nom: "Équilibre penché", comment: "Sur une jambe, penche le tronc et allonge l'autre jambe derrière. Dos plat.", quantite: q("2 × 6 par jambe", "2 × 8 par jambe"), video: yt("DPFnfAUCvTA") },
      { nom: "Insecte mort", comment: "Sur le dos, bas du dos collé au sol. Allonge un bras et la jambe opposée.", quantite: q("2 × 6 par côté", "3 × 8 par côté"), video: yt("g_BYB0R-4Ws") },
      { nom: "Y et T au sol", comment: "À plat ventre, lève les bras en Y, puis en T. Pouces vers le plafond.", quantite: q("2 × 6 de chaque", "2 × 10 de chaque"), video: yt("8gBSQQSqXTg") },
      { nom: "Saut latéral, figé", comment: "Saute d'une jambe à l'autre et tiens 2 secondes : genou stable à l'arrivée.", quantite: q("2 × 4 par côté", "3 × 5 par côté"), video: yt("XDBHOQoAa3w") },
    ],
  },
  {
    id: "jour-c", titre: "Jour C · Lancer", info: "Bas roulés ou balle en mousse, à 3 mètres de la cible. Explications pour une droitière : si tu es gauchère, inverse les côtés. Termine par la récupération.",
    exercices: [
      { nom: "1. Un genou au sol", comment: "Genou droit au sol, pied gauche devant. Tourne le haut du corps vers l'arrière, puis lance en tournant.", quantite: "Dès la semaine 1", video: vm("455048287") },
      { nom: "2. Pieds décalés", comment: "Debout, pied gauche déjà devant. Transfère ton poids derrière, puis lance sur une jambe avant solide.", quantite: "Dès la semaine 1", video: vm("242954378") },
      { nom: "3. Pivot", comment: "De côté à la cible, pieds écartés. Les hanches tournent en premier, le bras suit.", quantite: "Dès la semaine 1", video: vm("211332162") },
      { nom: "4. Pas et lance", comment: "De côté, pieds rapprochés. Fais un pas vers la cible pendant que le bras recule, puis lance.", quantite: "Dès la semaine 3", video: vm("211334210") },
      { nom: "5. Double saut et lance", comment: "Deux petits sauts de côté vers la cible, puis enchaîne le lancer sans pause.", quantite: "Dès la semaine 6", video: vm("211328078") },
    ],
  },
  {
    id: "recuperation", titre: "Récupération", info: "3 minutes, après les Jours A et C.",
    exercices: [
      { nom: "Marche et secoue les bras", comment: "Relâche les épaules et respire.", quantite: "1 minute" },
      { nom: "Posture de l'enfant", comment: "Bras loin devant, respiration lente.", quantite: "30 secondes", video: yt("kH12QrSGedM") },
      { nom: "Pectoraux au cadre de porte", comment: "Étirement doux, sans douleur.", quantite: "30 secondes par côté", video: yt("Yh5HQiz8Bkw") },
    ],
  },
];

/** Comment fonctionne un bon lancer, en quatre temps. */
export const MECANIQUE = [
  { titre: "Tu avances", texte: "Ton poids se charge sur la hanche arrière, puis tu fais un pas vers la cible." },
  { titre: "Ta jambe avant tient bon", texte: "Le pied se pose fermement, genou un peu plié. C'est ton point d'appui." },
  { titre: "Tes hanches partent en premier", texte: "Le haut du corps attend un instant, comme un élastique qu'on étire. C'est là que naît la vitesse." },
  { titre: "Ton tronc tourne, ton bras suit", texte: "Le bras arrive en dernier et finit sa course de l'autre côté du corps." },
];

/** Erreurs fréquentes et correction simple. */
export const ERREURS = [
  { erreur: "Pousser la balle comme une fléchette", correction: "Le coude passe devant et le bras fait tout le travail. Tourne le tronc et laisse le bras suivre." },
  { erreur: "Tout tourner en même temps", correction: "Pas d'élastique, pas de vitesse. Les hanches d'abord, le haut du corps ensuite." },
  { erreur: "Figer le bras en « L » avant de lancer", correction: "Garde le bras en mouvement, du recul jusqu'au lancer." },
  { erreur: "Avoir une jambe avant molle", correction: "Le lancer perd de la force et de la précision. Pose le pied fermement." },
  { erreur: "Lancer sans s'échauffer", correction: "Cinq minutes avant, trois minutes de récupération après. Chaque fois." },
];

type Etape = { debut: number; fin: number; etape: string; effort: string; nbExercices: number; a: Record<GroupeBras, number>; c: Record<GroupeBras, number> };
/** Lancers par exercice : a = Jour A (exercices 1 et 2), c = Jour C (exercices 1 à nbExercices). 0 = aucun lancer. */
export const PROGRESSION: Etape[] = [
  { debut: 1, fin: 2, etape: "Bases", effort: "50 %", nbExercices: 3, a: { jeune: 5, grand: 8 }, c: { jeune: 5, grand: 8 } },
  { debut: 3, fin: 4, etape: "Construire", effort: "60–70 %", nbExercices: 4, a: { jeune: 6, grand: 8 }, c: { jeune: 6, grand: 8 } },
  { debut: 5, fin: 5, etape: "Semaine légère", effort: "50 %", nbExercices: 3, a: { jeune: 0, grand: 0 }, c: { jeune: 5, grand: 5 } },
  { debut: 6, fin: 7, etape: "Intention", effort: "75–80 %", nbExercices: 5, a: { jeune: 8, grand: 10 }, c: { jeune: 6, grand: 8 } },
  { debut: 8, fin: 8, etape: "Bilan", effort: "50 %", nbExercices: 3, a: { jeune: 5, grand: 8 }, c: { jeune: 5, grand: 8 } },
];
export const totalLancers = (nbExercices: number, chacun: number, langue: LangueBras = "fr") => (chacun ? `${nbExercices} × ${chacun} = ${nbExercices * chacun}` : texteBras("Aucun", langue));

/** Date de la 1re séance (un lundi) : A le lundi, B le mercredi, C le samedi. Changer cette date déplace tout le programme. */
export const DEBUT_BRAS = "2027-01-11";
const SEANCES = { A: { decalage: 0, bloc: "jour-a" }, B: { decalage: 2, bloc: "jour-b" }, C: { decalage: 5, bloc: "jour-c" } } as const;
export type SeanceBras = keyof typeof SEANCES;

const ajouterJours = (d: string, n: number) => new Date(Date.parse(d + "T12:00:00Z") + n * 86400000).toISOString().slice(0, 10);
const blocDe = (id: string) => BLOCS.find((b) => b.id === id)!;

/** Quantité d'un exercice une semaine donnée ; null si le groupe ne le fait pas encore. */
function quantiteSemaine(x: ExerciceBras, semaine: number, g: GroupeBras): string | null {
  let v = typeof x.quantite === "string" ? x.quantite : x.quantite[g];
  const des = /^Dès la semaine (\d+) : (.+)$/.exec(v);
  if (des) {
    if (semaine < Number(des[1])) return null;
    v = des[2];
  }
  // Semaine légère : une série de moins.
  return semaine === 5 ? v.replace(/^(\d+) × /, (_, n) => `${Math.max(1, Number(n) - 1)} × `) : v;
}

/** Blocs d'une séance, au format des programmes de l'agenda. groupe null (personnel, âge inconnu) : les deux quantités sont affichées. */
export function blocsSeanceBras(semaine: number, seance: SeanceBras, groupe: GroupeBras | null, langue: LangueBras = "fr") {
  const t = (s: string) => texteBras(s, langue);
  const p = PROGRESSION.find((x) => semaine >= x.debut && semaine <= x.fin)!;
  const pour = (f: (g: GroupeBras) => string | null) => {
    if (groupe) return f(groupe);
    const [j, g] = [f("jeune"), f("grand")];
    return j === g ? j : `${t(j ?? "—")} | ${t(g ?? "—")}`;
  };
  const legende = groupe ? "" : `${t(GROUPES.jeune)} | ${t(GROUPES.grand)}`;
  const bloc = (prefixe: string, titre: string, info: string, exercices: ExerciceBras[], quantite: (x: ExerciceBras) => string | null) => ({
    cle: titre, // clé des étapes cochées : la même dans les deux langues
    titre: t(titre),
    info: t(info),
    exercices: exercices.flatMap((x, i) => {
      const series = quantite(x);
      return series === null ? [] : [{ code: `${prefixe}${i + 1}`, nom: t(x.nom).replace(/^\d\. /, ""), series: t(series), description: t(x.comment), video: x.video }];
    }),
  });
  const normal = (x: ExerciceBras) => pour((g) => quantiteSemaine(x, semaine, g));
  const lancers = (nb: number, n: Record<GroupeBras, number>, effort: string) =>
    bloc("L", "Lancers", [langue === "en" ? `${t(effort)} effort` : `${effort} d'effort`, t("droitière : inverse si tu es gauchère"), legende].filter(Boolean).join(" · "), blocDe("jour-c").exercices.slice(0, nb), () => pour((g) => `${n[g]} lancers`));

  const blocs = [bloc("E", "Échauffement", "5 min", blocDe("echauffement").exercices, normal)];
  if (seance === "C") blocs.push(lancers(p.nbExercices, p.c, p.effort));
  else blocs.push(bloc("S", seance === "A" ? "Épaule" : "Corps", legende, blocDe(SEANCES[seance].bloc).exercices, normal));
  if (seance === "A" && p.a.jeune) blocs.push(lancers(2, p.a, "50 %"));
  if (seance !== "B") blocs.push(bloc("R", "Récupération", "3 min", blocDe("recuperation").exercices, normal));
  return blocs;
}

/** Les 24 séances (8 semaines × A, B, C) prêtes à afficher dans l'agenda. */
export function seancesBrasAgenda(groupe: GroupeBras | null, langue: LangueBras = "fr", debut = DEBUT_BRAS) {
  const t = (s: string) => texteBras(s, langue);
  return PROGRESSION.flatMap((p) => Array.from({ length: p.fin - p.debut + 1 }, (_, i) => ({ semaine: p.debut + i, etape: p.etape }))).flatMap(({ semaine, etape }) =>
    (Object.keys(SEANCES) as SeanceBras[]).map((seance) => ({
      id: `bras-s${semaine}-${seance}`,
      title: `${langue === "en" ? "Arm program · Week" : "Programme de bras · Semaine"} ${semaine}, ${t(blocDe(SEANCES[seance].bloc).titre)}`,
      event_date: ajouterJours(debut, (semaine - 1) * 7 + SEANCES[seance].decalage),
      team_id: "",
      body: {
        type: "Autre",
        mode: "completer",
        lieu: t("À la maison · 20 à 25 min"),
        note: [
          `${t(etape)}${groupe ? ` · ${langue === "en" ? "amounts for" : "quantités"} ${t(GROUPES[groupe])}` : ""}.`,
          seance === "B" ? "" : t("Tu lances déjà à l'entraînement aujourd'hui ? Fais seulement l'échauffement et l'élastique."),
          t("Une douleur à l'épaule ou au coude ? Arrête et parles-en à tes parents et à ton entraîneur."),
        ].filter(Boolean).join(" "),
        exercices_blocs: blocsSeanceBras(semaine, seance, groupe, langue),
      },
    })),
  );
}
