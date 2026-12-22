import Link from "next/link";
import { demanderReinitialisation } from "./actions";
import { getDictionnaire } from "@/lib/i18n/server";
import { LanguageToggle } from "@/components/i18n/LanguageToggle";
import { BoutonEnvoyer } from "@/components/ui/BoutonEnvoyer";

export default async function MotDePasseOubliePage() {
  const { locale, t } = await getDictionnaire();
  const c = t.motDePasseOublie;

  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center px-5 py-10">
      <div className="mb-2">
        <LanguageToggle locale={locale} />
      </div>
      <p className="font-condensed text-sm uppercase tracking-[0.3em] text-rof-poudre">Royal On Field</p>
      <h1 className="mt-1 font-condensed text-3xl font-bold uppercase text-rof-texte">{c.titre}</h1>
      <p className="mt-3 text-center text-sm text-rof-gris">{c.intro}</p>

      <form action={demanderReinitialisation} className="mt-6 flex w-full flex-col gap-4">
        <div>
          <label htmlFor="courriel" className="mb-1 block text-xs font-semibold uppercase tracking-wide text-rof-gris">{c.courriel}</label>
          <input
            id="courriel"
            name="email"
            autoComplete="username"
            type="email"
            required
            className="min-h-11 w-full rounded-lg border border-rof-ligne bg-rof-craie px-3 py-2 text-rof-texte"
          />
        </div>
        <BoutonEnvoyer texte={c.envoyer} className="mt-2" />
      </form>

      <Link href="/connexion" className="mt-4 inline-flex min-h-11 items-center text-base text-rof-poudre underline">
        {c.retour}
      </Link>
    </main>
  );
}
