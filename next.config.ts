import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // pdfkit lit ses polices (.afm) dans node_modules : il ne doit pas être empaqueté.
  serverExternalPackages: ["pdfkit"],
  // Navigation dans l'app : une page déjà vue se réaffiche tout de suite pendant 30 s, et les onglets du bas
  // sont préparés d'avance. Toute action (présence, sondage, fiche, langue…) vide ce cache.
  experimental: { staleTimes: { dynamic: 30, static: 60 } },
  // Adresse principale : royalonfield.ca (le .com et les www y redirigent).
  // Accueil de royalonfield.ca : le choix du sport (l'adresse reste royalonfield.ca/), puis /baseball ou /softball. La connexion à ROF Connect reste sur /connexion ;
  // rof-connect.vercel.app/ garde la page de connexion. Pour revenir en arrière : retirer ce bloc.
  async rewrites() {
    return {
      beforeFiles: [
        { source: "/", has: [{ type: "host", value: "royalonfield.ca" }], destination: "/site-v2/choix" },
        // Adresses finales du site public (les pages vivent dans app/site-v2).
        { source: "/baseball", destination: "/site-v2?sport=baseball" },
        { source: "/softball", destination: "/site-v2" },
        { source: "/equipes/:id", destination: "/site-v2/equipes/:id" },
        { source: "/varsity", destination: "/site-v2/varsity" },
        { source: "/centre-entrainement", destination: "/site-v2/centre-entrainement" },
        { source: "/organisation", destination: "/site-v2/organisation" },
        { source: "/calendrier", destination: "/site-v2/calendrier" },
        { source: "/rof-connect", destination: "/site-v2/rof-connect" },
        { source: "/joindre", destination: "/site-v2/joindre" },
        { source: "/coaches", destination: "/site-v2/coaches" },
        { source: "/lfjmq", destination: "/lfjmq/fr" },
        { source: "/lfjmq/:p(equipes|meneuses|finale|divisions|inscription)", destination: "/lfjmq/fr/:p" },
        { source: "/lfjmq/en/teams", destination: "/lfjmq/en/equipes" },
        { source: "/lfjmq/en/leaders", destination: "/lfjmq/en/meneuses" },
        { source: "/lfjmq/en/final", destination: "/lfjmq/en/finale" },
        { source: "/lfjmq/en/register", destination: "/lfjmq/en/inscription" },
      ],
      afterFiles: [],
      fallback: [],
    };
  },
  async redirects() {
    return [
      // Anciens liens « /?sport=… » → la page du sport.
      { source: "/", has: [{ type: "host", value: "royalonfield.ca" }, { type: "query", key: "sport", value: "baseball" }], destination: "/baseball", permanent: false },
      { source: "/", has: [{ type: "host", value: "royalonfield.ca" }, { type: "query", key: "sport", value: "softball" }], destination: "/softball", permanent: false },
      // Portail CA (app indépendante, portail-ca.vercel.app) : royalonfield.ca/ca y mène directement. Temporaire (307) pour pouvoir changer la cible.
      { source: "/ca", destination: "https://portail-ca.vercel.app/ca", permanent: false },
      { source: "/ca/:path*", destination: "https://portail-ca.vercel.app/ca/:path*", permanent: false },
      { source: "/:path*", has: [{ type: "host", value: "royalonfield.com" }], destination: "https://royalonfield.ca/:path*", permanent: true },
      { source: "/:path*", has: [{ type: "host", value: "www.royalonfield.com" }], destination: "https://royalonfield.ca/:path*", permanent: true },
      { source: "/:path*", has: [{ type: "host", value: "www.royalonfield.ca" }], destination: "https://royalonfield.ca/:path*", permanent: true },
      // Le nouveau site public remplace l'ancienne page /programme (redirection temporaire : l'ancienne page reste dans le code, pour revenir en arrière il suffit de retirer cette ligne).
      { source: "/programme", has: [{ type: "host", value: "royalonfield.ca" }], destination: "/", permanent: false },
      { source: "/programme", destination: "/softball", permanent: false },
      // Anciennes adresses /site-v2/… → adresses finales (308). L'accueil /site-v2 est redirigé dans proxy.ts (pour retirer ?sport=).
      { source: "/site-v2/equipes/:id", destination: "/equipes/:id", permanent: true },
      { source: "/site-v2/varsity", destination: "/varsity", permanent: true },
      { source: "/site-v2/centre-entrainement", destination: "/centre-entrainement", permanent: true },
      { source: "/site-v2/organisation", destination: "/organisation", permanent: true },
      { source: "/site-v2/calendrier", destination: "/calendrier", permanent: true },
      { source: "/site-v2/rof-connect", destination: "/rof-connect", permanent: true },
      { source: "/site-v2/joindre", destination: "/joindre", permanent: true },
      { source: "/site-v2/coaches", destination: "/coaches", permanent: true },
      { source: "/lfjmq/fr", destination: "/lfjmq", permanent: true },
      { source: "/lfjmq/fr/:p", destination: "/lfjmq/:p", permanent: true },
      { source: "/lfjmq/en/equipes", destination: "/lfjmq/en/teams", permanent: true },
      { source: "/lfjmq/en/meneuses", destination: "/lfjmq/en/leaders", permanent: true },
      { source: "/lfjmq/en/finale", destination: "/lfjmq/en/final", permanent: true },
      { source: "/lfjmq/en/inscription", destination: "/lfjmq/en/register", permanent: true },
      { source: "/lfjmq/horaire", destination: "/lfjmq", permanent: true },
      { source: "/lfjmq/classement", destination: "/lfjmq#classement", permanent: true },
      { source: "/lfjmq/resumes", destination: "/lfjmq/finale", permanent: true },
    ];
  },
};

export default nextConfig;
