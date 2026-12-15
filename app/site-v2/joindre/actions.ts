"use server";

import { envoyerADirection, echapper } from "@/lib/notifier-direction";
import { nomSuspect, piegeRempli, sansLien } from "@/lib/anti-pourriel";

export type EtatEvaluation = { ok: boolean; erreur: string | null; valeurs?: Record<string, string> };

const MOIS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
const champ = (f: FormData, nom: string, max: number) => String(f.get(nom) ?? "").trim().slice(0, max);

/**
 * Demande d'évaluation envoyée depuis la page « Joindre le Royal ».
 * Rien n'est conservé dans une base : la demande part par courriel à la Direction (« Répondre » écrit à la famille).
 */
export async function demanderEvaluation(_prev: EtatEvaluation, f: FormData): Promise<EtatEvaluation> {
  // Champ piège invisible : un robot le remplit, une personne non.
  if (piegeRempli(f)) return { ok: true, erreur: null };

  const valeurs = {
    parent: champ(f, "parent", 80),
    courriel: champ(f, "courriel", 120).toLowerCase(),
    telephone: champ(f, "telephone", 30),
    athlete: champ(f, "athlete", 60),
    annee: champ(f, "annee", 4),
    mois: champ(f, "mois", 2),
    sport: champ(f, "sport", 10) === "baseball" ? "baseball" : "softball",
    niveau: champ(f, "niveau", 80),
    message: champ(f, "message", 600),
  };
  const erreur = (e: string): EtatEvaluation => ({ ok: false, erreur: e, valeurs });

  if (!valeurs.parent || !valeurs.courriel || !valeurs.athlete) return erreur("Complète le nom du parent, le courriel et le prénom de l'athlète.");
  if (nomSuspect(valeurs.parent) || nomSuspect(valeurs.athlete, 60)) return erreur("Le nom contient des caractères ou un lien non permis. Écris seulement le prénom et le nom.");
  if (!/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]{2,}$/.test(valeurs.courriel)) return erreur("Ce courriel ne semble pas valide.");
  if (valeurs.telephone && !/^[0-9+().\s-]{7,30}$/.test(valeurs.telephone)) return erreur("Ce numéro de téléphone ne semble pas valide.");
  const annee = Number(valeurs.annee);
  const mois = Number(valeurs.mois);
  if (!(annee >= 1990 && annee <= new Date().getFullYear()) || !(mois >= 1 && mois <= 12)) return erreur("Choisis le mois et l'année de naissance.");
  if (f.get("consentement") !== "on") return erreur("Coche la case pour confirmer que tu es le parent ou le tuteur, ou que tu as son autorisation.");

  const sport = valeurs.sport === "baseball" ? "baseball" : "softball";
  const ligne = (t: string, v: string) => (v ? `<tr><td style="padding:4px 12px 4px 0;color:#6B7893">${t}</td><td style="padding:4px 0"><b>${echapper(v)}</b></td></tr>` : "");
  const html = `
    <div style="font-family:Arial,sans-serif;font-size:15px;color:#0B0B0F">
      <p>Nouvelle demande d'évaluation reçue par le site public. Pour répondre à la famille, clique sur « Répondre ».</p>
      <table style="border-collapse:collapse">
        ${ligne("Sport", sport)}
        ${ligne("Athlète", valeurs.athlete)}
        ${ligne("Naissance", `${MOIS[mois - 1]} ${annee}`)}
        ${ligne("Équipe ou niveau actuel", valeurs.niveau)}
        ${ligne("Parent ou tuteur", valeurs.parent)}
        ${ligne("Courriel", valeurs.courriel)}
        ${ligne("Téléphone", valeurs.telephone)}
      </table>
      ${valeurs.message ? `<p style="margin-top:12px"><span style="color:#6B7893">Message</span><br>${echapper(sansLien(valeurs.message).slice(0, 600))}</p>` : ""}
    </div>`;

  const parti = await envoyerADirection(`Demande d'évaluation (${sport}) — ${sansLien(valeurs.athlete)}`, html, valeurs.courriel);
  if (!parti) return erreur("Ta demande n'a pas pu être envoyée. Réessaie dans un instant ou écris-nous à royal@lentrepotdubaseball.com.");
  return { ok: true, erreur: null };
}
