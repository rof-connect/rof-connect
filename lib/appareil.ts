// Côté navigateur : ce que le téléphone permet, et l'abonnement aux notifications.
import { activerAppareil, clePublique, desactiverAppareil } from "@/app/membres/application/actions";

export type Appareil = { systeme: "iphone" | "android" | "ordinateur"; installee: boolean; notifications: boolean };

export function lireAppareil(): Appareil {
  const ua = navigator.userAgent;
  const iphone = /iPad|iPhone|iPod/.test(ua) || (ua.includes("Macintosh") && navigator.maxTouchPoints > 1);
  return {
    systeme: iphone ? "iphone" : /Android/.test(ua) ? "android" : "ordinateur",
    installee: window.matchMedia("(display-mode: standalone)").matches || (navigator as { standalone?: boolean }).standalone === true,
    notifications: "serviceWorker" in navigator && "PushManager" in window && "Notification" in window,
  };
}

export async function abonnementActuel(): Promise<PushSubscription | null> {
  const enregistrement = await navigator.serviceWorker.getRegistration();
  return (await enregistrement?.pushManager.getSubscription()) ?? null;
}

/** Rattache l'appareil au compte connecté (à la première activation, puis pour le garder à jour). */
export async function rattacher(abonnement: PushSubscription) {
  const { endpoint, keys } = abonnement.toJSON();
  return activerAppareil({ endpoint: endpoint!, keys: { p256dh: keys!.p256dh, auth: keys!.auth } });
}

function octets(base64: string) {
  const texte = atob((base64 + "=".repeat((4 - (base64.length % 4)) % 4)).replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from(texte, (c) => c.charCodeAt(0));
}

/** À appeler directement depuis un clic : l'iPhone refuse la demande de permission autrement. */
export async function activerNotifications(): Promise<"active" | "refuse" | "echec"> {
  const permission = await Notification.requestPermission();
  if (permission !== "granted") return "refuse";
  try {
    await navigator.serviceWorker.register("/sw.js");
    const enregistrement = await navigator.serviceWorker.ready;
    const cle = await clePublique();
    if (!cle) return "echec";
    const abonnement = (await enregistrement.pushManager.getSubscription()) ?? (await enregistrement.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: octets(cle) }));
    return (await rattacher(abonnement)) ? "active" : "echec";
  } catch {
    return "echec";
  }
}

/** Retire cet appareil (bouton « désactiver » et déconnexion). */
export async function couperNotifications() {
  if (!("serviceWorker" in navigator)) return;
  const abonnement = await abonnementActuel();
  if (!abonnement) return;
  await desactiverAppareil(abonnement.endpoint);
  await abonnement.unsubscribe();
}
