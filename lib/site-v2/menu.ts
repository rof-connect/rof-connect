import type { Sport } from "@/lib/site-v2/donnees";

export type LienUtilitaire = { href: string; label: string; lang?: string };

/** Liens de la barre utilitaire du haut (aussi repris dans le menu mobile, sous les 5 liens principaux). */
export function liensUtilitaires(sport: Sport, langue: "fr" | "en" = "fr"): LienUtilitaire[] {
  if (langue === "en") {
    return [
      { href: "/coaches", label: "For college coaches" },
      { href: "/connexion", label: "ROF Connect" },
      { href: "#contact", label: "Contact" },
    ];
  }
  return [
    { href: `/joindre?sport=${sport}`, label: "Joindre le Royal" },
    { href: `/rof-connect?sport=${sport}`, label: "ROF Connect" },
    { href: `/parcours?sport=${sport}`, label: "Questionnaire NCAA" },
    { href: `/centre-entrainement?sport=${sport}`, label: "Centre d'entraînement" },
    { href: `/organisation?sport=${sport}`, label: "Organisation" },
    { href: `/organisation?sport=${sport}#contact`, label: "Nous joindre" },
    { href: "/coaches", label: "For college coaches", lang: "en" },
  ];
}
