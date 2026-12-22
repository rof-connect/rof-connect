/** Courriels de l'ajout d'un deuxième parent : accès au parent ajouté, confirmation au compte principal. Aucun mot de passe n'est jamais écrit dans un courriel. */
const SITE = "https://royalonfield.ca";

const echapper = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

type Ligne = string | { lien: string; texte: string };

/** Même gabarit que les autres courriels de ROF Connect, en version HTML et texte. */
export function gabaritFamille(lignes: Ligne[]) {
  const html =
    `<div style="font-family:Arial,sans-serif;background:#05070C;padding:24px"><div style="max-width:480px;margin:0 auto;background:#0E1626;border-radius:12px;padding:24px;color:#E7EDF7">` +
    `<div style="color:#7FC4EC;font-size:12px;letter-spacing:2px;text-transform:uppercase;margin-bottom:8px">Royal On Field</div>` +
    lignes
      .map((l) =>
        typeof l === "string"
          ? `<p style="margin:0 0 12px;color:#E7EDF7;line-height:1.5">${echapper(l).replace(/\n/g, "<br>")}</p>`
          : `<p style="margin:0 0 14px"><a href="${l.lien}" style="display:inline-block;background:#2F7FD0;color:#fff;text-decoration:none;font-weight:bold;padding:12px 20px;border-radius:8px">${echapper(l.texte)}</a></p>`,
      )
      .join("") +
    `</div></div>`;
  const texte = lignes.map((l) => (typeof l === "string" ? l : `${l.texte} : ${l.lien}`)).join("\n\n");
  return { html, texte };
}

export const SIGNATURE = "Nicholas Di Peco\nDirecteur Excellence, Royal On Field\nEARN THE CROWN";

export function messageAccesParent(joueuse: string, courriel: string) {
  return {
    sujet: `Ton accès à ROF Connect pour ${joueuse}`,
    ...gabaritFamille([
      "Bonjour,",
      `Tu as maintenant ton propre accès à ROF Connect pour ${joueuse}. Tu y verras son agenda, ses messages et ses documents.`,
      `Ton courriel de connexion : ${courriel}`,
      "Pour choisir ton mot de passe :\n1. Clique sur le bouton et entre ton courriel.\n2. Ouvre le lien que tu recevras (valide une heure) et choisis ton mot de passe.\n3. Connecte-toi avec ton courriel et ce mot de passe.",
      { lien: `${SITE}/mot-de-passe-oublie`, texte: "Choisir mon mot de passe" },
      { lien: `${SITE}/connexion`, texte: "Me connecter à ROF Connect" },
      "Tu ne reçois rien? Regarde dans tes courriels indésirables, ou réponds à ce message.",
      SIGNATURE,
    ]),
  };
}

export function messageConfirmationParent(joueuse: string, courriel: string) {
  return {
    sujet: `Un deuxième parent a été ajouté pour ${joueuse}`,
    ...gabaritFamille([
      "Bonjour,",
      `C'est fait : ${courriel} a maintenant accès à ROF Connect pour ${joueuse}. Cette personne vient de recevoir un courriel pour choisir son propre mot de passe.`,
      "Ton accès ne change pas. Tu gardes ton courriel et ton mot de passe.",
      "Ce n'est pas la bonne adresse? Réponds à ce message et nous corrigerons.",
      SIGNATURE,
    ]),
  };
}
