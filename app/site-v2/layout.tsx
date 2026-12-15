import type { Metadata } from "next";
import { Bebas_Neue, Barlow } from "next/font/google";
import { SITE_PUBLIC } from "@/lib/site-v2/seo";
import "./site-v2.css";

// Titres : Bebas Neue. Texte courant : Barlow (400 et 500). Chargées seulement pour le site public.
const barlow = Barlow({ variable: "--font-barlow", subsets: ["latin"], weight: ["400", "500"], display: "swap" });
const bebas = Bebas_Neue({ variable: "--font-bebas", subsets: ["latin"], weight: "400", display: "swap" });

const TITRE = "Royal On Field — Baseball et softball élite au Québec";
const DESCRIPTION = "Programme élite de baseball et softball du Québec. Équipes, calendrier, recrutement et engagements universitaires.";

// Les adresses canoniques et les aperçus de partage (Facebook, Messenger) pointent vers royalonfield.ca, jamais vers l'adresse technique du serveur.
export const metadata: Metadata = {
  metadataBase: new URL(SITE_PUBLIC),
  title: { absolute: TITRE },
  description: DESCRIPTION,
  openGraph: { type: "website", locale: "fr_CA", siteName: "Royal On Field", title: TITRE, description: DESCRIPTION, images: ["/photos/cercle-equipe.jpg"] },
  twitter: { card: "summary_large_image", title: TITRE, description: DESCRIPTION, images: ["/photos/cercle-equipe.jpg"] },
};

export default function SiteV2Layout({ children }: { children: React.ReactNode }) {
  return <div className={`${bebas.variable} ${barlow.variable}`}>{children}</div>;
}
