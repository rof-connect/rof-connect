"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { chargerDocumentsGeneraux, enregistrerDocumentsGeneraux } from "@/lib/documents-generaux";

const TAILLE_MAX_PDF = 20 * 1024 * 1024; // 20 Mo

export async function ajouterDocument(formData: FormData) {
  const teamId = String(formData.get("team_id") ?? "");
  const titre = String(formData.get("titre") ?? "").trim();
  const minStatus = Number(formData.get("min_status") ?? 1);
  const fichier = formData.get("fichier") as File | null;
  const individuel = formData.get("destination") === "joueuses";
  const demandes = formData.getAll("destinataires").map(String).filter(Boolean);

  if (!teamId || !titre || !fichier || fichier.size === 0) return;
  if (fichier.size > TAILLE_MAX_PDF) return;
  if (fichier.type && fichier.type !== "application/pdf") return;

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return;

  // Vérifie que l'utilisateur est bien staff de cette équipe (RLS de team_members).
  const { data: staff } = await supabase
    .from("team_members")
    .select("role_in_team")
    .eq("team_id", teamId)
    .eq("profile_id", user.id)
    .eq("role_in_team", "coach")
    .maybeSingle();
  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single();
  if (!staff && profile?.role !== "admin") return;

  const admin = createAdminClient();

  // Partage individuel : seules des joueuses de cette équipe peuvent être destinataires.
  let recipientIds: string[] | null = null;
  if (individuel) {
    const { data: membres } = await admin
      .from("team_members")
      .select("profile_id")
      .eq("team_id", teamId)
      .eq("role_in_team", "athlete")
      .in("profile_id", demandes.length ? demandes : ["00000000-0000-0000-0000-000000000000"]);
    recipientIds = (membres ?? []).map((m) => m.profile_id);
    if (recipientIds.length === 0) return;
  }

  const cheminFichier = `docs/${teamId}/${crypto.randomUUID()}.pdf`;
  const { error: uploadError } = await admin.storage.from("media").upload(cheminFichier, fichier, {
    contentType: "application/pdf",
  });
  if (uploadError) return;

  await admin.from("contents").insert({
    team_id: teamId,
    kind: "document",
    min_status: recipientIds ? 1 : minStatus,
    recipient_ids: recipientIds,
    title: titre,
    created_by: user.id,
    body: { fichier_path: cheminFichier, fichier_nom: fichier.name },
  });

  revalidatePath("/membres/documents");
}

/** Document pour toute l'académie (Direction seulement). Par défaut : tout le monde sauf les Prospect. */
export async function ajouterDocumentGeneral(formData: FormData) {
  const titre = String(formData.get("titre") ?? "").trim();
  const minStatus = Number(formData.get("min_status") ?? 2) === 1 ? 1 : 2;
  const fichier = formData.get("fichier") as File | null;
  if (!titre || !fichier || fichier.size === 0) return;
  if (fichier.size > TAILLE_MAX_PDF) return;
  if (fichier.type && fichier.type !== "application/pdf") return;

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return;
  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single();
  if (profile?.role !== "admin") return;

  const admin = createAdminClient();
  const chemin = `docs/generaux/${crypto.randomUUID()}.pdf`;
  const { error } = await admin.storage.from("media").upload(chemin, fichier, { contentType: "application/pdf" });
  if (error) return;

  const liste = await chargerDocumentsGeneraux();
  liste.unshift({ id: crypto.randomUUID(), titre, path: chemin, nom: fichier.name, min_status: minStatus, ajoute_le: new Date().toISOString() });
  await enregistrerDocumentsGeneraux(liste);
  revalidatePath("/membres/documents");
}

export async function supprimerDocumentGeneral(formData: FormData) {
  const id = String(formData.get("content_id") ?? "");
  if (!id) return;

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return;
  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single();
  if (profile?.role !== "admin") return;

  const liste = await chargerDocumentsGeneraux();
  const cible = liste.find((d) => d.id === id);
  if (!cible) return;
  await enregistrerDocumentsGeneraux(liste.filter((d) => d.id !== id));
  await createAdminClient().storage.from("media").remove([cible.path]);
  revalidatePath("/membres/documents");
}

export async function supprimerDocument(formData: FormData) {
  const contentId = String(formData.get("content_id") ?? "");
  const fichierPath = String(formData.get("fichier_path") ?? "");
  if (!contentId) return;

  const supabase = await createClient();
  const { error } = await supabase.from("contents").delete().eq("id", contentId);
  if (error) return;

  if (fichierPath) {
    const admin = createAdminClient();
    await admin.storage.from("media").remove([fichierPath]);
  }

  revalidatePath("/membres/documents");
}
