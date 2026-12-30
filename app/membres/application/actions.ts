"use server";

import { createClient } from "@/lib/supabase/server";
import { abonnementValide, chargerCles, enregistrerAppareil, envoyerNotification, retirerAppareil, type Abonnement } from "@/lib/notifications-push";

async function compte() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user?.id ?? null;
}

export async function clePublique(): Promise<string | null> {
  if (!(await compte())) return null;
  return (await chargerCles()).publicKey;
}

export async function activerAppareil(a: Abonnement): Promise<boolean> {
  const id = await compte();
  if (!id || !abonnementValide(a)) return false;
  return enregistrerAppareil(id, a);
}

export async function desactiverAppareil(endpoint: string): Promise<void> {
  if (!(await compte())) return;
  await retirerAppareil(String(endpoint));
}

/** Notification d'essai, vers les appareils du compte connecté seulement. */
export async function essayerNotification(): Promise<number> {
  const id = await compte();
  if (!id) return 0;
  return envoyerNotification([id], { titre: "ROF Connect", texte: "Les notifications fonctionnent. EARN THE CROWN.", url: "/membres/application" });
}
