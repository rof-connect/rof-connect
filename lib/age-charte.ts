/**
 * Charte d'âge des sports (pure : utilisable côté navigateur comme côté serveur).
 * Source unique : le recalcul des statuts dans ROF Connect et le calculateur de catégorie du site public s'en servent.
 */
export type SportAge = "softball" | "baseball";

/** 1er septembre de la saison en cours : le plus récent 1er septembre qui n'est pas dans le futur. */
export function premierSeptembre(now = new Date()) {
  const annee = now.getMonth() >= 8 ? now.getFullYear() : now.getFullYear() - 1;
  return new Date(annee, 8, 1);
}

/**
 * Date à laquelle l'âge est calculé, selon la charte d'âge du sport (saison 2027) :
 * - baseball : charte Little League 2027, âge au 31 août 2027 (année du printemps) ;
 * - softball : charte USA Softball 2027, âge au 31 août 2026 (veille du début de la saison, le 1er septembre 2026), selon la colonne « Age » du tableau.
 * Chaque année, la date se déplace d'un an d'elle-même (le 1er septembre).
 */
export function dateReferenceAge(now = new Date(), sport: SportAge = "baseball") {
  const printemps = premierSeptembre(now).getFullYear() + 1;
  return new Date(sport === "softball" ? printemps - 1 : printemps, 7, 31);
}

/**
 * Âge selon la charte, à partir de l'année et du mois de naissance (le jour n'a pas d'effet : la date de référence est le 31 août).
 * Né de septembre à décembre : un an de moins que l'année de naissance ne l'indique.
 */
export function ageSelonCharte(anneeNaissance: number, moisNaissance: number, sport: SportAge, now = new Date()) {
  const ref = dateReferenceAge(now, sport);
  return { age: ref.getFullYear() - anneeNaissance - (moisNaissance > 8 ? 1 : 0), ref };
}
