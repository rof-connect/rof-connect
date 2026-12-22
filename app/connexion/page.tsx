import Image from "next/image";
import Link from "next/link";
import { connecter } from "./actions";
import { getDictionnaire } from "@/lib/i18n/server";
import { LanguageToggle } from "@/components/i18n/LanguageToggle";
import { BoutonEnvoyer } from "@/components/ui/BoutonEnvoyer";

export default async function ConnexionPage({
  searchParams,
}: {
  searchParams: Promise<{ erreur?: string; suite?: string }>;
}) {
  const { erreur, suite } = await searchParams;
  const { locale, t } = await getDictionnaire();
  const c = t.connexion;

  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center px-5 py-10">
      <div className="mb-2">
        <LanguageToggle locale={locale} />
      </div>
      <Image src="/logo-r.png" alt="Royal On Field" width={112} height={112} priority className="mb-1" />
      <p className="font-condensed text-sm uppercase tracking-[0.3em] text-rof-or">Royal On Field</p>
      <h1 className="mt-1 font-condensed text-3xl font-bold uppercase text-rof-texte">{c.titre}</h1>

      {erreur && (
        <div className="mt-4 w-full rounded-lg bg-rof-rouge/10 px-3 py-2 text-sm text-rof-rouge">{erreur}</div>
      )}

      <form action={connecter} className="mt-6 flex w-full flex-col gap-4">
        <input type="hidden" name="suite" value={suite ?? "/membres"} />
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
        <div>
          <label htmlFor="mdp" className="mb-1 block text-xs font-semibold uppercase tracking-wide text-rof-gris">{c.motDePasse}</label>
          <input
            id="mdp"
            name="password"
            autoComplete="current-password"
            type="password"
            required
            className="min-h-11 w-full rounded-lg border border-rof-ligne bg-rof-craie px-3 py-2 text-rof-texte"
          />
        </div>
        <BoutonEnvoyer texte={c.entrer} className="mt-2" />
      </form>

      <Link href="/mot-de-passe-oublie" className="mt-3 inline-flex min-h-11 items-center text-base text-rof-poudre underline">
        {c.motDePasseOublie}
      </Link>

      <p className="mt-2 text-center text-base text-rof-gris">
        {c.pasDeCompte} <Link href="/inscription" className="inline-flex min-h-11 items-center px-1 text-rof-poudre underline">{c.sinscrire}</Link>
      </p>

      <p className="mt-6 text-center">
        <Link href="/programme" className="inline-flex min-h-11 items-center font-condensed text-base uppercase tracking-[0.2em] text-rof-or underline">
          {c.programme} →
        </Link>
      </p>

      <p className="mt-8 text-center">
        <a href="https://portail-ca.vercel.app" className="inline-flex min-h-11 items-center px-3 text-sm text-rof-gris underline">
          Portail CA
        </a>
      </p>
    </main>
  );
}
