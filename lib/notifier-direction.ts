import "server-only";
import { getResend, EXPEDITEUR } from "@/lib/resend";

// Destinataires des alertes à la Direction. Remplaçable par la variable COURRIEL_DIRECTION.
const DESTINATAIRES = (process.env.COURRIEL_DIRECTION || process.env.COURRIEL_SONDAGES || "royal@lentrepotdubaseball.com,peco1@icloud.com")
  .split(",")
  .map((e) => e.trim())
  .filter(Boolean);

export const echapper = (s: unknown) =>
  String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

/**
 * Envoie un courriel à la Direction. Ne lève jamais d'erreur : une alerte ratée ne doit pas bloquer l'action.
 * Retourne true si le courriel est parti. `repondreA` : « Répondre » écrit directement à la famille.
 */
export async function envoyerADirection(sujet: string, html: string, repondreA?: string): Promise<boolean> {
  try {
    const resend = getResend();
    if (!resend) return false;
    const { error } = await resend.emails.send({ from: EXPEDITEUR, to: DESTINATAIRES, subject: sujet, html, ...(repondreA ? { replyTo: repondreA } : {}) });
    if (error) console.error("notification direction", error);
    return !error;
  } catch (e) {
    console.error("notification direction", e);
    return false;
  }
}
