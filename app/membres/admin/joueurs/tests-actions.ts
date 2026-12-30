"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { CATEGORIES, TESTS, type Categorie } from "@/lib/tests-physiques";
import { notifierPlusTard } from "@/lib/notifications-push";

export type EtatSeance = { ok: boolean; message: string; saisie?: Record<string, string>; essai: number };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const DATE = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Client de l'utilisateur connecté, seulement s'il est de la Direction.
 * Les écritures passent par lui (et non par la clé serveur) : la base applique aussi la règle.
 */
async function clientDirection() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;
  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single();
  return profile?.role === "admin" ? supabase : null;
}

function rafraichir() {
  revalidatePath("/membres/admin/joueurs");
  revalidatePath("/membres/moi");
}

/** Ajoute une séance, ou corrige celle dont la date d'origine est donnée. Un champ vidé retire ce résultat. */
export async function enregistrerSeance(precedent: EtatSeance, formData: FormData): Promise<EtatSeance> {
  const txt = (k: string) => String(formData.get(k) ?? "").trim();
  const saisie = Object.fromEntries(["date_test", "categorie", ...TESTS.map((t) => t.cle)].map((k) => [k, txt(k)]));
  const essai = precedent.essai + 1;
  const refus = (message: string): EtatSeance => ({ ok: false, message, saisie, essai });

  const supabase = await clientDirection();
  if (!supabase) return refus("Non autorisé.");

  const profileId = txt("profile_id");
  const origine = txt("date_origine");
  const date = txt("date_test");
  const categorie = txt("categorie") as Categorie;
  if (!UUID.test(profileId) || !DATE.test(date) || !CATEGORIES.includes(categorie)) return refus("La date et la catégorie sont obligatoires.");

  const lignes = [];
  const vides = [];
  for (const t of TESTS) {
    const brut = txt(t.cle).replace(",", ".");
    if (!brut) {
      vides.push(t.cle);
      continue;
    }
    const valeur = Number(brut);
    if (!Number.isFinite(valeur) || valeur <= 0 || valeur >= 1000) return refus(`${t.nom} : « ${txt(t.cle)} » n'est pas un nombre valide.`);
    lignes.push({ player_id: profileId, date_test: date, categorie, test: t.cle, valeur });
  }
  if (!lignes.length) return refus("Entre au moins un résultat.");

  if (date !== origine) {
    const { data: occupe, error } = await supabase.from("tests_physiques").select("id").eq("player_id", profileId).eq("date_test", date).limit(1);
    if (error) return refus("Impossible de lire les résultats. La table est-elle créée ?");
    if (occupe?.length) return refus("Une séance existe déjà à cette date : corrige-la plutôt.");
  }

  const { error } = await supabase.from("tests_physiques").upsert(lignes, { onConflict: "player_id,date_test,test" });
  if (error) return refus("L'enregistrement a échoué.");

  // Correction : retirer les champs vidés, ou l'ancienne date si elle a changé (après l'écriture, pour ne rien perdre).
  if (origine) {
    const ancien = supabase.from("tests_physiques").delete().eq("player_id", profileId).eq("date_test", origine);
    const retrait = date !== origine ? await ancien : vides.length ? await ancien.in("test", vides) : null;
    if (retrait?.error) return refus("Enregistré, mais d'anciennes valeurs n'ont pas pu être retirées.");
  }

  // Nouvelle séance seulement (pas pour une correction). Aucun chiffre : le texte se lit sur l'écran verrouillé.
  if (!origine) notifierPlusTard(async () => [profileId], { titre: "Nouveaux résultats de tests", texte: "Ouvre « Mes tests » pour les voir.", url: "/membres/moi" });

  rafraichir();
  return { ok: true, message: "Séance enregistrée.", essai };
}

export async function supprimerSeance(formData: FormData) {
  const profileId = String(formData.get("profile_id") ?? "");
  const date = String(formData.get("date_test") ?? "");
  if (!UUID.test(profileId) || !DATE.test(date)) return;
  const supabase = await clientDirection();
  if (!supabase) return;
  await supabase.from("tests_physiques").delete().eq("player_id", profileId).eq("date_test", date);
  rafraichir();
}
