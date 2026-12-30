import "server-only";
import { cache } from "react";
import { createClient } from "@/lib/supabase/server";

/**
 * Utilisateur de la page en cours, pour l'AFFICHAGE. Le jeton de session est vérifié sur place (signature ES256) :
 * aucun aller-retour vers Supabase à chaque page, et une seule lecture par requête.
 * Les actions qui écrivent gardent `supabase.auth.getUser()`, qui confirme auprès de Supabase.
 */
export const utilisateurCourant = cache(async () => {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const jeton = data?.claims;
  return jeton ? { id: jeton.sub, email: typeof jeton.email === "string" ? jeton.email : undefined } : null;
});
