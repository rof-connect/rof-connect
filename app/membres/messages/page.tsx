import { createClient } from "@/lib/supabase/server";
import { Messagerie } from "@/components/membres/Messagerie";
import { comparerEquipes } from "@/lib/equipes";
import { utilisateurCourant } from "@/lib/supabase/session";

const nomEquipe = (m: { teams: unknown }) => ((Array.isArray(m.teams) ? m.teams[0] : m.teams) as { name?: string } | null)?.name ?? "";

export default async function MessagesPage() {
  const supabase = await createClient();
  const user = await utilisateurCourant();

  const [{ data: profile }, { data: memberships }] = await Promise.all([
    supabase.from("profiles").select("role, full_name").eq("id", user!.id).single(),
    supabase.from("team_members").select("team_id, role_in_team, teams!inner (id, name)").eq("profile_id", user!.id).eq("teams.archived", false),
  ]);
  const estAdmin = profile?.role === "admin";

  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-4 px-5 py-10">
      <div>
        <p className="font-condensed text-sm uppercase tracking-[0.3em] text-rof-poudre">Espace membres</p>
        <h1 className="mt-1 font-condensed text-3xl font-bold uppercase text-rof-texte">Messages</h1>
      </div>

      {(memberships ?? []).length === 0 && (
        <p className="text-sm text-rof-gris">Aucune équipe assignée pour le moment.</p>
      )}

      {[...(memberships ?? [])].sort((a, b) => comparerEquipes({ name: nomEquipe(a) }, { name: nomEquipe(b) })).map((m) => {
        const team = Array.isArray(m.teams) ? m.teams[0] : m.teams;
        const estStaff = estAdmin || m.role_in_team === "coach";
        return (
          <EquipeMessages
            key={m.team_id}
            teamId={m.team_id}
            teamName={team?.name ?? ""}
            repliee={(memberships ?? []).length > 2}
            estStaff={estStaff}
            monId={user!.id}
            monNom={profile?.full_name ?? user!.email ?? "Moi"}
          />
        );
      })}
    </main>
  );
}

async function EquipeMessages({
  teamId,
  teamName,
  repliee,
  estStaff,
  monId,
  monNom,
}: {
  teamId: string;
  teamName: string;
  repliee: boolean;
  estStaff: boolean;
  monId: string;
  monNom: string;
}) {
  const supabase = await createClient();
  let roster: { id: string; nom: string }[] = [];

  if (estStaff) {
    const { data } = await supabase
      .from("team_members")
      .select("profile_id, profiles (full_name)")
      .eq("team_id", teamId)
      .eq("role_in_team", "athlete");
    roster = (data ?? []).map((m) => {
      const p = Array.isArray(m.profiles) ? m.profiles[0] : m.profiles;
      return { id: m.profile_id, nom: p?.full_name ?? "—" };
    });
  }

  const contenu = <Messagerie teamId={teamId} estStaff={estStaff} monId={monId} monNom={monNom} roster={roster} />;
  if (repliee) {
    return (
      <details className="rounded-2xl border border-rof-ligne bg-rof-blanc">
        <summary className="flex min-h-14 cursor-pointer items-center justify-between gap-3 px-4 font-condensed text-lg font-bold uppercase tracking-wide text-white">
          {teamName}
          <span aria-hidden="true" className="text-xl text-rof-poudre">›</span>
        </summary>
        <div className="border-t border-rof-ligne p-4">{contenu}</div>
      </details>
    );
  }

  return (
    <section className="flex flex-col gap-4">
      <h2 className="font-condensed text-xl font-bold uppercase tracking-wide text-white">{teamName}</h2>
      {contenu}
    </section>
  );
}
