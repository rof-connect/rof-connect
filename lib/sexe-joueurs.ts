import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";
import type { Genre } from "@/lib/genre";

const FICHIER = "sexe-joueurs.json"; // bucket privé « media » : { idJoueur: "f" | "m" } (baseball seulement, choisi par le parent)

export async function chargerSexes(): Promise<Record<string, Genre>> {
  const { data } = await createAdminClient().storage.from("media").download(FICHIER);
  if (!data) return {};
  try {
    const obj = JSON.parse(await data.text());
    return obj && typeof obj === "object" ? obj : {};
  } catch {
    return {};
  }
}

/** Enregistre le choix du parent ; toute autre valeur que « f » ou « m » le retire. */
export async function definirSexe(profileId: string, sexe: string) {
  const tous = await chargerSexes();
  if (sexe === "f" || sexe === "m") tous[profileId] = sexe;
  else delete tous[profileId];
  await createAdminClient()
    .storage.from("media")
    .upload(FICHIER, new Blob([JSON.stringify(tous)], { type: "application/json" }), { upsert: true, contentType: "application/json" });
}
