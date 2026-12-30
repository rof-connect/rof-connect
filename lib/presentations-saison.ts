import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";
import { ageSelonCharte } from "@/lib/age-charte";
import { STATUTS } from "@/lib/statuts";

/**
 * Présentations de la saison 2027 (softball), une par catégorie. Les diapos sont des images dans le bucket privé « media » :
 * presentations-2027/<version>/<catégorie>/01.webp… et vignette.webp. Le manifeste dit quelle version est en ligne :
 * pour corriger des dates, on dépose une nouvelle version et on change le manifeste, sans redéployer l'app.
 */
const DOSSIER = "presentations-2027";
const DUREE_LIEN = 60 * 60 * 2;

export const CATEGORIES = [
  { id: "10u", nom: "10U", programme: "Royal Junior" },
  { id: "12u", nom: "12U", programme: "Royal Relève" },
  { id: "14u", nom: "14U", programme: "Royal Prospect" },
  { id: "16u", nom: "16U +", programme: "Royal Élite" },
] as const;

export type CategorieId = (typeof CATEGORIES)[number]["id"];
export type Manifeste = { version: string; diapos: Record<CategorieId, number> };

export const estCategorie = (v: unknown): v is CategorieId => CATEGORIES.some((c) => c.id === v);

/** Catégorie de présentation d'une joueuse : son statut (9U à 18U), sinon son âge selon la charte softball. */
export function categorieDe(statutId: number, naissance: string | null | undefined): CategorieId | null {
  let age: number | null = null;
  if (statutId > 1) age = parseInt(STATUTS.find((s) => s.id === statutId)?.nom ?? "", 10) || null;
  if (age === null) {
    const m = /^(\d{4})-(\d{2})-\d{2}$/.exec(naissance ?? "");
    if (m) age = ageSelonCharte(Number(m[1]), Number(m[2]), "softball").age;
  }
  if (age === null) return null;
  return age <= 11 ? "10u" : age <= 13 ? "12u" : age <= 15 ? "14u" : "16u";
}

let manifesteEnMemoire: { valeur: Manifeste | null; expire: number } | null = null;

export async function chargerManifeste(): Promise<Manifeste | null> {
  if (manifesteEnMemoire && manifesteEnMemoire.expire > Date.now()) return manifesteEnMemoire.valeur;
  const { data } = await createAdminClient().storage.from("media").download(`${DOSSIER}/manifeste.json`);
  let valeur: Manifeste | null = null;
  try {
    valeur = data ? (JSON.parse(await data.text()) as Manifeste) : null;
  } catch {
    valeur = null;
  }
  manifesteEnMemoire = { valeur, expire: Date.now() + 60_000 };
  return valeur;
}

// Le même lien signé est resservi pendant une heure : le téléphone garde alors les images en cache.
const liens = new Map<string, { url: string; expire: number }>();

async function liensSignes(chemins: string[]): Promise<string[]> {
  const manquants = chemins.filter((c) => !((liens.get(c)?.expire ?? 0) > Date.now()));
  if (manquants.length) {
    const { data } = await createAdminClient().storage.from("media").createSignedUrls(manquants, DUREE_LIEN);
    (data ?? []).forEach((d, i) => {
      if (d.signedUrl) liens.set(manquants[i], { url: d.signedUrl, expire: Date.now() + (DUREE_LIEN / 2) * 1000 });
    });
  }
  return chemins.map((c) => liens.get(c)?.url ?? "");
}

/** Image de couverture réduite pour la page d'accueil. */
export async function vignettePresentation(categorie: CategorieId): Promise<string | null> {
  const manifeste = await chargerManifeste();
  if (!manifeste) return null;
  const [url] = await liensSignes([`${DOSSIER}/${manifeste.version}/${categorie}/vignette.webp`]);
  return url || null;
}

export async function diaposPresentation(categorie: CategorieId): Promise<string[]> {
  const manifeste = await chargerManifeste();
  if (!manifeste) return [];
  const chemins = Array.from({ length: manifeste.diapos[categorie] ?? 0 }, (_, i) => `${DOSSIER}/${manifeste.version}/${categorie}/${String(i + 1).padStart(2, "0")}.webp`);
  return (await liensSignes(chemins)).filter(Boolean);
}
