import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";
import { getResend, EXPEDITEUR } from "@/lib/resend";
import { ageSelonCharte } from "@/lib/age-charte";
import { chargerSportsJoueuses } from "@/lib/sport-joueuses";
import { equipeSelonStatut, messageSeance, seanceActive } from "@/lib/seance-23-dec";

const FICHIER = "courriels-acceptation.json"; // bucket privé « media » : { idJoueuse: date d'envoi }
const REPONDRE_A = "royal@lentrepotdubaseball.com";
const SITE = "https://royalonfield.ca";

const echapper = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

// Les profils « enfant » sans courriel portent une adresse interne en .test : jamais utilisée pour écrire.
const courrielReel = (e: string | null | undefined) => {
  const v = (e ?? "").trim().toLowerCase();
  return /^[^@\s,;<>]+@[^@\s,;<>]+\.[a-z]{2,}$/.test(v) && !v.endsWith(".test") ? v : null;
};

/** Message envoyé à la famille quand la Direction accepte une inscription. */
export function messageAcceptation(nom: string, statut: string) {
  const sujet = `Bienvenue au Royal On Field : inscription de ${nom} acceptée`;
  const paragraphes = [
    "Bonjour,",
    `Bonne nouvelle : l'inscription de ${nom} au Royal On Field est acceptée, dans la catégorie ${statut}.`,
    "L'horaire, les messages et les documents passent par l'application ROF Connect.",
    "Merci et à bientôt,",
  ];
  const signature = ["Nicholas Di Peco", "Directeur Excellence, Royal On Field", "EARN THE CROWN."];
  const texte = [
    paragraphes[0],
    paragraphes[1],
    paragraphes[2],
    `Ouvrir ROF Connect : ${SITE}/connexion\nPremière connexion ou mot de passe oublié : ${SITE}/mot-de-passe-oublie`,
    paragraphes[3],
    signature.join("\n"),
  ].join("\n\n");

  const p = (t: string) => `<p style="margin:0 0 12px;color:#E7EDF7">${t}</p>`;
  const lien = (url: string, t: string) => `<a href="${url}" style="color:#7FC4EC">${t}</a>`;
  const html =
    `<div style="font-family:Arial,sans-serif;background:#05070C;padding:24px"><div style="max-width:480px;margin:0 auto;background:#0E1626;border-radius:12px;padding:24px;color:#E7EDF7">` +
    `<div style="color:#7FC4EC;font-size:12px;letter-spacing:2px;text-transform:uppercase;margin-bottom:8px">Royal On Field</div>` +
    p(paragraphes[0]) +
    p(echapper(paragraphes[1])) +
    p(paragraphes[2]) +
    p(lien(`${SITE}/connexion`, "Ouvrir ROF Connect")) +
    p(lien(`${SITE}/mot-de-passe-oublie`, "Première connexion ou mot de passe oublié")) +
    p(paragraphes[3]) +
    p(signature.join("<br>")) +
    `</div></div>`;

  return { sujet, texte, html };
}

async function chargerEnvois(): Promise<Record<string, string>> {
  const { data } = await createAdminClient().storage.from("media").download(FICHIER);
  if (!data) return {};
  try {
    const obj = JSON.parse(await data.text());
    return obj && typeof obj === "object" ? obj : {};
  } catch {
    return {};
  }
}

/** Adresses de la famille : le courriel du profil, du parent, du compte principal et des 2e accès. */
async function adressesFamille(profileId: string) {
  const admin = createAdminClient();
  const [{ data: moi }, { data: fiche }] = await Promise.all([
    admin.from("profiles").select("full_name, email, parent_id").eq("id", profileId).maybeSingle(),
    admin.from("athlete_details").select("guardian_email").eq("profile_id", profileId).maybeSingle(),
  ]);
  if (!moi) return null;
  const racine = moi.parent_id ?? profileId;
  const { data: comptes } = await admin.from("profiles").select("full_name, email, parent_id").or(`id.eq.${racine},parent_id.eq.${racine}`);
  // Les frères et soeurs rattachés au même compte sont écartés : seuls le compte principal et les 2e accès comptent.
  const autres = (comptes ?? []).filter((c) => !c.parent_id || (c.full_name ?? "").endsWith("(2e courriel)"));
  const adresses = [moi.email, fiche?.guardian_email, ...autres.map((c) => c.email)].map(courrielReel).filter((e): e is string => !!e);
  return { nom: (moi.full_name ?? "").trim() || "votre enfant", adresses: [...new Set(adresses)] };
}

/**
 * Jusqu'au 23 décembre : un joueur de baseball de 12U et moins qui vient d'être accepté est placé dans l'équipe de son âge,
 * ce qui l'ajoute à l'agenda de la séance. Retourne le nom de l'équipe, ou null si la séance ne le concerne pas.
 */
async function placerPourSeance(profileId: string, statusId: number): Promise<string | null> {
  if (!seanceActive() || statusId > 5) return null;
  const sports = await chargerSportsJoueuses();
  if (sports[profileId] !== "baseball") return null;
  const admin = createAdminClient();

  let age: number | null = null;
  if (statusId === 2) {
    const { data: fiche } = await admin.from("athlete_details").select("birth_date").eq("profile_id", profileId).maybeSingle();
    const m = /^(\d{4})-(\d{2})-/.exec(fiche?.birth_date ?? "");
    if (!m) return null; // 9U sans date de naissance : on ne devine pas entre 8U et 9U
    age = ageSelonCharte(Number(m[1]), Number(m[2]), "baseball").age;
  }
  const equipe = equipeSelonStatut(statusId, age);
  if (!equipe) return null;

  const { data: t } = await admin.from("teams").select("id").eq("name", equipe).eq("sport", "baseball").eq("archived", false).maybeSingle();
  if (!t) return null;
  const { data: deja } = await admin.from("team_members").select("id").eq("team_id", t.id).eq("profile_id", profileId).eq("role_in_team", "athlete").maybeSingle();
  if (!deja) await admin.from("team_members").insert({ team_id: t.id, profile_id: profileId, role_in_team: "athlete", status_id: statusId });
  return equipe;
}

/**
 * Écrit à la famille la première fois qu'une joueuse ou un joueur quitte le statut Prospect.
 * Un seul envoi par personne, même si le statut est remis à Prospect puis accepté de nouveau.
 * Ne lève jamais d'erreur : un courriel raté ne doit pas empêcher le changement de statut.
 */
export async function annoncerAcceptation(profileId: string, statut: { id: number; nom: string }) {
  try {
    const resend = getResend();
    if (!resend) return;
    const envois = await chargerEnvois();
    if (envois[profileId]) return;
    const famille = await adressesFamille(profileId);
    if (!famille || famille.adresses.length === 0) return;

    // Avant le 23 décembre, un joueur de baseball de 12U et moins reçoit l'horaire de la séance avec sa bienvenue.
    const equipeSeance = await placerPourSeance(profileId, statut.id);
    const seance = equipeSeance ? messageSeance([{ nom: famille.nom, equipe: equipeSeance }], { nom: famille.nom, statut: statut.nom }) : null;
    const { sujet, texte, html } = seance ?? messageAcceptation(famille.nom, statut.nom);
    // Un courriel par adresse : les destinataires ne voient pas les adresses des autres.
    const { error } = await resend.batch.send(
      famille.adresses.map((to) => ({ from: EXPEDITEUR, to: [to], replyTo: REPONDRE_A, subject: sujet, html, text: texte })),
    );
    if (error) {
      console.error("courriel d'acceptation", error);
      return;
    }
    // Relu juste avant d'écrire, pour ne pas effacer un envoi fait entre-temps.
    const aJour = await chargerEnvois();
    aJour[profileId] = new Date().toISOString();
    await createAdminClient()
      .storage.from("media")
      .upload(FICHIER, new Blob([JSON.stringify(aJour)], { type: "application/json" }), { upsert: true, contentType: "application/json" });
  } catch (e) {
    console.error("courriel d'acceptation", e);
  }
}
