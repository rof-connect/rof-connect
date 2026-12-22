import { createClient } from "@/lib/supabase/server";
import { groupeBrasDe } from "@/lib/groupe-bras";
import { ProgrammeBras } from "@/components/membres/ProgrammeBras";
import { bouton } from "@/components/ui/boutons";

export const metadata = { title: "Programme de bras · ROF Connect" };

// Offert à toutes les joueuses, Prospect compris. La Direction et les entraîneurs voient les deux groupes d'âge.
export default async function BrasPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const [{ data: profile }, { data: roles }] = await Promise.all([
    supabase.from("profiles").select("role").eq("id", user!.id).single(),
    supabase.from("team_members").select("role_in_team").eq("profile_id", user!.id),
  ]);
  const personnel = profile?.role === "admin" || (roles ?? []).some((r) => r.role_in_team === "coach");
  const groupe = personnel ? null : await groupeBrasDe(user!.id);

  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-8 px-5 py-8">
      <header>
        <p className="font-condensed text-sm uppercase tracking-[0.3em] text-rof-poudre">Espace membres</p>
        <h1 className="mt-1 font-condensed text-3xl font-bold uppercase text-rof-texte">Programme de bras</h1>
        <p className="mt-2 text-base text-rof-texte">8 semaines à la maison : 3 séances de 20 à 25 minutes par semaine. Tes séances sont aussi dans ton agenda.</p>
        <p className="mt-2 text-sm text-rof-gris">
          Il te faut un élastique léger, des bas roulés ou une balle en mousse, et 3 mètres dégagés. Les vidéos sont en anglais : regarde le mouvement, mais suis les quantités d&apos;ici.
        </p>
        <a href="/programme-bras-maison.pdf" target="_blank" rel="noopener" className={`${bouton("secondaire", "md")} mt-4`}>
          Version à imprimer (PDF)
        </a>
      </header>
      <section className="rounded-2xl border border-rof-rouge bg-rof-blanc p-4">
        <h2 className="font-condensed text-lg font-bold uppercase text-rof-texte">Ça fait mal? On arrête.</h2>
        <p className="mt-1 text-base text-rof-texte">
          Des muscles fatigués, c&apos;est normal. Une douleur à l&apos;épaule ou au coude, non. Arrête et dis-le à tes parents et à ton entraîneur. Si la douleur reste ou revient, consultez un professionnel de la santé avant de relancer.
        </p>
      </section>
      <ProgrammeBras groupe={groupe} />
    </main>
  );
}
