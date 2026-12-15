import type { Metadata } from "next";
import { HERO, INSTAGRAM, FACEBOOK, TIKTOK, type Sport } from "@/lib/site-v2/donnees";

/** Adresse publique du site : les aperçus de partage et les adresses canoniques pointent toujours ici. */
export const SITE_PUBLIC = "https://royalonfield.ca";

const IMAGE_COMMUNE = "/photos/cercle-equipe.jpg";

/**
 * Métadonnées complètes d'une page publique : titre, description, adresse canonique, aperçu Facebook/Messenger et X.
 * (Une page qui définit son propre openGraph remplace celui du gabarit : on le redéfinit donc à chaque fois.)
 */
export function metaPage(o: { titre: string; description: string; chemin: string; sport?: Sport; image?: string }): Metadata {
  const image = o.image ?? (o.sport ? HERO[o.sport].src : IMAGE_COMMUNE);
  return {
    title: { absolute: o.titre },
    description: o.description,
    alternates: { canonical: o.chemin },
    openGraph: {
      type: "website",
      locale: "fr_CA",
      siteName: "Royal On Field",
      title: o.titre,
      description: o.description,
      url: o.chemin,
      images: [{ url: image, alt: "Athlètes de Royal On Field" }],
    },
    twitter: { card: "summary_large_image", title: o.titre, description: o.description, images: [image] },
  };
}

/** Chemin canonique d'une page à deux versions : le softball est la version par défaut (sans paramètre). */
export const cheminSport = (chemin: string, sport: Sport) => (sport === "baseball" ? `${chemin}?sport=baseball` : chemin);

/** Données structurées de l'organisation (Google : nom, logo, ville, réseaux). */
export function organisationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "SportsOrganization",
    name: "Royal On Field",
    alternateName: ["Royal On Field Baseball", "Royal On Field Softball", "ROF"],
    url: SITE_PUBLIC,
    logo: `${SITE_PUBLIC}/logo-r.png`,
    image: `${SITE_PUBLIC}${IMAGE_COMMUNE}`,
    description: "Programme élite de baseball et de softball à Repentigny, Québec : équipes de 8U à Prep School et de 10U à Varsity, parcours vers les collèges et universités.",
    sport: ["Baseball", "Softball"],
    slogan: "Earn the crown.",
    email: "royal@lentrepotdubaseball.com",
    address: { "@type": "PostalAddress", addressLocality: "Repentigny", addressRegion: "QC", addressCountry: "CA" },
    areaServed: ["Lanaudière", "Québec", "Canada"],
    sameAs: [INSTAGRAM, FACEBOOK, TIKTOK].filter(Boolean),
  };
}

export function equipeJsonLd(o: { nom: string; sport: Sport; chemin: string; saison: number }) {
  return {
    "@context": "https://schema.org",
    "@type": "SportsTeam",
    name: `Royal On Field ${o.nom}`,
    sport: o.sport === "baseball" ? "Baseball" : "Softball",
    url: `${SITE_PUBLIC}${o.chemin}`,
    description: `${o.nom}, saison ${o.saison}, programme ${o.sport === "baseball" ? "de baseball" : "de softball"} Royal On Field à Repentigny, Québec.`,
    parentOrganization: { "@type": "SportsOrganization", name: "Royal On Field", url: SITE_PUBLIC },
  };
}
