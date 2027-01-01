import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { FormAjouterJoueuse } from "@/components/membres/FormAjouterJoueuse";
import { chargerMessagesTous } from "@/lib/messages-tous";
import { chargerSondages } from "@/lib/sondages";
import { getDictionnaire } from "@/lib/i18n/server";
import { marquerComplete, repondre } from "@/app/membres/agenda/actions";
import { chargerStatutsJoueuses } from "@/lib/statuts";
import { chargerSportsJoueuses, sportEffectif } from "@/lib/sport-joueuses";
import { genreDe, selonGenre } from "@/lib/genre";
import { chargerSexes } from "@/lib/sexe-joueurs";
import { completudeFiche } from "@/lib/completude-fiche";
import { urlPhotoProfil } from "@/lib/photo-profil";
import { bouton as styleBouton } from "@/components/ui/boutons";
import { CarteApp } from "@/components/membres/AppTelephone";
import { utilisateurCourant } from "@/lib/supabase/session";
import { Nouveautes } from "@/components/membres/Nouveautes";
import { documentsRecents, estRecent, MISES_EN_LIGNE, type Nouveaute } from "@/lib/nouveautes";

type EvenementBody = { type?: string; heure?: string | null; lieu?: string | null; mode?: string | null };

/** Minutes depuis minuit d'une heure écrite à la main (« 18 h 30 – 20 h », « 13h »), pour classer les activités d'une même journée. */
function minutes(heure: string | null | undefined) {
  const m = /(\d{1,2})\s*(?:h|:)\s*(\d{2})?/i.exec(heure ?? "");
  return m ? Number(m[1]) * 60 + Number(m[2] ?? 0) : 24 * 60;
}

function dateLocale(decalageJours = 0) {
  const d = new Date(Date.now() + decalageJours * 86400000);
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Toronto" }).format(d);
}

export default async function MembresPage() {
  const supabase = await createClient();
  const user = await utilisateurCourant();

  const [{ data: profile }, { t, locale }, { data: memberships }] = await Promise.all([
    supabase.from("profiles").select("full_name, role").eq("id", user!.id).single(),
    getDictionnaire(),
    supabase
      .from("team_members")
      .select("team_id, status_id, role_in_team, teams!inner (id, name, sport)")
      .eq("profile_id", user!.id)
      .eq("teams.archived", false),
  ]);
  const m2 = t.membres;
  const a = t.accueilJour;
  const estAdmin = profile?.role === "admin";
  if (estAdmin) redirect("/membres/admin"); // l'accueil de la Direction est la page de direction

  const equipes = (memberships ?? []).map((m) => ({
    ...m,
    team: Array.isArray(m.teams) ? m.teams[0] : m.teams,
  }));
  const teamIds = equipes.map((e) => e.team_id);
  const nomEquipe = new Map(equipes.map((e) => [e.team_id, e.team?.name ?? ""]));
  const estAthlete = equipes.some((e) => e.role_in_team === "athlete");

  const aujourdhui = dateLocale(0);
  const demain = dateLocale(1);
  const dansSeptJours = dateLocale(7);

  const estStaff = equipes.some((e) => e.role_in_team === "coach");
  const statutMax = Math.max(1, ...equipes.filter((e) => e.role_in_team === "athlete").map((e) => e.status_id ?? 1));

  // Toutes les lectures de l'accueil partent en même temps : la page attend la plus lente, pas leur somme.
  const [{ data: aVenir }, { data: plans }, completude, sondages, messages, statuts, sports, sexes, { data: unTest }, documentsNeufs] = await Promise.all([
    teamIds.length
      ? supabase
          .from("contents")
          .select("id, title, event_date, team_id, body")
          .in("team_id", teamIds)
          .eq("kind", "agenda")
          .gte("event_date", aujourdhui)
          .order("event_date", { ascending: true })
          .limit(20)
      : { data: [] as { id: string; title: string; event_date: string | null; team_id: string; body: unknown }[] },
    estAthlete && teamIds.length
      ? supabase
          .from("contents")
          .select("id, title, event_date, body")
          .in("team_id", teamIds)
          .eq("kind", "agenda")
          .gte("event_date", dateLocale(-14))
          .lte("event_date", dansSeptJours)
          .order("event_date", { ascending: true })
          .limit(60)
      : { data: [] as { id: string; title: string; event_date: string | null; body: unknown }[] },
    profile?.role === "member"
      ? Promise.all([
          supabase.from("athlete_details").select("birth_date, position, throws, bats, guardian_name, guardian_phone").eq("profile_id", user!.id).maybeSingle(),
          urlPhotoProfil(user!.id),
        ]).then(([{ data: fiche }, photo]) => completudeFiche(fiche, Boolean(photo), locale))
      : null,
    chargerSondages(user!.id, estAdmin),
    chargerMessagesTous(locale === "en" ? "en" : "fr"),
    chargerStatutsJoueuses(),
    chargerSportsJoueuses(),
    chargerSexes(),
    profile?.role === "member"
      ? supabase.from("tests_physiques").select("created_at").eq("player_id", user!.id).order("created_at", { ascending: false }).limit(1)
      : { data: null as { created_at: string }[] | null },
    documentsRecents(teamIds, estStaff, statutMax),
  ]);

  const evenementsReguliers = (aVenir ?? [])
    .filter((e) => ((e.body ?? {}) as EvenementBody).mode !== "completer")
    .sort((x, y) => (x.event_date ?? "").localeCompare(y.event_date ?? "") || minutes((x.body as EvenementBody | null)?.heure) - minutes((y.body as EvenementBody | null)?.heure));
  // L'agenda d'abord : les activités du jour, sinon la prochaine, puis les suivantes.
  const duJour = evenementsReguliers.filter((e) => e.event_date === aujourdhui);
  const enVedette = duJour.length ? duJour : evenementsReguliers.slice(0, 1);
  const ensuite = evenementsReguliers.slice(enVedette.length, enVedette.length + 4);

  // À FAIRE : entraînements à compléter (à faire avant leur date, ou en retard depuis moins de 14 jours).
  const aCompleter = (plans ?? []).filter((e) => ((e.body ?? {}) as EvenementBody).mode === "completer");
  const idsPresences = [...enVedette, ...ensuite, ...aCompleter].map((e) => e.id);
  const { data: presences } = idsPresences.length
    ? await supabase.from("attendance").select("content_id, response").eq("profile_id", user!.id).in("content_id", idsPresences)
    : { data: [] as { content_id: string; response: string }[] };
  const reponses = new Map((presences ?? []).map((r) => [r.content_id, r.response as "yes" | "no"]));
  const dejaFaits = new Set((presences ?? []).filter((f) => f.response === "yes").map((f) => f.content_id));
  const tachesPlan = aCompleter
    .filter((e) => !dejaFaits.has(e.id))
    .map((e) => ({ id: e.id, title: e.title, event_date: e.event_date ?? "", lieu: ((e.body ?? {}) as EvenementBody).lieu ?? "", enRetard: (e.event_date ?? "") < aujourdhui }));

  const ficheIncomplete = completude?.essentielManquant ?? false;

  const sondagesOuverts = sondages.filter((s) => !s.closed && !s.monVote && s.maDates.length === 0);
  const sondagesAFaire = sondagesOuverts.length;
  const annonce = sondagesOuverts.find((s) => s.description) ?? null; // annonce en tête de l'accueil jusqu'à la réponse

  const nbAFaire = sondagesAFaire + tachesPlan.length + (ficheIncomplete ? 1 : 0);

  const statutPropre = statuts[user!.id] ?? 1;
  const aSelection = statutPropre > 1 || equipes.some((m) => m.role_in_team === "athlete" && m.status_id > 1);
  // Les joueurs de baseball ont leur propre message d'accueil (sport choisi, sinon sport de leurs équipes).
  const sportMembre = sportEffectif(user!.id, sports, equipes.map((e) => e.team?.sport ?? "").filter(Boolean));
  const genre = genreDe(sportMembre, sexes[user!.id]);
  const fr = locale !== "en";
  const baseball = sportMembre === "baseball";
  const messageAccueil = sportMembre === "baseball" ? messages.baseball : aSelection ? messages.selection : messages.prospect;
  const messagesAffiches = [
    profile?.role === "member" ? messageAccueil : "",
    messages.general,
  ].filter((m) => m.trim());

  // Les nouveautés des deux dernières semaines : documents, résultats de tests et sections ajoutées à l'application.
  const aDesTests = Boolean(unTest?.length);
  const offrirNP = profile?.role === "member" && (aDesTests || equipes.some((e) => e.role_in_team === "athlete" && e.team?.sport === "softball"));
  const softball = sportMembre === "softball";
  const nouveautes = (
    [
      ...documentsNeufs,
      aDesTests && { cle: "tests", titre: fr ? "Mes tests" : "My tests", href: "/membres/moi#tests", date: unTest![0].created_at, icone: "tests" },
      softball && { cle: "presentation", titre: fr ? "Saison 2027" : "2027 season", href: "/membres/saison-2027", date: MISES_EN_LIGNE.presentation, icone: "presentation" },
      offrirNP && { cle: "np", titre: "North Prospect", href: "/membres/moi#north-prospect", date: MISES_EN_LIGNE.northProspect, icone: "northProspect" },
      softball && { cle: "bras", titre: fr ? "Programme de bras" : "Arm program", href: "/membres/bras", date: MISES_EN_LIGNE.programmeBras, icone: "bras" },
    ].filter((n) => n !== false) as Nouveaute[]
  )
    .filter((n) => estRecent(n.date))
    .sort((x, y) => Date.parse(y.date) - Date.parse(x.date))
    .slice(0, 6);

  const langue = locale === "en" ? "en-CA" : "fr-CA";
  const jourLong = (date: string) => new Date(date + "T12:00:00").toLocaleDateString(langue, { weekday: "long", day: "numeric", month: "long" });
  const jourRelatif = (date: string) => (date === aujourdhui ? a.aujourdhui : date === demain ? a.demain : jourLong(date));
  const titreSection = "font-condensed text-xs font-bold uppercase tracking-[0.2em]";

  const bouton = "min-h-12 flex-1 rounded-full px-4 py-2.5 font-condensed text-sm font-bold uppercase tracking-wide";

  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col px-5 py-8">
      <p className="font-condensed text-sm uppercase tracking-[0.3em] text-rof-poudre">{m2.bienvenue}</p>
      <h1 className="mt-1 font-condensed text-2xl font-bold uppercase leading-tight text-rof-texte">{profile?.full_name || user?.email}</h1>

      <section aria-label={fr ? "Mon agenda" : "My schedule"} className="mt-4 rounded-xl border-2 border-rof-or bg-rof-blanc p-4">
        <p className={`${titreSection} text-rof-or`}>
          {a.aujourdhui} · {jourLong(aujourdhui)}
        </p>
        {!duJour.length && <p className="mt-1 text-sm text-rof-texte">{fr ? "Rien de prévu aujourd'hui." : "Nothing scheduled today."}</p>}
        {!evenementsReguliers.length && <p className="mt-1 text-sm text-rof-gris">{a.aucun}</p>}

        {enVedette.map((e) => {
          const body = (e.body ?? {}) as EvenementBody;
          const reponse = reponses.get(e.id) ?? null;
          return (
            <article key={e.id} className="mt-3 border-t border-rof-ligne pt-3">
              {!duJour.length && <p className={`${titreSection} text-rof-gris`}>{a.prochain}</p>}
              <p className="mt-1 font-condensed text-2xl font-bold uppercase leading-tight text-rof-texte">{e.title}</p>
              <p className="text-sm text-rof-texte">{[jourRelatif(e.event_date ?? ""), body.heure, body.lieu].filter(Boolean).join(" · ")}</p>
              {teamIds.length > 1 && <p className="text-xs text-rof-gris">{nomEquipe.get(e.team_id)}</p>}
              {estAthlete && (
                <div className="mt-3 flex gap-2">
                  <form action={repondre} className="flex flex-1">
                    <input type="hidden" name="content_id" value={e.id} />
                    <input type="hidden" name="response" value="yes" />
                    <button type="submit" aria-pressed={reponse === "yes"} className={`${bouton} ${reponse === "yes" ? "bg-rof-gazon text-black" : "border border-rof-ligne text-rof-texte"}`}>
                      {reponse === "yes" ? "✓ " : ""}
                      {fr ? selonGenre(genre, "Présente", "Présent", "Présent·e") : a.present}
                    </button>
                  </form>
                  <form action={repondre} className="flex flex-1">
                    <input type="hidden" name="content_id" value={e.id} />
                    <input type="hidden" name="response" value="no" />
                    <button type="submit" aria-pressed={reponse === "no"} className={`${bouton} ${reponse === "no" ? "bg-rof-rouge text-white" : "border border-rof-ligne text-rof-texte"}`}>
                      {reponse === "no" ? "✓ " : ""}
                      {fr ? selonGenre(genre, "Absente", "Absent", "Absent·e") : a.absent}
                    </button>
                  </form>
                </div>
              )}
            </article>
          );
        })}

        {ensuite.length > 0 && (
          <div className="mt-4 border-t border-rof-ligne pt-3">
            <p className={`${titreSection} text-rof-gris`}>{fr ? "À venir" : "Coming up"}</p>
            <ul className="mt-1 divide-y divide-rof-ligne">
              {ensuite.map((e) => (
                <li key={e.id}>
                  <Link href="/membres/agenda" className="flex min-h-12 items-center justify-between gap-3 py-2">
                    <span className="min-w-0">
                      <span className="block font-condensed text-base font-bold uppercase leading-tight text-rof-texte">{e.title}</span>
                      <span className="block text-xs text-rof-gris">
                        {[jourRelatif(e.event_date ?? ""), ((e.body ?? {}) as EvenementBody).heure, teamIds.length > 1 ? nomEquipe.get(e.team_id) : null].filter(Boolean).join(" · ")}
                      </span>
                    </span>
                    <span aria-hidden className={reponses.get(e.id) === "yes" ? "text-rof-gazon" : "text-rof-or"}>
                      {reponses.get(e.id) === "yes" ? "✓" : "→"}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}

        <Link href="/membres/agenda" className={`${styleBouton("secondaire", "md")} mt-3 w-full`}>
          {a.voirAgenda}
        </Link>
      </section>

      {annonce && (
        <section aria-label={locale === "en" ? "Announcement" : "Annonce"} className="mt-6 rounded-xl border-2 border-rof-or bg-rof-carte-haut p-4">
          <p className="font-condensed text-xs font-bold uppercase tracking-[0.2em] text-rof-or">
            {locale === "en" ? "Announcement · Poll" : "Annonce · Sondage"}
          </p>
          <p className="mt-1 font-condensed text-2xl font-bold uppercase leading-tight text-rof-texte">{annonce.title}</p>
          {annonce.description && <p className="mt-2 whitespace-pre-line text-sm text-rof-texte">{annonce.description}</p>}
          <Link href="/membres/sondages" className={`${styleBouton("primaire", "md")} mt-3`}>
            {locale === "en" ? "Answer the poll" : "Répondre au sondage"}
          </Link>
        </section>
      )}

      {(estAthlete || profile?.role === "member") && nbAFaire > 0 && (
        <section id="afaire" aria-label={a.aFaire} className="mt-6 rounded-xl border-2 border-rof-or bg-rof-blanc p-4">
          <div className="flex items-center justify-between gap-3">
            <p className="font-condensed text-sm font-bold uppercase tracking-[0.2em] text-rof-or">{a.aFaire}</p>
            <span className="rounded-full bg-rof-or px-3 py-0.5 font-condensed text-sm font-bold text-black">{nbAFaire}</span>
          </div>
          <ul className="mt-3 flex flex-col gap-3">
            {tachesPlan.map((tache) => (
              <li key={tache.id} className="rounded-xl border border-rof-ligne bg-rof-craie p-3">
                <div className="flex items-start justify-between gap-2">
                  <p className="font-condensed text-lg font-bold uppercase leading-tight text-rof-texte">{tache.title}</p>
                  {tache.enRetard && <span className="shrink-0 rounded-full border border-rof-rouge/60 px-2 py-0.5 font-condensed text-xs font-bold uppercase text-rof-rouge">{locale === "en" ? "Late" : "En retard"}</span>}
                </div>
                <p className="mt-0.5 text-xs text-rof-gris">
                  {tache.lieu}
                  {tache.event_date ? ` · ${locale === "en" ? "by" : "avant le"} ${new Date(tache.event_date + "T12:00:00").toLocaleDateString(locale === "en" ? "en-CA" : "fr-CA", { weekday: "long", day: "numeric", month: "long" })}` : ""}
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Link href="/membres/agenda" className={styleBouton("secondaire", "md")}>
                    {locale === "en" ? "See the program" : "Voir le programme"}
                  </Link>
                  <form action={marquerComplete}>
                    <input type="hidden" name="content_id" value={tache.id} />
                    <input type="hidden" name="fait" value="1" />
                    <button type="submit" className={styleBouton("primaire", "md")}>
                      ✓ {locale === "en" ? "I completed it" : "J'ai complété"}
                    </button>
                  </form>
                </div>
              </li>
            ))}
            {sondagesAFaire > 0 && (
              <li>
                <Link href="/membres/sondages" className="flex items-center justify-between gap-3 rounded-xl border border-rof-ligne bg-rof-craie p-3">
                  <span className="font-condensed text-base font-bold uppercase text-rof-texte">
                    {sondagesAFaire} {a.sondagesAFaire}
                  </span>
                  <span className="text-rof-or" aria-hidden>→</span>
                </Link>
              </li>
            )}
            {ficheIncomplete && completude && (
              <li>
                <Link href="/membres/moi?modifier=1#modifier" className="flex items-center justify-between gap-3 rounded-xl border border-rof-ligne bg-rof-craie p-3">
                  <span className="min-w-0 flex-1">
                    <span className="block font-condensed text-base font-bold uppercase text-rof-texte">
                      {locale === "en" ? `Profile ${completude.pct}% complete` : `Profil complété à ${completude.pct} %`}
                    </span>
                    <span className="block text-xs text-rof-gris">
                      {locale === "en" ? "Next: " : "Prochain ajout : "}
                      {completude.manque[0]}
                    </span>
                    <span aria-hidden className="mt-2 block h-2 overflow-hidden rounded-full bg-rof-ligne">
                      <span className="block h-full rounded-full bg-rof-or" style={{ width: `${completude.pct}%` }} />
                    </span>
                  </span>
                  <span className="text-rof-or" aria-hidden>→</span>
                </Link>
              </li>
            )}
          </ul>
        </section>
      )}

      <Nouveautes titre={fr ? "Nouveautés" : "What's new"} items={nouveautes} />

      {messagesAffiches.length > 0 && (
        <section className="mt-6 flex flex-col gap-2 rounded-xl border border-rof-ligne bg-rof-blanc p-4">
          <p className="font-condensed text-xs font-bold uppercase tracking-[0.2em] text-rof-or">{m2.messageATous}</p>
          {messagesAffiches.map((m, i) => (
            <p key={i} className="whitespace-pre-line text-base text-rof-texte">
              {m}
            </p>
          ))}
        </section>
      )}

      <CarteApp en={locale === "en"} />

      <section className="mt-6">
        <p className="font-condensed text-xs font-bold uppercase tracking-[0.2em] text-rof-gris">{a.acces}</p>
        <div className="mt-2 grid grid-cols-3 gap-2">
          {[
            ...(softball && !estRecent(MISES_EN_LIGNE.presentation) ? [{ href: "/membres/saison-2027", label: fr ? "Saison 2027" : "2027 season", icone: "M4 5h16v11H4zM12 16v5M8 21h8" }] : []),
            { href: "/membres/plans", label: locale === "en" ? "Training" : "Entraînement", icone: "M6 7v10M18 7v10M3 9v6M21 9v6M6 12h12" },
            { href: "/membres/documents", label: t.nav.documents, icone: "M7 3h7l5 5v13H7zM14 3v5h5M10 13h6M10 17h6" },
            { href: "/membres/sondages", label: t.nav.sondages, icone: "M5 20V10M12 20V4M19 20v-7" },
            { href: "/membres/parcours", label: t.nav.parcours, icone: "M4 19h16M6 15l4-4 3 3 5-6" },
            { href: "/membres/gc", label: "GameChanger", icone: "M5 4h14v4a7 7 0 0 1-14 0zM9 21h6M12 15v6" },
            { href: "/membres/contact", label: t.nav.contact, icone: "M4 6h16v12H4zM4 7l8 6 8-6" },
          ].map((r) => (
            <Link
              key={r.href}
              href={r.href}
              className="flex flex-col items-center gap-2 rounded-2xl border border-rof-ligne bg-rof-blanc px-2 py-4 text-center transition-colors hover:border-rof-or active:scale-[0.97]"
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-rof-royal-sombre text-rof-poudre">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d={r.icone} />
                </svg>
              </span>
              <span className="font-condensed text-sm font-bold uppercase tracking-wide text-rof-texte">{r.label}</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="mt-6">
        <p className="font-condensed text-xs font-bold uppercase tracking-[0.2em] text-rof-gris">{a.mesEquipes}</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {equipes.map((e) => (
            <span
              key={e.team_id}
              className="rounded-full border border-rof-ligne bg-rof-blanc px-3 py-1 font-condensed text-sm uppercase text-rof-texte"
            >
              {e.team?.name}
            </span>
          ))}
          {equipes.length === 0 && <p className="text-sm text-rof-gris">{m2.aucuneEquipe}</p>}
        </div>
      </section>

      {profile?.role === "member" && (
        <div className="mt-6">
          <FormAjouterJoueuse
            libelles={{
              titre: baseball ? m2.ajouterEnfant : m2.ajouterJoueuse,
              nom: baseball ? m2.nomEnfant : m2.nomJoueuse,
              naissance: m2.naissance,
              bouton: m2.ajouter,
              ok: baseball ? m2.enfantAjoute : m2.joueuseAjoutee,
              sexe: baseball ? { titre: t.inscription.sexe, choisir: t.inscription.choisir, garcon: t.inscription.garcon, fille: t.inscription.fille } : undefined,
            }}
          />
        </div>
      )}
    </main>
  );
}
