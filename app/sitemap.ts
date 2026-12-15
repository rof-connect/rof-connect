import type { MetadataRoute } from "next";
import { chargerEquipesPubliques } from "@/lib/site-v2/equipes";

// Régénéré au plus une fois par heure : les pages d'équipes viennent de ROF Connect.
export const revalidate = 3600;

const SITE = "https://royalonfield.ca";

/** Pages publiques seulement : aucune fiche de joueuse ni aucun alignement. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages = [
    "/",
    "/baseball",
    "/joindre",
    "/coaches",
    "/softball",
    "/organisation",
    "/centre-entrainement",
    "/calendrier",
    "/varsity",
    "/rof-connect",
    "/lfjmq",
    "/lfjmq/equipes",
    "/lfjmq/meneuses",
    "/lfjmq/finale",
    "/lfjmq/divisions",
    "/lfjmq/inscription",
    "/lfjmq/en",
    "/lfjmq/en/teams",
    "/lfjmq/en/leaders",
    "/lfjmq/en/final",
    "/lfjmq/en/divisions",
    "/lfjmq/en/register",
    "/inscription",
    "/parcours",
    "/confidentialite",
  ];
  // Pages d'équipes publiques (sans aucun nom d'athlète).
  let equipes: string[] = [];
  try {
    const [s1, s2] = await Promise.all([chargerEquipesPubliques("softball"), chargerEquipesPubliques("baseball")]);
    equipes = [...s1.equipes, ...s2.equipes].map((e) => `/equipes/${e.id}`);
  } catch {
    // Sans base de données (construction hors ligne) : seules les pages fixes sont listées.
  }
  return [...pages, ...equipes].map((p) => ({ url: SITE + p }));
}
