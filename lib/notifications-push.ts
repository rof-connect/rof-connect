import "server-only";
import { createHash } from "node:crypto";
import { after } from "next/server";
import webpush from "web-push";
import { createAdminClient } from "@/lib/supabase/admin";

/**
 * Notifications sur le téléphone (Web Push : iPhone 16.4+ avec l'app ajoutée à l'écran d'accueil, Android, ordinateur).
 * Rangement dans un bucket privé à part, lisible avec la clé serveur seulement (aucune migration) :
 *   cles.json                         → paire de clés d'envoi, créée au premier usage
 *   appareils/<empreinte>__<idCompte> → un abonnement par appareil (empreinte en premier : la recherche porte sur le début du nom)
 */
const BUCKET = "notifications";
const DOSSIER = "appareils";
const SUJET = "https://royalonfield.ca";

export type Abonnement = { endpoint: string; keys: { p256dh: string; auth: string } };
export type Notification = { titre: string; texte: string; url: string };

type Cles = { publicKey: string; privateKey: string };

/** Seuls les services de notification des navigateurs : le serveur ne doit pas envoyer vers une adresse arbitraire. */
export function abonnementValide(a: Abonnement) {
  try {
    const u = new URL(a.endpoint);
    const hote = u.hostname;
    const connu = hote === "web.push.apple.com" || hote.endsWith(".push.apple.com") || hote === "fcm.googleapis.com" || hote === "updates.push.services.mozilla.com" || hote.endsWith(".notify.windows.com");
    return u.protocol === "https:" && connu && a.endpoint.length < 1000 && Boolean(a.keys?.p256dh) && Boolean(a.keys?.auth) && a.keys.p256dh.length < 200 && a.keys.auth.length < 100;
  } catch {
    return false;
  }
}

const bucket = () => createAdminClient().storage.from(BUCKET);
const json = (v: unknown) => new Blob([JSON.stringify(v)], { type: "application/json" });
const empreinte = (endpoint: string) => createHash("sha256").update(endpoint).digest("hex");

async function lire<T>(chemin: string): Promise<T | null> {
  const { data } = await bucket().download(chemin);
  if (!data) return null;
  try {
    return JSON.parse(await data.text()) as T;
  } catch {
    return null;
  }
}

let memoCles: Cles | null = null;

export async function chargerCles(): Promise<Cles> {
  if (memoCles) return memoCles;
  let cles = await lire<Cles>("cles.json");
  if (!cles) {
    await createAdminClient().storage.createBucket(BUCKET, { public: false }); // erreur ignorée : il existe peut-être déjà
    // upsert: false : si une autre requête a créé les clés entre-temps, on garde les siennes.
    await bucket().upload("cles.json", json(webpush.generateVAPIDKeys()), { upsert: false, contentType: "application/json" });
    cles = await lire<Cles>("cles.json");
  }
  if (!cles) throw new Error("Clés de notification indisponibles");
  memoCles = cles;
  return cles;
}

async function fichiers(recherche?: string): Promise<string[]> {
  const noms: string[] = [];
  for (let offset = 0; ; offset += 1000) {
    const { data } = await bucket().list(DOSSIER, { limit: 1000, offset, search: recherche });
    noms.push(...(data ?? []).map((f) => f.name));
    if (!data || data.length < 1000) return noms;
  }
}

/** Un appareil appartient au dernier compte qui l'a activé. */
export async function enregistrerAppareil(userId: string, a: Abonnement) {
  await chargerCles(); // crée aussi le bucket
  const h = empreinte(a.endpoint);
  const nom = `${h}__${userId}.json`;
  const autres = (await fichiers(h)).filter((f) => f !== nom);
  if (autres.length) await bucket().remove(autres.map((f) => `${DOSSIER}/${f}`));
  const { error } = await bucket().upload(`${DOSSIER}/${nom}`, json({ endpoint: a.endpoint, keys: a.keys }), { upsert: true, contentType: "application/json" });
  return !error;
}

export async function retirerAppareil(endpoint: string) {
  const trouves = await fichiers(empreinte(endpoint));
  if (trouves.length) await bucket().remove(trouves.map((f) => `${DOSSIER}/${f}`));
}

/** Les comptes d'une même famille (parent, enfants, 2e courriel) : on change de joueuse sur le même téléphone. */
export async function familles(ids: string[]): Promise<string[]> {
  if (!ids.length) return [];
  const { data } = await createAdminClient().from("profiles").select("id, parent_id");
  const racine = new Map((data ?? []).map((p) => [p.id, p.parent_id ?? p.id]));
  const racines = new Set(ids.map((id) => racine.get(id) ?? id));
  return (data ?? []).filter((p) => racines.has(p.parent_id ?? p.id)).map((p) => p.id);
}

export async function comptesDirection(): Promise<string[]> {
  const { data } = await createAdminClient().from("profiles").select("id").eq("role", "admin");
  return (data ?? []).map((p) => p.id);
}

/** Envoie tout de suite aux appareils de ces comptes. Retourne le nombre d'appareils joints. */
export async function envoyerNotification(userIds: string[], n: Notification): Promise<number> {
  const cibles = new Set(userIds);
  if (!cibles.size) return 0;
  const noms = (await fichiers()).filter((f) => cibles.has(f.slice(f.indexOf("__") + 2, -".json".length)));
  if (!noms.length) return 0;
  const cles = await chargerCles();
  let envoyes = 0;
  for (let i = 0; i < noms.length; i += 20) {
    await Promise.all(
      noms.slice(i, i + 20).map(async (nom) => {
        const a = await lire<Abonnement>(`${DOSSIER}/${nom}`);
        if (!a || !abonnementValide(a)) return;
        try {
          await webpush.sendNotification(a, JSON.stringify(n), {
            vapidDetails: { subject: SUJET, publicKey: cles.publicKey, privateKey: cles.privateKey },
            TTL: 2 * 86400,
            timeout: 5000,
          });
          envoyes++;
        } catch (e) {
          const code = (e as { statusCode?: number }).statusCode;
          console.error("Notification non envoyée", code ?? (e as Error).message);
          if (code === 404 || code === 410) await bucket().remove([`${DOSSIER}/${nom}`]); // appareil désabonné
        }
      }),
    );
  }
  return envoyes;
}

/**
 * Pour les actions : envoie après la réponse (la page n'attend pas) et n'échoue jamais.
 * « cibles » : les joueuses ou membres visés ; leur famille est incluse, sauf celle de l'auteur quand « sauf » est donné.
 */
export function notifierPlusTard(cibles: () => Promise<string[]>, n: Notification, sauf?: string) {
  after(async () => {
    try {
      const ids = (await familles(await cibles())).filter((id) => id !== sauf);
      await envoyerNotification(ids, n);
    } catch (e) {
      console.error("Notifications", (e as Error).message);
    }
  });
}
