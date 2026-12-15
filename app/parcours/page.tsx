import type { Metadata } from "next";
import Link from "next/link";
import { QuestionnaireParcours } from "@/components/parcours/QuestionnaireParcours";
import { accueilHref } from "@/lib/site-v2/adresses";

type Props = { searchParams: Promise<{ sport?: string }> };

const sportDemande = async (p: Props["searchParams"]) => ((await p).sport === "baseball" ? "baseball" : "softball");

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const sport = await sportDemande(searchParams);
  return {
    title: "Questionnaire de parcours | Royal On Field",
    description: `Calculez la date repère et comparez les parcours vers le ${sport} collégial américain.`,
  };
}

export default async function ParcoursPage({ searchParams }: Props) {
  const sport = await sportDemande(searchParams);
  return (
    <main className="min-h-screen bg-rof-noir">
      <div className="mx-auto flex max-w-3xl flex-wrap items-center justify-between gap-3 px-4 pt-4">
        <Link href={accueilHref(sport)} className="text-sm text-rof-gris underline">
          ← Retour
        </Link>
        <nav aria-label="Choisir le sport" className="flex gap-2 text-sm">
          {(["baseball", "softball"] as const).map((s) => (
            <Link
              key={s}
              href={`/parcours?sport=${s}`}
              aria-current={s === sport ? "page" : undefined}
              className={`rounded-full border px-4 py-1.5 capitalize ${s === sport ? "border-rof-or text-rof-or" : "border-rof-ligne text-rof-gris"}`}
            >
              {s}
            </Link>
          ))}
        </nav>
      </div>
      <QuestionnaireParcours key={sport} sport={sport} />
    </main>
  );
}
