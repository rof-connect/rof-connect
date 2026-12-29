import type { SupabaseClient } from "@supabase/supabase-js";

export type CleTest = "t_5_10_5" | "t_60_pieds" | "exit_velo" | "pull_down" | "pop_time" | "rapide" | "changement";
export type Categorie = "14U" | "16U" | "18U";
export type Resultat = { test: CleTest; valeur: number; date_test: string; categorie: Categorie };

export type DefTest = { cle: CleTest; nom: string; nomEn: string; unite: "s" | "mph"; dec: number; plusBas?: boolean };

export const CATEGORIES: Categorie[] = ["14U", "16U", "18U"];

export const TESTS: DefTest[] = [
  { cle: "t_5_10_5", nom: "5-10-5", nomEn: "5-10-5", unite: "s", dec: 2, plusBas: true },
  { cle: "t_60_pieds", nom: "60 pieds", nomEn: "60-foot sprint", unite: "s", dec: 2, plusBas: true },
  { cle: "exit_velo", nom: "Exit velo", nomEn: "Exit velo", unite: "mph", dec: 1 },
  { cle: "pull_down", nom: "Pull down", nomEn: "Pull down", unite: "mph", dec: 1 },
  { cle: "pop_time", nom: "Pop time", nomEn: "Pop time", unite: "s", dec: 2, plusBas: true },
  { cle: "rapide", nom: "Balle rapide", nomEn: "Fastball", unite: "mph", dec: 1 },
  { cle: "changement", nom: "Changement de vitesse", nomEn: "Changeup", unite: "mph", dec: 1 },
];

/** Repères [Standard, Élite]. Mêmes valeurs que l'onglet « Grille » du fichier Excel. */
export const REPERES: Record<Categorie, Partial<Record<CleTest, [number, number]>>> = {
  "14U": { t_5_10_5: [6.05, 5.49], t_60_pieds: [3.5, 3.2], exit_velo: [55, 63], pull_down: [52, 60], pop_time: [2.1, 1.9], rapide: [53, 58] },
  "16U": { t_5_10_5: [5.6, 5.04], t_60_pieds: [3.26, 2.98], exit_velo: [60, 68], pull_down: [57, 63], pop_time: [2.0, 1.85], rapide: [55, 62] },
  "18U": { t_5_10_5: [5.6, 5.04], t_60_pieds: [3.26, 2.98], exit_velo: [65, 72], pull_down: [60, 66], pop_time: [1.9, 1.8], rapide: [59, 68] },
};

/**
 * Résultats d'une joueuse, du plus ancien au plus récent. Le client doit avoir le droit de les lire :
 * la base ne les donne qu'à la joueuse et à la Direction. `null` si la lecture est impossible.
 */
export async function chargerTests(client: SupabaseClient, profileId: string): Promise<Resultat[] | null> {
  const { data, error } = await client
    .from("tests_physiques")
    .select("test, valeur, date_test, categorie")
    .eq("player_id", profileId)
    .order("date_test", { ascending: true });
  if (error) return null;
  return (data ?? []).map((r) => ({ ...r, valeur: Number(r.valeur) })) as Resultat[];
}
