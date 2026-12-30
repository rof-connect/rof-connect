import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { utilisateurCourant } from "@/lib/supabase/session";
import { getLocale } from "@/lib/i18n/server";
import { chargerSportsJoueuses, sportEffectif } from "@/lib/sport-joueuses";
import { chargerStatutsJoueuses } from "@/lib/statuts";
import { CATEGORIES, categorieDe, diaposPresentation, estCategorie } from "@/lib/presentations-saison";
import { Diaporama } from "@/components/membres/Diaporama";
import { bouton } from "@/components/ui/boutons";

// Calendrier public 2027 (une case par équipe). Offert en 14U et 16U+ seulement : il place les pratiques de semaine le jeudi,
// alors que les présentations 10U et 12U annoncent le mardi.
const CALENDRIER_2027 = "https://claude.ai/artifact/G7mQHJKKGWMNJVXPCzmRqu";

export async function generateMetadata() {
  return { title: `${(await getLocale()) === "en" ? "2027 season" : "Saison 2027"} · ROF Connect` };
}

export default async function SaisonPage({ searchParams }: { searchParams: Promise<{ c?: string | string[] }> }) {
  const supabase = await createClient();
  const user = await utilisateurCourant();
  if (!user) redirect("/connexion");

  const [{ data: profile }, { data: memberships }, sports, locale, { c }] = await Promise.all([
    supabase.from("profiles").select("role").eq("id", user.id).single(),
    supabase.from("team_members").select("status_id, role_in_team, teams!inner (sport)").eq("profile_id", user.id).eq("teams.archived", false),
    chargerSportsJoueuses(),
    getLocale(),
    searchParams,
  ]);
  // Présentations du programme de softball : les comptes softball et la Direction.
  const sportsEquipes = (memberships ?? []).map((m) => (Array.isArray(m.teams) ? m.teams[0] : m.teams)?.sport ?? "").filter(Boolean);
  if (profile?.role !== "admin" && sportEffectif(user.id, sports, sportsEquipes) !== "softball") redirect("/membres");

  const en = locale === "en";
  // Un entraîneur ou la Direction commence à la première catégorie ; une joueuse, à la sienne.
  let mienne = null;
  if (!estCategorie(c) && profile?.role === "member" && !(memberships ?? []).some((m) => m.role_in_team === "coach")) {
    const [{ data: fiche }, statuts] = await Promise.all([
      supabase.from("athlete_details").select("birth_date").eq("profile_id", user.id).maybeSingle(),
      chargerStatutsJoueuses(),
    ]);
    mienne = categorieDe(Math.max(statuts[user.id] ?? 1, ...(memberships ?? []).map((m) => m.status_id ?? 1)), fiche?.birth_date);
  }
  const categorie = CATEGORIES.find((k) => k.id === (estCategorie(c) ? c : (mienne ?? "10u")))!;
  const diapos = await diaposPresentation(categorie.id);

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col px-5 py-6">
      <p className="font-condensed text-sm uppercase tracking-[0.3em] text-rof-poudre">{en ? "2027 season · Preview" : "Saison 2027 · Démonstration"}</p>
      <h1 className="mt-1 font-condensed text-3xl font-bold uppercase text-rof-texte">
        {categorie.programme} · {categorie.nom}
      </h1>
      <p className="mt-3 rounded-lg border border-rof-or px-3 py-2 text-sm text-rof-texte">
        <strong className="text-rof-or">{en ? "Subject to change." : "Sujet à changement."}</strong>{" "}
        {en ? "Some dates and details will be adjusted." : "Certaines dates et certains détails seront ajustés."}
      </p>

      <nav aria-label={en ? "Age groups" : "Catégories"} className="mt-4 flex flex-wrap gap-2">
        {CATEGORIES.map((k) => (
          <Link key={k.id} href={`/membres/saison-2027?c=${k.id}`} replace aria-current={k.id === categorie.id ? "page" : undefined} className={bouton(k.id === categorie.id ? "primaire" : "secondaire", "md")}>
            {k.nom}
          </Link>
        ))}
      </nav>

      <div className="mt-4">
        {diapos.length ? (
          <Diaporama key={categorie.id} diapos={diapos} titre={`${categorie.programme} ${categorie.nom}`} en={en} />
        ) : (
          <p className="text-sm text-rof-gris">{en ? "The presentation is not available right now." : "La présentation n'est pas disponible pour le moment."}</p>
        )}
      </div>

      {(categorie.id === "14u" || categorie.id === "16u") && (
        <a href={CALENDRIER_2027} target="_blank" rel="noopener noreferrer" className={`${bouton("accent", "lg")} mt-3`}>
          📅 {en ? "Open the 2027 calendar" : "Ouvrir le calendrier 2027"} ↗
        </a>
      )}

      <Link href="/membres" className="mt-5 inline-flex min-h-11 items-center self-start text-sm text-rof-gris underline">
        ← {en ? "Back to home" : "Retour à l'accueil"}
      </Link>
    </main>
  );
}
