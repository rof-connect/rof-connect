import "server-only";
import { Resend } from "resend";

export const EXPEDITEUR = "ROF Connect <notifications@rofconnect.lentrepotdubaseball.com>";

let client: Resend | null = null;

export function getResend() {
  if (!process.env.RESEND_API_KEY) return null;
  if (!client) client = new Resend(process.env.RESEND_API_KEY);
  return client;
}

export async function envoyerCourriel(destinataires: string[], sujet: string, html: string) {
  const resend = getResend();
  if (!resend || destinataires.length === 0) return;
  try {
    // Un courriel par adresse : les familles ne voient pas les adresses des autres. Resend accepte 100 courriels par lot.
    const uniques = [...new Set(destinataires.map((d) => d.trim().toLowerCase()))];
    for (let i = 0; i < uniques.length; i += 100) {
      await resend.batch.send(uniques.slice(i, i + 100).map((to) => ({ from: EXPEDITEUR, to: [to], subject: sujet, html })));
    }
  } catch {
    // Un échec d'envoi de courriel ne doit jamais faire échouer l'action principale.
  }
}
