type Fiche = {
  birth_date?: string | null;
  position?: string | null;
  throws?: string | null;
  bats?: string | null;
  guardian_name?: string | null;
  guardian_phone?: string | null;
} | null;

/** Ce qui est rempli dans la fiche d'un joueur, en pourcentage, et ce qui reste à ajouter (dans l'ordre d'importance). */
export function completudeFiche(fiche: Fiche, aPhoto: boolean, langue: string) {
  const en = langue === "en";
  const elements: [boolean, string][] = [
    [!!fiche?.birth_date, en ? "date of birth" : "date de naissance"],
    [!!fiche?.guardian_phone, en ? "parent's phone" : "téléphone du parent"],
    [!!fiche?.guardian_name, en ? "parent's name" : "nom du parent"],
    [!!fiche?.position, "position"],
    [!!fiche?.throws && !!fiche?.bats, en ? "throws / bats" : "lance / frappe"],
    [aPhoto, "photo"],
  ];
  return {
    pct: Math.round((elements.filter(([ok]) => ok).length / elements.length) * 100),
    manque: elements.filter(([ok]) => !ok).map(([, nom]) => nom),
    /** Mêmes champs que les « fiches incomplètes » du tableau de bord de la Direction. */
    essentielManquant: !fiche?.birth_date || !fiche?.guardian_phone,
  };
}
