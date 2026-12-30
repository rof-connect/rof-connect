import { createClient } from "@/lib/supabase/server";
import { groupeBrasDe } from "@/lib/groupe-bras";
import { ProgrammeBras } from "@/components/membres/ProgrammeBras";
import { getLocale } from "@/lib/i18n/server";
import { bouton } from "@/components/ui/boutons";
import { utilisateurCourant } from "@/lib/supabase/session";

const TEXTES = {
  fr: {
    espace: "Espace membres", titre: "Programme de bras",
    intro: "8 semaines à la maison : 3 séances de 20 à 25 minutes par semaine. Tes séances sont aussi dans ton agenda.",
    materiel: "Il te faut un élastique léger, des bas roulés ou une balle en mousse, et 3 mètres dégagés. Les vidéos sont en anglais : regarde le mouvement, mais suis les quantités d'ici.",
    pdf: "Version à imprimer (PDF)", lienPdf: "/programme-bras-maison.pdf",
    mal: "Ça fait mal? On arrête.",
    malTexte: "Des muscles fatigués, c'est normal. Une douleur à l'épaule ou au coude, non. Arrête et dis-le à tes parents et à ton entraîneur. Si la douleur reste ou revient, consultez un professionnel de la santé avant de relancer.",
  },
  en: {
    espace: "Members area", titre: "Arm program",
    intro: "8 weeks at home: 3 sessions of 20 to 25 minutes per week. Your sessions are also in your schedule.",
    materiel: "You need a light resistance band, rolled socks or a foam ball, and 3 metres (10 feet) of clear space. Watch the videos for the movement, but follow the amounts given here.",
    pdf: "Printable version (PDF)", lienPdf: "/arm-program-at-home.pdf",
    mal: "Does it hurt? Stop.",
    malTexte: "Tired muscles are normal. Shoulder or elbow pain is not. Stop and tell your parents and your coach. If the pain stays or comes back, see a health professional before throwing again.",
  },
};

export async function generateMetadata() {
  return { title: `${TEXTES[await getLocale()].titre} · ROF Connect` };
}

// Offert à toutes les joueuses, Prospect compris. La Direction et les entraîneurs voient les deux groupes d'âge.
export default async function BrasPage() {
  const langue = await getLocale();
  const T = TEXTES[langue];
  const supabase = await createClient();
  const user = await utilisateurCourant();
  const [{ data: profile }, { data: roles }] = await Promise.all([
    supabase.from("profiles").select("role").eq("id", user!.id).single(),
    supabase.from("team_members").select("role_in_team").eq("profile_id", user!.id),
  ]);
  const personnel = profile?.role === "admin" || (roles ?? []).some((r) => r.role_in_team === "coach");
  const groupe = personnel ? null : await groupeBrasDe(user!.id);

  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-8 px-5 py-8">
      <header>
        <p className="font-condensed text-sm uppercase tracking-[0.3em] text-rof-poudre">{T.espace}</p>
        <h1 className="mt-1 font-condensed text-3xl font-bold uppercase text-rof-texte">{T.titre}</h1>
        <p className="mt-2 text-base text-rof-texte">{T.intro}</p>
        <p className="mt-2 text-sm text-rof-gris">
          {T.materiel}
        </p>
        <a href={T.lienPdf} target="_blank" rel="noopener" className={`${bouton("secondaire", "md")} mt-4`}>
          {T.pdf}
        </a>
      </header>
      <section className="rounded-2xl border border-rof-rouge bg-rof-blanc p-4">
        <h2 className="font-condensed text-lg font-bold uppercase text-rof-texte">{T.mal}</h2>
        <p className="mt-1 text-base text-rof-texte">
          {T.malTexte}
        </p>
      </section>
      <ProgrammeBras groupe={groupe} langue={langue} />
    </main>
  );
}
