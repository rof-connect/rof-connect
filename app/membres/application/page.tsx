import type { Metadata } from "next";
import { GuideApp } from "@/components/membres/AppTelephone";
import { getDictionnaire } from "@/lib/i18n/server";

export const metadata: Metadata = { title: "Application" };

export default async function ApplicationPage() {
  const { locale } = await getDictionnaire();
  const en = locale === "en";
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col px-5 py-8">
      <p className="font-condensed text-sm uppercase tracking-[0.3em] text-rof-poudre">ROF Connect</p>
      <h1 className="mt-1 font-condensed text-3xl font-bold uppercase text-rof-texte">{en ? "On your phone" : "Sur ton téléphone"}</h1>
      <GuideApp en={en} />
    </main>
  );
}
