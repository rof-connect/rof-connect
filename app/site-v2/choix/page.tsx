import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { HERO, NIVEAUX, CONTENU, SPORTS } from "@/lib/site-v2/donnees";
import { accueilHref } from "@/lib/site-v2/adresses";
import { DonneesStructurees } from "@/components/site-v2/DonneesStructurees";
import { metaPage, organisationJsonLd } from "@/lib/site-v2/seo";
import "./choix.css";

export const metadata: Metadata = metaPage({
  titre: "Royal On Field — Baseball et softball élite au Québec",
  description: "Royal On Field, Repentigny : programmes élite de baseball (8U à Prep School) et de softball (10U à Varsity), avec parcours vers les collèges et universités. Choisis ton sport.",
  chemin: "/",
});

/** Accueil de royalonfield.ca : la famille choisit d'abord son sport. */
export default function ChoixSport() {
  // Baseball à gauche (en haut sur téléphone), softball à droite.
  const sports = [...SPORTS].sort((a) => (a === "baseball" ? -1 : 1));
  return (
    <div className="v2">
      <DonneesStructurees data={organisationJsonLd()} />
      <main className="choix">
        <h1 className="choix-marque">
          <span className="choix-nom">
            <Image src="/logo-r.png" alt="" width={44} height={44} priority />
            Royal On Field
          </span>
          <span className="choix-devise">Earn the crown.</span>
          <span className="choix-signature">
            Deux sports. Une organisation. Une culture d&apos;excellence.
            <span className="choix-lieu">Repentigny, Québec, Canada.</span>
          </span>
        </h1>

        {sports.map((s) => (
          <Link key={s} href={accueilHref(s)} className={`choix-volet choix-${s}`}>
            <Image
              src={HERO[s].src}
              alt=""
              fill
              priority
              quality={70}
              sizes="(max-width: 800px) 100vw, 65vw"
              style={{ objectPosition: HERO[s].position }}
            />
            <span className="choix-texte">
              <span className="choix-sport">{CONTENU[s].mot}</span>
              <span className="choix-ages">{NIVEAUX[s]}</span>
              <span className="choix-bouton">Entrer au {CONTENU[s].mot.toLowerCase()} →</span>
            </span>
          </Link>
        ))}

        <Link href="/connexion" className="choix-connexion">
          ROF Connect · Se connecter
        </Link>
      </main>
    </div>
  );
}
