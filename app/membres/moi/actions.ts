"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { cheminPhotoProfil } from "@/lib/photo-profil";
import { definirLiens, liensDuFormulaire } from "@/lib/liens-sociaux";
import { definirSexe } from "@/lib/sexe-joueurs";

const txt = (v: FormDataEntryValue | null, max: number) => String(v ?? "").trim().slice(0, max);

/** Jusqu'à 3 positions, enregistrées dans le même champ, séparées par des virgules. */
function positions(formData: FormData) {
  const liste = [1, 2, 3]
    .map((n) => txt(formData.get(`position${n}`), 40).replace(/,/g, " "))
    .filter(Boolean)
    .filter((p, i, a) => a.findIndex((x) => x.toLowerCase() === p.toLowerCase()) === i);
  return liste.join(", ") || null;
}

export async function modifierMaFiche(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return;

  let fieldlevel = txt(formData.get("fieldlevel_url"), 300);
  if (fieldlevel && !/^https:\/\//i.test(fieldlevel)) fieldlevel = "https://" + fieldlevel.replace(/^http:\/\//i, "");

  // Date de naissance : la famille peut l'ajouter si elle manque ; une fois au dossier, seule la Direction la change.
  const naissance = txt(formData.get("birth_date"), 10);
  let ajoutNaissance = {};
  if (/^(19|20)\d{2}-\d{2}-\d{2}$/.test(naissance) && naissance < new Date().toISOString().slice(0, 10)) {
    const { data: actuelle } = await supabase.from("athlete_details").select("birth_date").eq("profile_id", user.id).maybeSingle();
    if (!actuelle?.birth_date) ajoutNaissance = { birth_date: naissance };
  }

  const donnees = {
    ...ajoutNaissance,
    position: positions(formData),
    throws: txt(formData.get("throws"), 10) || null,
    bats: txt(formData.get("bats"), 10) || null,
    fieldlevel_url: fieldlevel || null,
    guardian_name: txt(formData.get("guardian_name"), 80) || null,
    guardian_phone: txt(formData.get("guardian_phone"), 30) || null,
    // Champ présent seulement quand la joueuse est acceptée : sinon on ne touche pas à ce qui est au dossier.
    ...(formData.has("medical_notes") ? { medical_notes: txt(formData.get("medical_notes"), 500) || null } : {}),
  };

  // RLS : la joueuse ne peut écrire que sa propre fiche.
  await supabase.from("athlete_details").upsert({ profile_id: user.id, ...donnees }, { onConflict: "profile_id" });
  await definirLiens(user.id, liensDuFormulaire(formData));
  if (formData.has("sexe")) await definirSexe(user.id, String(formData.get("sexe")));
  revalidatePath("/membres/moi");
}

const TAILLE_MAX_PHOTO = 5 * 1024 * 1024;

/** Photo de profil : chacune ne peut changer que la sienne. Le fichier est écrasé à chaque envoi. */
export async function changerMaPhoto(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return;

  const photo = formData.get("photo") as File | null;
  if (!photo || photo.size === 0 || photo.size > TAILLE_MAX_PHOTO || !photo.type.startsWith("image/")) return;

  await createAdminClient().storage.from("media").upload(cheminPhotoProfil(user.id), photo, {
    contentType: "image/jpeg",
    upsert: true,
  });
  revalidatePath("/membres/moi");
}

export async function retirerMaPhoto() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return;
  await createAdminClient().storage.from("media").remove([cheminPhotoProfil(user.id)]);
  revalidatePath("/membres/moi");
}
