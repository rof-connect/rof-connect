"use client";

import { useEffect, useState } from "react";
import { bouton, type TailleBouton, type VarianteBouton } from "@/components/ui/boutons";

/** Bouton d'envoi en deux touchers, pour les gestes qu'on ne veut pas faire par erreur (archiver, retirer). */
export function BoutonDeuxTemps({
  libelle,
  confirmer,
  variante = "neutre",
  taille = "sm",
  className = "",
}: {
  libelle: string;
  confirmer: string;
  variante?: VarianteBouton;
  taille?: TailleBouton;
  className?: string;
}) {
  const [arme, setArme] = useState(false);
  useEffect(() => {
    if (!arme) return;
    const fin = setTimeout(() => setArme(false), 5000);
    return () => clearTimeout(fin);
  }, [arme]);
  return (
    <button
      type="submit"
      onClick={(e) => {
        if (arme) return;
        e.preventDefault();
        setArme(true);
      }}
      className={`${bouton(arme ? "danger" : variante, taille)} ${className}`}
    >
      <span aria-live="polite">{arme ? confirmer : libelle}</span>
    </button>
  );
}
