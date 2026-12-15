/**
 * Disponibilités de recrutement par équipe, affichées sur la fiche de l'équipe et sur /joindre.
 * Vide tant que la Direction n'a pas confirmé les places : rien n'est affiché pour une équipe absente de la liste.
 * Pour publier : ajouter une ligne dont la clé est le nom affiché de l'équipe, par exemple
 *   "12U Peley": { statut: "limite", recherche: "Lanceuse" },
 */
export type StatutRecrutement = "ouvert" | "limite" | "complet";

export const STATUTS_RECRUTEMENT: Record<string, { statut: StatutRecrutement; recherche?: string }> = {};

export const LIBELLES_STATUT: Record<StatutRecrutement, string> = {
  ouvert: "Recrutement ouvert",
  limite: "Places limitées",
  complet: "Complet · liste d'attente",
};

const norm = (t: string) =>
  t
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");

export function recrutementPour(nomEquipe: string) {
  const cle = Object.keys(STATUTS_RECRUTEMENT).find((k) => norm(k) === norm(nomEquipe));
  return cle ? STATUTS_RECRUTEMENT[cle] : null;
}
