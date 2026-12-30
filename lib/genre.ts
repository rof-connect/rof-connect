/** Accord des textes : le softball est toujours au féminin ; au baseball, selon le choix du parent. */
export type Genre = "f" | "m";

/** null : baseball sans choix (ou sport inconnu) → formes neutres. */
export function genreDe(sport: string | null | undefined, choix: string | null | undefined): Genre | null {
  if (sport === "softball") return "f";
  return choix === "f" || choix === "m" ? choix : null;
}

export const selonGenre = (genre: Genre | null | undefined, feminin: string, masculin: string, neutre: string) =>
  genre === "f" ? feminin : genre === "m" ? masculin : neutre;

/** « Lanceur·euse » devient « Lanceuse » ou « Lanceur » (idem receveur, voltigeur). La valeur enregistrée ne change pas. */
export function accorderPosition(texte: string, genre: Genre | null | undefined) {
  if (!genre) return texte;
  return texte.replace(/(Lanceu|Receveu|Voltigeu)(r·euse|se|r)(?![a-zà-ÿ·])/g, (_, base: string) => base + (genre === "f" ? "se" : "r"));
}
