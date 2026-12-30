import Link from "next/link";
import { AgendaCalendrier, type JourAgenda } from "@/components/membres/AgendaCalendrier";
import { createClient } from "@/lib/supabase/server";
import { CarteEvenement } from "@/components/membres/CarteEvenement";
import { FormAjoutEvenement } from "@/components/membres/FormAjoutEvenement";
import { ImportExcel } from "@/components/membres/ImportExcel";
import { bouton } from "@/components/ui/boutons";
import { createAdminClient } from "@/lib/supabase/admin";
import { parcoursOuvert } from "@/lib/statuts";
import { seancesSprintAgenda } from "@/lib/programme-sprint";
import { seancesBrasAgenda, type Video } from "@/lib/programme-bras";
import { groupeBrasDe } from "@/lib/groupe-bras";
import { getLocale } from "@/lib/i18n/server";
import { utilisateurCourant } from "@/lib/supabase/session";
import { genreDe } from "@/lib/genre";
import { chargerSexes } from "@/lib/sexe-joueurs";
import { chargerSportsJoueuses, sportEffectif } from "@/lib/sport-joueuses";

type EvenementBody = {
  type?: string;
  heure?: string | null;
  lieu?: string | null;
  note?: string | null;
  mode?: string | null; // « completer » : entraînement à faire quand on veut, bouton « complété » à la place de la présence
  pdf_path?: string | null;
  pdf_nom?: string | null;
  phase?: number | null; // phase du programme de préparation physique (phase 2 : guide des charges)
  exercices_blocs?: { cle?: string; titre: string; info?: string; exercices: { code: string; nom: string; series: string; description: string; image?: string; anim?: string; video?: Video }[] }[];
};

function aujourdhui() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Toronto" }).format(new Date());
}

export default async function AgendaPage({ searchParams }: { searchParams: Promise<{ equipe?: string }> }) {
  const { equipe: filtre = "" } = await searchParams;
  const langue = await getLocale();
  const supabase = await createClient();
  const user = await utilisateurCourant();

  const [{ data: profile }, { data: memberships }] = await Promise.all([
    supabase.from("profiles").select("role").eq("id", user!.id).single(),
    supabase.from("team_members").select("team_id, role_in_team, teams!inner (id, name, sport)").eq("profile_id", user!.id).eq("teams.archived", false),
  ]);
  const estAdmin = profile?.role === "admin";

  const equipes = (memberships ?? []).map((m) => ({
    id: m.team_id,
    nom: ((Array.isArray(m.teams) ? m.teams[0] : m.teams) as { name: string } | null)?.name ?? "",
    peutEditer: estAdmin || m.role_in_team === "coach",
  }));
  const nomEquipe = new Map(equipes.map((e) => [e.id, e.nom]));
  const sportsEquipes = new Map(
    (memberships ?? []).map((m) => [m.team_id, ((Array.isArray(m.teams) ? m.teams[0] : m.teams) as { sport: string } | null)?.sport ?? ""]),
  );
  const [sports, sexes] = await Promise.all([chargerSportsJoueuses(), chargerSexes()]);
  const genre = genreDe(sportEffectif(user!.id, sports, [...sportsEquipes.values()].filter(Boolean)), sexes[user!.id]);
  const equipesVisibles = filtre && nomEquipe.has(filtre) ? equipes.filter((e) => e.id === filtre) : equipes;
  const idsVisibles = equipesVisibles.map((e) => e.id);
  const equipesCoach = equipes.filter((e) => e.peutEditer);

  const { data: evenements } = idsVisibles.length
    ? await supabase
        .from("contents")
        .select("id, title, event_date, body, team_id")
        .in("team_id", idsVisibles)
        .eq("kind", "agenda")
        .order("event_date", { ascending: true })
    : { data: [] as { id: string; title: string; event_date: string | null; body: unknown; team_id: string }[] };

  const ids = (evenements ?? []).map((e) => e.id);
  const idsCoachVisibles = equipesVisibles.filter((e) => e.peutEditer).map((e) => e.id);
  const adminStockage = createAdminClient();
  // PDF joints et photos des exercices : liens signés d'une heure, demandés en une seule fois.
  const cheminsPdf = [...new Set((evenements ?? []).map((e) => ((e.body ?? {}) as EvenementBody).pdf_path ?? "").filter(Boolean))];
  const cheminsImages = [...new Set((evenements ?? []).flatMap((e) => ((e.body ?? {}) as EvenementBody).exercices_blocs?.flatMap((b) => b.exercices.map((x) => x.image ?? "")) ?? []).filter(Boolean))];
  const chemins = [...cheminsPdf, ...cheminsImages];
  // Programme sprint : séances ajoutées à l'agenda des joueuses qui ne sont plus Prospect
  // (la Direction et les entraîneurs les voient aussi). Vue « Toutes » seulement.
  const personnel = estAdmin || equipes.some((e) => e.peutEditer);

  const [{ data: presences }, { data: membres }, { data: signes }, voitSprint, groupeBras] = await Promise.all([
    ids.length
      ? supabase.from("attendance").select("content_id, profile_id, response").in("content_id", ids)
      : { data: [] as { content_id: string; profile_id: string; response: string }[] },
    // Alignements, seulement pour les équipes que l'utilisateur entraîne (vue des présences).
    idsCoachVisibles.length
      ? supabase.from("team_members").select("team_id, profile_id, profiles (full_name)").in("team_id", idsCoachVisibles).eq("role_in_team", "athlete")
      : { data: [] as { team_id: string; profile_id: string; profiles: unknown }[] },
    chemins.length
      ? adminStockage.storage.from("media").createSignedUrls(chemins, 60 * 60)
      : { data: [] as { path: string | null; signedUrl: string }[] },
    filtre ? false : personnel ? true : parcoursOuvert(user!.id),
    filtre || personnel ? null : groupeBrasDe(user!.id),
  ]);

  const rosters = new Map<string, { id: string; nom: string }[]>();
  for (const m of membres ?? []) {
    const p = (Array.isArray(m.profiles) ? m.profiles[0] : m.profiles) as { full_name: string | null } | null;
    rosters.set(m.team_id, [...(rosters.get(m.team_id) ?? []), { id: m.profile_id, nom: p?.full_name ?? "—" }]);
  }

  const urlsSignes = new Map<string, string>();
  for (const d of signes ?? []) if (d.path && d.signedUrl) urlsSignes.set(d.path, d.signedUrl);
  const urlsPdf = new Map<string, string>();
  for (const e of evenements ?? []) {
    const url = urlsSignes.get(((e.body ?? {}) as EvenementBody).pdf_path ?? "");
    if (url) urlsPdf.set(e.id, url);
  }

  const jour = aujourdhui();

  const seancesSprint = voitSprint ? (seancesSprintAgenda() as NonNullable<typeof evenements>) : [];
  // Programme de bras : dans l'agenda de toutes les joueuses, avec les quantités de leur groupe d'âge (le personnel voit les deux groupes).
  const seancesBras = filtre ? [] : (seancesBrasAgenda(groupeBras, langue) as NonNullable<typeof evenements>);
  const tous = [...(evenements ?? []), ...seancesSprint, ...seancesBras].sort((a, b) => (a.event_date ?? "").localeCompare(b.event_date ?? ""));

  const plusieursEquipes = equipes.length > 1;

  const carte = (e: NonNullable<typeof evenements>[number], passe: boolean) => {
    const body = (e.body ?? {}) as EvenementBody;
    const rows = (presences ?? []).filter((p) => p.content_id === e.id);
    const maReponse = (rows.find((p) => p.profile_id === user!.id)?.response as "yes" | "no" | undefined) ?? null;
    const roster = rosters.get(e.team_id) ?? [];
    const peutEditer = equipes.find((x) => x.id === e.team_id)?.peutEditer ?? false;
    return (
      <CarteEvenement
        key={e.id}
        id={e.id}
        titre={e.title}
        type={body.type ?? "Autre"}
        date={e.event_date ?? ""}
        heure={body.heure ?? null}
        lieu={body.lieu ?? null}
        note={body.note ?? null}
        equipe={e.id.startsWith("sprint-") ? "Programme sprint" : e.id.startsWith("bras-") ? (langue === "en" ? "Arm program" : "Programme de bras") : plusieursEquipes ? nomEquipe.get(e.team_id) : undefined}
        completionLocale={/^(sprint|bras)-/.test(e.id)}
        lienProgramme={e.id.startsWith("sprint-") ? `/membres/sprint?${e.id.replace(/^sprint-s(\d)-([AB])$/, "semaine=$1&seance=$2")}` : e.id.startsWith("bras-") ? "/membres/bras" : undefined}
        libelleProgramme={e.id.startsWith("bras-") ? (langue === "en" ? "See the full program" : "Voir le programme complet") : undefined}
        langue={e.id.startsWith("bras-") ? langue : "fr"}
        passe={passe}
        genre={genre}
        sportEquipe={sportsEquipes.get(e.team_id)}
        maReponse={maReponse}
        peutEditer={peutEditer}
        presents={roster.filter((j) => rows.find((p) => p.profile_id === j.id && p.response === "yes"))}
        absents={roster.filter((j) => rows.find((p) => p.profile_id === j.id && p.response === "no"))}
        sansReponse={roster.filter((j) => !rows.find((p) => p.profile_id === j.id))}
        lienGuide={body.phase === 2 ? "/membres/guide-physique" : undefined}
        mode={body.mode ?? null}
        profilId={user!.id}
        pdfUrl={urlsPdf.get(e.id) ?? null}
        pdfNom={body.pdf_nom ?? null}
        blocs={body.exercices_blocs?.map((b) => ({ cle: b.cle, titre: b.titre, info: b.info, exercices: b.exercices.map((x) => ({ code: x.code, nom: x.nom, series: x.series, description: x.description, anim: x.anim ?? null, video: x.video ?? null, url: x.image ? urlsSignes.get(x.image) ?? null : null })) })) ?? null}
      />
    );
  };

  // Calendrier : les activités sont regroupées par journée ; la bande couvre le passé récent et les prochaines semaines.
  const decaler = (d: string, n: number) => new Date(Date.parse(d + "T12:00:00Z") + n * 86400000).toISOString().slice(0, 10);
  const dates = [...new Set(tous.map((e) => e.event_date ?? "").filter(Boolean))];
  const jours: JourAgenda[] = dates.map((date) => {
    const duJour = tous.filter((e) => e.event_date === date);
    const aFaire = duJour.filter((e) => ((e.body ?? {}) as EvenementBody).mode === "completer");
    return {
      date,
      etiquettes: [...new Set(duJour.map((e) => {
        const b = (e.body ?? {}) as EvenementBody;
        return e.id.startsWith("sprint-") ? "Sprint" : e.id.startsWith("bras-") ? (langue === "en" ? "Arm" : "Bras") : b.mode === "completer" ? "Physique" : b.type || "Activité";
      }))],
      fait: aFaire.length > 0 && aFaire.length === duJour.length && aFaire.every((e) => (presences ?? []).some((p) => p.content_id === e.id && p.profile_id === user!.id && p.response === "yes")),
      contenu: duJour.map((e) => carte(e, date < jour)),
    };
  });
  const premier = dates[0] ?? jour;
  const dernier = dates[dates.length - 1] ?? jour;
  const debutBande = [premier, decaler(jour, -7)].sort()[0];
  const finBande = [dernier, decaler(jour, 30)].sort()[1];

  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-5 px-5 py-6">
      <div>
        <p className="font-condensed text-sm uppercase tracking-[0.3em] text-rof-poudre">Espace membres</p>
        <h1 className="mt-1 font-condensed text-3xl font-bold uppercase text-rof-texte">Agenda</h1>
      </div>

      {equipes.length === 0 && <p className="text-sm text-rof-gris">Aucune équipe assignée pour le moment.</p>}

      {plusieursEquipes && (
        <div className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none]">
          <Link href="/membres/agenda" className={`${bouton(!filtre ? "primaire" : "neutre")} shrink-0`}>
            Toutes
          </Link>
          {equipes.map((e) => (
            <Link key={e.id} href={`/membres/agenda?equipe=${e.id}`} className={`${bouton(filtre === e.id ? "primaire" : "neutre")} shrink-0`}>
              {e.nom}
            </Link>
          ))}
        </div>
      )}

      {tous.some((e) => ((e.body ?? {}) as EvenementBody).phase === 2) && (
        <Link href="/membres/guide-physique" className="flex items-center justify-between gap-3 rounded-2xl border border-rof-or bg-rof-blanc p-4">
          <span>
            <span className="block font-condensed text-lg font-bold uppercase text-rof-texte">Guide de préparation physique</span>
            <span className="block text-xs text-rof-gris">Phase 2 · décembre : le programme, tes charges et la progression</span>
          </span>
          <span aria-hidden="true" className="text-rof-or">→</span>
        </Link>
      )}

      {(equipes.length > 0 || tous.length > 0) && <AgendaCalendrier key={filtre || "toutes"} jours={jours} aujourdhui={jour} debut={debutBande < decaler(jour, -180) ? decaler(jour, -180) : debutBande} fin={finBande} />}

      {equipesCoach.length > 0 && (
        <details className="rounded-2xl border border-rof-ligne bg-rof-blanc">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-3 p-4 [&::-webkit-details-marker]:hidden">
            <span className={bouton("primaire", "md")}>+ Ajouter un événement</span>
            <span className="text-sm text-rof-gris">Entraîneurs</span>
          </summary>
          <div className="flex flex-col gap-4 border-t border-rof-ligne p-4">
            {equipesCoach.map((e) => (
              <div key={e.id} className="flex flex-col gap-2">
                <p className="font-condensed text-sm font-bold uppercase tracking-wide text-rof-poudre">{e.nom}</p>
                <div className="flex flex-wrap gap-3">
                  <FormAjoutEvenement teamId={e.id} />
                  <ImportExcel modeleSlug="agenda" teamId={e.id} accesDefaut={1} />
                </div>
              </div>
            ))}
          </div>
        </details>
      )}

    </main>
  );
}
