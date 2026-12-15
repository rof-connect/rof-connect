"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { accueilHref } from "@/lib/site-v2/adresses";
import { liensUtilitaires } from "@/lib/site-v2/menu";

type Props = { sport: "softball" | "baseball"; base?: string; langue?: "fr" | "en" };

/** En-tête collant : logo, navigation et menu mobile. */
export function Entete({ sport, base = "", langue = "fr" }: Props) {
  const [ouvert, setOuvert] = useState(false);
  const ferme = () => setOuvert(false);

  return (
    <header className="main">
      <div className="wrap">
        <a className="brand" href={`${base}#top`}>
          <Image src="/logo-r.png" alt="" width={46} height={46} priority />
          <div className="name">
            ROYAL ON FIELD<small>{sport === "softball" ? "SOFTBALL" : "BASEBALL"}</small>
          </div>
        </a>
        <nav className={`primary${ouvert ? " open" : ""}`} id="nav" aria-label={langue === "en" ? "Main navigation" : "Navigation principale"} lang={langue}>
          {langue === "en" ? (
            <>
              <a href="#commitments" onClick={ferme}>Commitments</a>
              <a href="#events" onClick={ferme}>Events</a>
              <a href="#staff" onClick={ferme}>Staff</a>
              <a href="#contact" onClick={ferme}>Contact</a>
              <Link className="cta" href="/connexion" onClick={ferme}>ROF Connect</Link>
              <hr className="nav-sep" aria-hidden />
              <Link className="nav-util" href={accueilHref(sport)} lang="fr" onClick={ferme}>Version française</Link>
            </>
          ) : (
            <>
              <a href={`${base}#equipes`} onClick={ferme}>Équipes</a>
              <a href={`${base}#calendrier`} onClick={ferme}>Calendrier</a>
              <a href={`${base}#recrutement`} onClick={ferme}>Recrutement</a>
              <a href={`${base}#engagements`} onClick={ferme}>{sport === "baseball" ? "Engagements" : "Engagements universitaires"}</a>
              <Link className="cta" href="/connexion" onClick={ferme}>ROF Connect</Link>
              <hr className="nav-sep" aria-hidden />
              {liensUtilitaires(sport).map((l) => (
                <Link key={l.label} className="nav-util" href={l.href} lang={l.lang} onClick={ferme}>{l.label}</Link>
              ))}
            </>
          )}
        </nav>
        <button
          type="button"
          className="burger"
          aria-label={langue === "en" ? (ouvert ? "Close menu" : "Open menu") : ouvert ? "Fermer le menu" : "Ouvrir le menu"}
          aria-expanded={ouvert}
          aria-controls="nav"
          onClick={() => setOuvert((o) => !o)}
        >
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden>
            <path d={ouvert ? "M5 5l14 14M19 5 5 19" : "M3 6h18M3 12h18M3 18h18"} />
          </svg>
        </button>
      </div>
    </header>
  );
}
