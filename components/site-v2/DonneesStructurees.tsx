/** Données structurées (JSON-LD) pour les moteurs de recherche. Le contenu vient du code, jamais d'un visiteur. */
export function DonneesStructurees({ data }: { data: object }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}
