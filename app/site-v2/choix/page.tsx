import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { HERO, NIVEAUX, CONTENU, SPORTS } from "@/lib/site-v2/donnees";
import { accueilHref } from "@/lib/site-v2/adresses";
import "./choix.css";

export const metadata: Metadata = {
  title: { absolute: "Royal On Field — Baseball et softball élite au Québec" },
  description: "Royal On Field, Repentigny : programmes élite de baseball et de softball. Choisis ton sport.",
};

/** Accueil de royalonfield.ca : la famille choisit d'abord son sport. */
export default function ChoixSport() {
  // Baseball à gauche (en haut sur téléphone), softball à droite.
  const sports = [...SPORTS].sort((a) => (a === "baseball" ? -1 : 1));
  return (
    <div className="v2">
      <main className="choix">
        <h1 className="choix-marque">
          <span className="choix-nom">
            <Image src="/logo-r.png" alt="" width={44} height={44} priority />
            Royal On Field
          </span>
          <span className="choix-devise">Earn the crown.</span>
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
