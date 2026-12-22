import "server-only";
import { randomUUID } from "node:crypto";
import { createAdminClient } from "@/lib/supabase/admin";
import { getResend, EXPEDITEUR } from "@/lib/resend";
import { messageAccesParent, messageConfirmationParent } from "@/lib/courriel-parent";

const SUFFIXE = "(2e courriel)"; // reconnu par app/membres/layout.tsx : ouvre directement le compte principal
const REPONDRE_A = "royal@lentrepotdubaseball.com";

export type AccesParent = { id: string; email: string };
type Resultat = { ok: boolean; message: string };

const courrielReel = (e: string | null | undefined) => {
  const v = (e ?? "").trim().toLowerCase();
  return /^[^@\s,;<>]+@[^@\s,;<>]+\.[a-z]{2,}$/.test(v) && !v.endsWith(".test") ? v : null;
};

/** Compte principal de la famille et parents déjà ajoutés. */
export async function accesFamille(profileId: string) {
  const admin = createAdminClient();
  const { data: moi } = await admin.from("profiles").select("id, full_name, email, parent_id").eq("id", profileId).maybeSingle();
  if (!moi) return null;
  const racineId = moi.parent_id ?? moi.id;
  const [{ data: racine }, { data: rattaches }] = await Promise.all([
    admin.from("profiles").select("email").eq("id", racineId).maybeSingle(),
    admin.from("profiles").select("id, full_name, email").eq("parent_id", racineId),
  ]);
  const parents: AccesParent[] = (rattaches ?? []).filter((r) => (r.full_name ?? "").endsWith(SUFFIXE)).map((r) => ({ id: r.id, email: r.email ?? "" }));
  return { racineId, nom: (moi.full_name ?? "").trim() || "votre enfant", principal: courrielReel(racine?.email), parents };
}

async function envoyer(to: string, m: { sujet: string; html: string; texte: string }) {
  const resend = getResend();
  if (!resend) return false;
  try {
    const { error } = await resend.emails.send({ from: EXPEDITEUR, to: [to], replyTo: REPONDRE_A, subject: m.sujet, html: m.html, text: m.texte });
    return !error;
  } catch {
    return false;
  }
}

/** Donne à un deuxième parent son propre accès à la famille : il choisit lui-même son mot de passe, le compte principal reçoit une confirmation. */
export async function ajouterParent(profileId: string, courriel: string): Promise<Resultat> {
  const email = courrielReel(courriel);
  if (!email) return { ok: false, message: "Ce courriel n'est pas valide." };
  const fam = await accesFamille(profileId);
  if (!fam) return { ok: false, message: "Joueuse introuvable." };
  if (email === fam.principal || fam.parents.some((p) => p.email.toLowerCase() === email)) return { ok: false, message: "Ce courriel a déjà accès à cette famille." };

  const admin = createAdminClient();
  const { data: existants } = await admin.from("profiles").select("id").eq("email", email).limit(1);
  if (existants?.length) return { ok: false, message: "Ce courriel a déjà un compte ROF Connect ailleurs. Utilise une autre adresse." };

  const nomAcces = `${fam.nom} ${SUFFIXE}`;
  const { data, error } = await admin.auth.admin.createUser({
    email,
    password: randomUUID() + randomUUID(), // jamais communiqué : le parent choisit le sien
    email_confirm: true,
    user_metadata: { full_name: nomAcces },
  });
  if (error || !data.user) return { ok: false, message: "Impossible de créer l'accès : " + (error?.message ?? "erreur inconnue") };
  const { error: erreurProfil } = await admin.from("profiles").update({ full_name: nomAcces, email, parent_id: fam.racineId }).eq("id", data.user.id);
  if (erreurProfil) {
    await admin.auth.admin.deleteUser(data.user.id); // sans rattachement, ce serait un compte vide
    return { ok: false, message: "Impossible de rattacher l'accès à la famille." };
  }

  const envoye = await envoyer(email, messageAccesParent(fam.nom, email));
  if (fam.principal) await envoyer(fam.principal, messageConfirmationParent(fam.nom, email));
  return envoye
    ? { ok: true, message: `Accès créé. Un courriel est parti à ${email}.` }
    : { ok: true, message: "Accès créé, mais le courriel n'est pas parti. Utilise « Renvoyer l'accès »." };
}

export async function renvoyerAcces(profileId: string, parentId: string): Promise<Resultat> {
  const fam = await accesFamille(profileId);
  const parent = fam?.parents.find((p) => p.id === parentId);
  if (!fam || !parent) return { ok: false, message: "Accès introuvable." };
  return (await envoyer(parent.email, messageAccesParent(fam.nom, parent.email)))
    ? { ok: true, message: `Courriel renvoyé à ${parent.email}.` }
    : { ok: false, message: "Le courriel n'est pas parti. Réessaie plus tard." };
}

/** Retire l'accès d'un parent ajouté. Le compte principal et la fiche de la joueuse ne changent pas. */
export async function retirerAcces(profileId: string, parentId: string): Promise<Resultat> {
  const fam = await accesFamille(profileId);
  if (!fam?.parents.some((p) => p.id === parentId)) return { ok: false, message: "Accès introuvable." };
  const { error } = await createAdminClient().auth.admin.deleteUser(parentId);
  return error ? { ok: false, message: "Impossible de retirer l'accès." } : { ok: true, message: "Accès retiré." };
}
