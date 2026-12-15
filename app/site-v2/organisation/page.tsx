import { accueilHref } from "@/lib/site-v2/adresses";
import Link from "next/link";
import { Cadre } from "@/components/site-v2/Cadre";
import { Organisation } from "@/components/site-v2/Organisation";
import { CONTENU, sportDe } from "@/lib/site-v2/donnees";
import { metaPage, cheminSport } from "@/lib/site-v2/seo";
import type { Metadata } from "next";
import { chargerEntraineurs } from "@/lib/site-v2/personnel";

export const dynamic = "force-dynamic";
export async function generateMetadata({ searchParams }: { searchParams: Promise<{ sport?: string }> }): Promise<Metadata> {
  const sport = sportDe((await searchParams).sport);
  const baseball = sport === "baseball";
  return metaPage({
    titre: `Organisation et entraîneurs ${baseball ? "baseball" : "softball"} — Royal On Field`,
    description: `La direction et les entraîneurs de Royal On Field ${baseball ? "Baseball" : "Softball"} à Repentigny, et comment nous joindre.`,
    chemin: cheminSport("/organisation", sport),
    sport,
  });
}

export default async function OrganisationPage({ searchParams }: { searchParams: Promise<{ sport?: string }> }) {
  const sport = sportDe((await searchParams).sport);
  const entraineurs = await chargerEntraineurs(sport);
  const c = CONTENU[sport];

  return (
    <Cadre sport={sport}>
      <section className="roster-hero">
        <div className="wrap">
          <Link className="retour" href={accueilHref(sport)}>
            ← Accueil {c.mot.toLowerCase()}
          </Link>
          <div className="kicker">Royal On Field {c.mot} · Repentigny, QC</div>
          <h1>Organisation</h1>
        </div>
      </section>
      <Organisation sport={sport} entraineurs={entraineurs} />
    </Cadre>
  );
}
