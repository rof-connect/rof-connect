import type { Sport } from "@/lib/site-v2/donnees";

/**
 * Adresses finales du site public : /baseball et /softball. « / » sur royalonfield.ca est la page de choix du sport
 * (l'ancienne adresse /site-v2 redirige, voir proxy.ts).
 */
export const accueilHref = (sport: Sport) => (sport === "baseball" ? "/baseball" : "/softball");
