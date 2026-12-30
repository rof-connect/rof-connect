"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { envoyerADirection, echapper } from "@/lib/notifier-direction";
import { definirSportJoueuse } from "@/lib/sport-joueuses";
import { definirSexe } from "@/lib/sexe-joueurs";
import { nomSuspect, piegeRempli, sansLien } from "@/lib/anti-pourriel";
import { COOKIE_CARTE, preparerCarte } from "@/lib/carte-inscription";
import { getDictionnaire } from "@/lib/i18n/server";

const NOM_INVALIDE = "Le nom contient des caractères ou un lien non permis. Écris seulement le prénom et le nom.";

/** Problème à corriger, avec l'étape du formulaire (0, 1 ou 2) où se trouve le champ. */
export type ErreurInscription = { erreur: string; etape: number };

export async function inscrireAthlete(formData: FormData): Promise<ErreurInscription | undefined> {
  const { locale } = await getDictionnaire();
  const erreur = (fr: string, en: string, etape = 0): ErreurInscription => ({ erreur: locale === "en" ? en : fr, etape });
  const fullName = String(formData.get("full_name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const birthDate = String(formData.get("birth_date") ?? "");
  const position = [formData.get("position"), formData.get("position2"), formData.get("position3")]
    .map((v) => String(v ?? "").trim().replace(/,/g, " ").slice(0, 40))
    .filter(Boolean)
    .filter((p, n, a) => a.indexOf(p) === n)
    .join(", ");
  const throwsHand = String(formData.get("throws") ?? "").trim();
  const bats = String(formData.get("bats") ?? "").trim();
  const guardianName = String(formData.get("guardian_name") ?? "").trim();
  const guardianPhone = String(formData.get("guardian_phone") ?? "").trim();
  const guardianEmail = String(formData.get("guardian_email") ?? "").trim();
  const photoConsent = formData.get("photo_consent") === "on";
  const sport = String(formData.get("sport") ?? "") === "baseball" ? "baseball" : String(formData.get("sport") ?? "") === "softball" ? "softball" : "";

  // Robot : on fait comme si tout avait fonctionné, sans créer de compte ni envoyer de courriel.
  if (piegeRempli(formData)) redirect("/inscription/confirmation");

  if (!fullName || !email || !password) {
    return erreur("Complète au minimum le nom, le courriel et le mot de passe.", "Fill in at least the name, email and password.");
  }
  if (nomSuspect(fullName) || nomSuspect(guardianName)) {
    return erreur(NOM_INVALIDE, "The name contains characters or a link that are not allowed. Enter only the first and last name.", nomSuspect(fullName) ? 0 : 2);
  }

  const supabase = await createClient();
  const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { full_name: fullName } },
  });

  if (signUpError || !signUpData.user) {
    return erreur(signUpError?.message ?? "Impossible de créer le compte.", signUpError?.message ?? "The account could not be created.");
  }

  if (signUpData.user!.identities?.length === 0) {
    return erreur(
      `Ce courriel a déjà un compte. Connecte-toi, puis utilise « Ajouter ${sport === "softball" ? "une autre joueuse" : "un autre enfant"} » sur la page d'accueil pour inscrire ${sport === "softball" ? "une joueuse" : "un enfant"} de plus (ou « Mot de passe oublié » si tu ne te souviens plus du mot de passe).`,
      "This email already has an account. Log in, then use “Add another player” on the home page to register one more player (or “Forgot password” if you no longer remember it).",
    );
  }

  const admin = createAdminClient();
  const profileId = signUpData.user!.id;

  const { error: athleteDetailsError } = await admin.from("athlete_details").insert({
    profile_id: profileId,
    birth_date: birthDate || null,
    position: position || null,
    throws: throwsHand || null,
    bats: bats || null,
    guardian_name: guardianName || null,
    guardian_phone: guardianPhone || null,
    guardian_email: guardianEmail || null,
    photo_consent: photoConsent,
  });

  if (athleteDetailsError) {
    return erreur("Compte créé, mais la fiche n'a pas pu être complétée. Contacte un entraîneur.", "Account created, but the player profile could not be completed. Contact a coach.");
  }

  if (sport) await definirSportJoueuse(profileId, sport); // sport choisi à l'inscription : la Direction peut le changer
  if (sport === "baseball") await definirSexe(profileId, String(formData.get("sexe") ?? ""));

  const ligne = (label: string, valeur: string) =>
    valeur ? `<tr><td style="padding:3px 14px 3px 0;color:#666">${label}</td><td style="padding:3px 0"><b>${echapper(valeur)}</b></td></tr>` : "";
  await envoyerADirection(
    `Nouvelle inscription : ${sansLien(fullName)}`,
    `<div style="font-family:Arial,sans-serif;color:#111;max-width:560px;line-height:1.5">` +
      `<div style="background:#000;color:#fff;padding:16px 20px"><div style="color:#D9B44A;font-size:12px;letter-spacing:2px">ROF CONNECT · NOUVELLE INSCRIPTION</div>` +
      `<div style="font-size:19px;font-weight:bold;margin-top:4px">${echapper(fullName)}</div></div>` +
      `<div style="padding:16px 20px;border:1px solid #ddd;border-top:0"><table style="border-collapse:collapse;font-size:14px">` +
      ligne("Statut", "Prospect — à activer dans Direction") +
      ligne("Sport", sport === "baseball" ? "Baseball" : sport === "softball" ? "Softball" : "") +
      ligne("Courriel", email) +
      ligne("Naissance", birthDate) +
      ligne("Positions", position) +
      ligne("Parent / tuteur", guardianName) +
      ligne("Téléphone", guardianPhone) +
      ligne("Courriel du parent", guardianEmail) +
      `</table></div></div>`,
  );

  (await cookies()).set(COOKIE_CARTE, preparerCarte(fullName, sport, position), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 15 * 60,
    path: "/inscription",
  });
  redirect("/inscription/confirmation");
}

export async function inscrireEntraineur(formData: FormData) {
  const fullName = String(formData.get("full_name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (piegeRempli(formData)) redirect("/inscription/confirmation?type=entraineur");

  if (!fullName || !email || !password) {
    redirect(
      "/inscription?type=entraineur&erreur=" + encodeURIComponent("Complète le nom, le courriel et le mot de passe."),
    );
  }
  if (nomSuspect(fullName)) {
    redirect("/inscription?type=entraineur&erreur=" + encodeURIComponent(NOM_INVALIDE));
  }

  const supabase = await createClient();
  const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { full_name: fullName } },
  });

  if (signUpError || !signUpData.user) {
    redirect("/inscription?type=entraineur&erreur=" + encodeURIComponent(signUpError?.message ?? "Impossible de créer le compte."));
  }

  if (signUpData.user!.identities?.length === 0) {
    redirect("/inscription?type=entraineur&erreur=" + encodeURIComponent("Ce courriel a déjà un compte. Connecte-toi, ou utilise « Mot de passe oublié » si tu ne te souviens plus du mot de passe."));
  }

  const admin = createAdminClient();
  await admin.from("profiles").update({ role: "coach", full_name: fullName }).eq("id", signUpData.user!.id);

  await envoyerADirection(
    `Nouvelle inscription entraîneur : ${sansLien(fullName)}`,
    `<p style="font-family:Arial,sans-serif"><b>${echapper(fullName)}</b> (${echapper(email)}) s'est inscrit·e comme entraîneur. À assigner à une équipe dans Direction.</p>`,
  );

  redirect("/inscription/confirmation?type=entraineur");
}
