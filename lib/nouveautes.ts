import "server-only";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { chargerDocumentsGeneraux } from "@/lib/documents-generaux";

/** L'accueil montre les ajouts des deux dernières semaines. */
const JOURS_NOUVEAUTE = 14;

/** Date de mise en ligne des sections ajoutées à l'application : elles sortent des nouveautés 14 jours après. */
export const MISES_EN_LIGNE = {
  presentation: "2026-12-30",
  northProspect: "2026-12-30",
  programmeBras: "2026-12-22",
};

export function estRecent(date: string | null | undefined) {
  return date ? Date.now() - new Date(date).getTime() < JOURS_NOUVEAUTE * 86400000 : false;
}

export type IconeNouveaute = "document" | "tests" | "presentation" | "northProspect" | "bras";
export type Nouveaute = { cle: string; titre: string; href: string; date: string; icone: IconeNouveaute; fichier?: boolean };

/** Documents récents que la personne a le droit de voir (académie et ses équipes), avec un lien qui les ouvre. */
export async function documentsRecents(teamIds: string[], estStaff: boolean, statutMax: number): Promise<Nouveaute[]> {
  const supabase = await createClient();
  const depuis = new Date(Date.now() - JOURS_NOUVEAUTE * 86400000).toISOString();
  const [generaux, { data: equipe }] = await Promise.all([
    chargerDocumentsGeneraux(),
    teamIds.length
      ? supabase.from("contents").select("id, title, body, created_at").in("team_id", teamIds).eq("kind", "document").gte("created_at", depuis).order("created_at", { ascending: false }).limit(6)
      : { data: [] as { id: string; title: string; body: unknown; created_at: string }[] },
  ]);

  const documents = [
    // Même règle que la page Documents : une joueuse « Prospect » ne voit que les documents ouverts à tous.
    ...generaux
      .filter((d) => estRecent(d.ajoute_le) && (estStaff || statutMax >= (d.min_status ?? 2)))
      .map((d) => ({ cle: d.id, titre: d.titre, chemin: d.path, date: d.ajoute_le! })),
    ...(equipe ?? []).map((d) => ({ cle: d.id, titre: d.title, chemin: (d.body as { fichier_path?: string } | null)?.fichier_path ?? "", date: d.created_at })),
  ];

  const stockage = createAdminClient().storage.from("media");
  return Promise.all(
    documents.map(async ({ chemin, ...d }) => {
      const url = chemin ? (await stockage.createSignedUrl(chemin, 60 * 60 * 6)).data?.signedUrl : undefined;
      return { ...d, href: url ?? "/membres/documents", icone: "document" as const, fichier: Boolean(url) };
    }),
  );
}
