import Image from "next/image";
import Link from "next/link";
import { cookies } from "next/headers";
import { getDictionnaire } from "@/lib/i18n/server";
import { LanguageToggle } from "@/components/i18n/LanguageToggle";
import { COOKIE_CARTE, lireCarte } from "@/lib/carte-inscription";

export default async function ConfirmationInscriptionPage({
  searchParams,
}: {
  searchParams: Promise<{ type?: string }>;
}) {
  const { type } = await searchParams;
  const { locale, t } = await getDictionnaire();
  const c = t.confirmation;
  const entraineur = type === "entraineur";
  const carte = entraineur ? null : lireCarte((await cookies()).get(COOKIE_CARTE)?.value);
  const etapes = entraineur ? [] : c.suite;

  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col items-center px-5 py-10 text-center">
      <div className="mb-2">
        <LanguageToggle locale={locale} />
      </div>

      {carte && (
        <section aria-label={c.carte} className="mb-8 w-full max-w-72 overflow-hidden rounded-2xl border-2 border-rof-or bg-rof-royal-sombre">
          <div className="flex items-center justify-between px-4 pt-4">
            <Image src="/logo-r.png" alt="Royal On Field" width={44} height={44} />
            <span className="rounded-full border border-rof-poudre px-3 py-1 font-condensed text-sm font-bold uppercase tracking-wide text-white">Prospect</span>
          </div>
          <p className="break-words px-4 pt-6 font-condensed text-5xl font-bold uppercase leading-none text-white">{carte.nom}</p>
          <p className="px-4 pb-6 pt-2 font-condensed text-lg uppercase tracking-wide text-white">
            {[carte.sport === "baseball" ? "Baseball" : carte.sport === "softball" ? "Softball" : "", carte.positions].filter(Boolean).join(" · ")}
          </p>
          <p className="bg-black px-4 py-3 font-condensed text-lg font-bold uppercase tracking-[0.2em] text-rof-or">Earn the crown</p>
        </section>
      )}

      <h1 className="font-condensed text-3xl font-bold uppercase text-rof-texte">{carte ? c.bienvenue : c.titre}</h1>
      {entraineur && <p className="mt-3 text-rof-gris">{c.texteEntraineur}</p>}

      {etapes.length > 0 && (
        <ol className="mt-6 flex w-full flex-col gap-3 text-left">
          {etapes.map((e, n) => (
            <li key={e} className="flex items-start gap-3 text-sm text-rof-texte">
              <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full font-condensed text-base font-bold ${n === 0 ? "bg-rof-or text-black" : "border border-rof-champ text-rof-gris"}`}>
                {n + 1}
              </span>
              <span className="pt-1">{e}</span>
            </li>
          ))}
        </ol>
      )}

      <Link href="/connexion" className="mt-6 inline-flex min-h-11 items-center text-rof-poudre underline">
        {c.retour}
      </Link>
    </main>
  );
}
