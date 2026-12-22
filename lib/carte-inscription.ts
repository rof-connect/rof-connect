/**
 * Carte affichée à la fin de l'inscription. Gardée 15 minutes dans un témoin (cookie) lisible par le serveur seulement :
 * rien de personnel ne passe dans l'adresse de la page. Prénom et initiale seulement.
 */
export const COOKIE_CARTE = "rof_carte_inscription";

export type CarteInscription = { nom: string; sport: string; positions: string };

export function preparerCarte(nomComplet: string, sport: string, positions: string) {
  const [prenom = "", ...reste] = nomComplet.trim().split(/\s+/);
  const initiale = reste[0]?.[0];
  const carte: CarteInscription = {
    nom: (initiale ? `${prenom} ${initiale.toUpperCase()}.` : prenom).slice(0, 40),
    sport,
    positions: positions.slice(0, 130),
  };
  return JSON.stringify(carte);
}

export function lireCarte(valeur?: string): CarteInscription | null {
  if (!valeur) return null;
  try {
    const c = JSON.parse(valeur) as Partial<CarteInscription>;
    return typeof c.nom === "string" && c.nom ? { nom: c.nom, sport: String(c.sport ?? ""), positions: String(c.positions ?? "") } : null;
  } catch {
    return null;
  }
}
