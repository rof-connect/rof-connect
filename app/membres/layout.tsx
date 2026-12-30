import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { BoutonQuitter } from "@/components/membres/BoutonQuitter";
import { LogoR } from "@/components/LogoR";
import { getDictionnaire } from "@/lib/i18n/server";
import { LanguageToggle } from "@/components/i18n/LanguageToggle";
import { createAdminClient } from "@/lib/supabase/admin";
import { famille } from "@/lib/joueuses";
import { changerDeJoueuse } from "@/app/membres/famille/actions";
import { BarreOnglets } from "@/components/membres/BarreOnglets";
import { SelecteurJoueuse } from "@/components/membres/SelecteurJoueuse";
import { utilisateurCourant } from "@/lib/supabase/session";

export default async function MembresLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const user = await utilisateurCourant();

  const [{ data: profile }, { locale, t }, { membres: famMembresTous }] = await Promise.all([
    supabase.from("profiles").select("role, parent_id, full_name").eq("id", user!.id).single(),
    getDictionnaire(),
    famille(createAdminClient(), user!.id),
  ]);
  // Accès « 2e courriel » d'une famille : on bascule sur le compte principal pour voir l'agenda et tout le reste.
  if (profile?.parent_id && profile.role !== "admin" && (profile.full_name ?? "").endsWith("(2e courriel)")) redirect("/membres/acces-principal");
  const estAdmin = profile?.role === "admin";

  const famMembres = famMembresTous.filter((m) => !(m.full_name ?? "").endsWith("(2e courriel)")); // les accès « 2e courriel » ne sont pas des joueuses

  return (
    <div className="espace-membres flex min-h-screen flex-col bg-rof-noir">
      <header className="pt-[env(safe-area-inset-top)] sticky top-0 z-30 border-b border-rof-ligne bg-rof-noir/92 backdrop-blur-sm">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-5 py-3">
          <Link href="/membres" className="flex shrink-0 items-center gap-2">
            <LogoR h={28} />
            <span className={`font-condensed text-lg font-bold uppercase tracking-[0.04em] text-white ${famMembres.length > 1 ? "hidden sm:inline" : ""}`}>ROF Connect</span>
          </Link>
          <div className="flex min-w-0 items-center gap-3">
            {famMembres.length > 1 && (
              <SelecteurJoueuse
                membres={famMembres}
                actuelId={user!.id}
                action={changerDeJoueuse}
                label={t.membres.joueuseActive}
              />
            )}
            <LanguageToggle locale={locale} />
            <BoutonQuitter libelle={t.nav.quitter} />
          </div>
        </div>
      </header>

      <div className="flex flex-1 flex-col">{children}</div>

      <div className="px-5 pb-24 text-center">
        <Link href="/membres/application" className="inline-flex min-h-11 items-center text-sm text-rof-gris underline">
          {locale === "en" ? "App and notifications" : "Application et notifications"}
        </Link>
      </div>

      <BarreOnglets
        estAdmin={estAdmin}
        labels={{
          accueil: t.nav.accueil,
          agenda: t.nav.agenda,
          equipe: t.nav.equipe,
          messages: t.nav.messages,
          moi: t.nav.moi,
          direction: t.nav.direction,
        }}
      />
    </div>
  );
}
