"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getResend, EXPEDITEUR } from "@/lib/resend";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://rof-connect.vercel.app";

function courrielReinitialisation(lien: string) {
  return `
<div style="font-family:Arial,sans-serif;background:#05070C;padding:24px">
  <div style="max-width:480px;margin:0 auto;background:#0E1626;border-radius:12px;padding:24px;color:#E7EDF7">
    <div style="color:#7FC4EC;font-size:12px;letter-spacing:2px;text-transform:uppercase;margin-bottom:8px">Royal On Field</div>
    <h1 style="font-size:20px;margin:0 0 12px">Réinitialiser ton mot de passe / Reset your password</h1>
    <p style="margin:0 0 16px">Clique sur le bouton pour choisir un nouveau mot de passe ROF Connect.<br><span style="color:#93A1BC">Click the button to choose a new ROF Connect password.</span></p>
    <p style="margin:0 0 20px"><a href="${lien}" style="display:inline-block;background:#2F7FD0;color:#fff;text-decoration:none;font-weight:bold;padding:12px 22px;border-radius:8px">Choisir un nouveau mot de passe</a></p>
    <p style="font-size:12px;color:#93A1BC">Ce lien est valide pendant une heure. Si tu n'as pas fait cette demande, ignore ce courriel.<br>This link is valid for one hour. If you didn't ask for this, ignore this email.</p>
  </div>
</div>`;
}

export async function demanderReinitialisation(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();

  if (email) {
    let envoye = false;
    try {
      // Le courriel part de ROF Connect (Resend), pas du service de courriel intégré de Supabase,
      // qui est limité à quelques envois par heure et bloque la plupart des adresses.
      const resend = getResend();
      if (resend) {
        const admin = createAdminClient();
        const { data } = await admin.auth.admin.generateLink({ type: "recovery", email });
        const tokenHash = data?.properties?.hashed_token;
        if (tokenHash) {
          const lien = `${SITE_URL}/reinitialiser-mot-de-passe?token_hash=${encodeURIComponent(tokenHash)}&type=recovery`;
          const { error } = await resend.emails.send({
            from: EXPEDITEUR,
            to: [email],
            subject: "Réinitialiser ton mot de passe ROF Connect",
            html: courrielReinitialisation(lien),
          });
          envoye = !error;
        } else {
          // Adresse inconnue : on ne révèle rien.
          envoye = true;
        }
      }
    } catch {
      envoye = false;
    }

    if (!envoye) {
      const supabase = await createClient();
      await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${SITE_URL}/reinitialiser-mot-de-passe`,
      });
    }
  }

  // Toujours rediriger vers la confirmation, que le courriel existe ou non
  // (évite de révéler si une adresse est enregistrée dans le système).
  redirect("/mot-de-passe-oublie/envoye");
}
