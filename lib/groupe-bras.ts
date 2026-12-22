import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";
import { chargerStatutsJoueuses, statutEffectif, statutSelonNaissance, STATUTS } from "@/lib/statuts";
import { chargerSportsJoueuses, sportPourAge } from "@/lib/sport-joueuses";
import { groupeSelonStatut, type GroupeBras } from "@/lib/programme-bras";

/**
 * Groupe d'âge d'une joueuse pour le programme de bras : son statut (12U, 15U…), sinon sa date de naissance (Prospect).
 * null si l'âge est inconnu : les deux groupes sont alors affichés.
 */
export async function groupeBrasDe(profileId: string): Promise<GroupeBras | null> {
  const admin = createAdminClient();
  const [statuts, { data: liens }] = await Promise.all([
    chargerStatutsJoueuses(),
    admin.from("team_members").select("status_id, teams (sport)").eq("profile_id", profileId).eq("role_in_team", "athlete"),
  ]);
  const id = statutEffectif(profileId, statuts, (liens ?? []).map((l) => l.status_id));
  const parStatut = groupeSelonStatut(STATUTS.find((s) => s.id === id)?.nom);
  if (parStatut) return parStatut;

  const [{ data: fiche }, sports] = await Promise.all([
    admin.from("athlete_details").select("birth_date").eq("profile_id", profileId).maybeSingle(),
    chargerSportsJoueuses(),
  ]);
  const sportsEquipes = (liens ?? []).map((l) => (Array.isArray(l.teams) ? l.teams[0] : l.teams)?.sport ?? "").filter(Boolean);
  return groupeSelonStatut(statutSelonNaissance(fiche?.birth_date, sportPourAge(profileId, sports, sportsEquipes))?.nom);
}
