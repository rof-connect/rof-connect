// Séance du 23 décembre 2026 (baseball 12U et moins) : horaire par groupe, texte du courriel et règles de placement.
// Fichier sans dépendance : il sert à l'envoi à l'application comme aux scripts de la Direction.

export const SEANCE = {
  date: "2026-12-23",
  dateTexte: "mercredi 23 décembre",
  titre: "Séance du 23 décembre",
  lieu: "L'Entrepôt du baseball",
  arrivee: "Arrivez 10 minutes avant le début de la séance.",
};

export type Creneau = { equipe: string; categorie: string; heure: string; heureTexte: string };

const H_8U = { heure: "9 h – 10 h", heureTexte: "9 h à 10 h" };
const H_9_10 = { heure: "10 h – 11 h 30", heureTexte: "10 h à 11 h 30" };
const H_11_12 = { heure: "11 h 30 – 12 h 45", heureTexte: "11 h 30 à 12 h 45" };

/** Une ligne par équipe de baseball de 12U et moins (le nom est celui de l'équipe dans ROF Connect). */
export const CRENEAUX: Creneau[] = [
  { equipe: "Baseball 8U", categorie: "8U", ...H_8U },
  { equipe: "Baseball 9U - Di Peco", categorie: "9U", ...H_9_10 },
  { equipe: "Baseball 10U", categorie: "10U", ...H_9_10 },
  { equipe: "Baseball 11/12U - Allard", categorie: "11U/12U", ...H_11_12 },
];

/** La séance est « active » jusqu'à la fin de la journée du 23 décembre (heure de Montréal). */
export function seanceActive(now = new Date()) {
  const jour = now.toLocaleDateString("en-CA", { timeZone: "America/Toronto" });
  return jour <= SEANCE.date;
}

/**
 * Équipe d'une inscription acceptée, d'après son statut : 9U (statut 2) selon l'âge au 31 août 2027 (8 ans et moins = 8U), 10U, 11U-12U.
 * null si le statut dépasse 12U.
 */
export function equipeSelonStatut(statusId: number, age: number | null): string | null {
  if (statusId === 2) return age !== null && age <= 8 ? "Baseball 8U" : "Baseball 9U - Di Peco";
  if (statusId === 3) return "Baseball 10U";
  if (statusId === 4 || statusId === 5) return "Baseball 11/12U - Allard";
  return null;
}

const echapper = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
const prenom = (nom: string) => nom.trim().split(/\s+/)[0] || nom;

export type EnfantSeance = { nom: string; equipe: string };

/**
 * Courriel de la séance pour une famille (un ou plusieurs enfants).
 * `accueil` : pour une inscription qui vient d'être acceptée, le message commence par la bienvenue.
 */
export function messageSeance(enfants: EnfantSeance[], accueil?: { nom: string; statut: string }) {
  const lignes = enfants.map((e) => {
    const c = CRENEAUX.find((x) => x.equipe === e.equipe);
    return c ? { nom: e.nom, categorie: c.categorie, heure: c.heureTexte } : null;
  }).filter((l): l is { nom: string; categorie: string; heure: string } => !!l);
  if (lignes.length === 0) return null;

  const prenoms = [...new Set(lignes.map((l) => prenom(l.nom)))];
  const sujet = accueil
    ? `Bienvenue au Royal On Field : horaire de la séance du 23 décembre`
    : prenoms.length <= 2
      ? `${SEANCE.titre} : horaire de ${prenoms.join(" et ")}`
      : `${SEANCE.titre} : horaire`;

  const intro = accueil ? `Bonne nouvelle : l'inscription de ${accueil.nom} au Royal On Field est acceptée, dans la catégorie ${accueil.statut}.` : null;
  const horaire = `Voici l'horaire de la séance du ${SEANCE.dateTexte} :`;
  const lieu = `Lieu : ${SEANCE.lieu}. ${SEANCE.arrivee}`;
  const regle =
    "Les joueurs qui ont évolué avec le Royal en 2026 ne sont pas tenus de participer à la séance. Si toutefois vous voulez y participer, il suffit d'indiquer votre présence dans l'agenda de ROF Connect.";
  const agenda = "La séance est déjà inscrite à l'agenda de ROF Connect.";
  const lien = "https://royalonfield.ca/connexion";
  const signature = ["Nicholas Di Peco", "Directeur Excellence, Royal On Field", "EARN THE CROWN."];

  const texte = [
    "Bonjour,",
    ...(intro ? [intro] : []),
    horaire + "\n" + lignes.map((l) => `${l.nom} (${l.categorie}) : ${l.heure}`).join("\n"),
    lieu,
    regle,
    `${agenda}\nOuvrir ROF Connect : ${lien}`,
    "Merci et à bientôt,",
    signature.join("\n"),
  ].join("\n\n");

  const p = (t: string) => `<p style="margin:0 0 12px;color:#E7EDF7">${t}</p>`;
  const html =
    `<div style="font-family:Arial,sans-serif;background:#05070C;padding:24px"><div style="max-width:480px;margin:0 auto;background:#0E1626;border-radius:12px;padding:24px;color:#E7EDF7">` +
    `<div style="color:#7FC4EC;font-size:12px;letter-spacing:2px;text-transform:uppercase;margin-bottom:8px">Royal On Field</div>` +
    p("Bonjour,") +
    (intro ? p(echapper(intro)) : "") +
    p(horaire.replace(SEANCE.dateTexte, `<b>${SEANCE.dateTexte}</b>`)) +
    `<p style="margin:0 0 12px;color:#E7EDF7">${lignes.map((l) => `<b>${echapper(l.nom)}</b> (${l.categorie}) : <b>${l.heure}</b>`).join("<br>")}</p>` +
    p(`Lieu : <b>${echapper(SEANCE.lieu)}</b>. ${SEANCE.arrivee}`) +
    p(regle) +
    p(`${agenda}<br><a href="${lien}" style="color:#7FC4EC">Ouvrir ROF Connect</a>`) +
    p("Merci et à bientôt,") +
    p(signature.join("<br>")) +
    `<p style="margin-top:24px;font-size:12px;color:#93A1BC">ROF Connect — tu reçois ce courriel parce que tu es membre d'une équipe Royal On Field.</p></div></div>`;

  return { sujet, texte, html };
}
