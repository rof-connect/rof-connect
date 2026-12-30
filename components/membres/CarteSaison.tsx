import Link from "next/link";
import { CATEGORIES, type CategorieId } from "@/lib/presentations-saison";
import { bouton } from "@/components/ui/boutons";

const lien = (c: CategorieId) => `/membres/saison-2027?c=${c}`;

/** Carte de l'accueil : la présentation de la saison 2027 de la catégorie de la joueuse, et les trois autres. */
export function CarteSaison({ categorie, vignette, en }: { categorie: CategorieId | null; vignette: string | null; en: boolean }) {
  const mienne = CATEGORIES.find((c) => c.id === categorie) ?? null;
  const vers = lien(mienne?.id ?? "10u");
  const autres = mienne ? CATEGORIES.filter((c) => c.id !== mienne.id) : CATEGORIES;

  return (
    <section aria-label={en ? "2027 season presentation" : "Présentation de la saison 2027"} className="mt-6 overflow-hidden rounded-xl border-2 border-rof-or bg-rof-blanc">
      {vignette && (
        <Link href={vers} className="block">
          {/* eslint-disable-next-line @next/next/no-img-element -- lien signé du stockage privé */}
          <img src={vignette} alt="" width={640} height={360} className="aspect-video w-full object-cover" />
        </Link>
      )}
      <div className="p-4">
        <p className="font-condensed text-xs font-bold uppercase tracking-[0.2em] text-rof-or">
          {en ? "2027 season · Preview" : "Saison 2027 · Version démonstration"}
        </p>
        <p className="mt-1 font-condensed text-2xl font-bold uppercase leading-tight text-rof-texte">
          {mienne
            ? en ? `Your ${mienne.nom} presentation` : `Ta présentation ${mienne.nom}`
            : en ? "Season presentations" : "Présentations de saison"}
        </p>
        <p className="mt-2 rounded-lg border border-rof-or px-3 py-2 text-sm text-rof-texte">
          <strong className="text-rof-or">{en ? "Subject to change." : "Sujet à changement."}</strong>{" "}
          {en ? "Some dates and details will be adjusted." : "Certaines dates et certains détails seront ajustés."}
        </p>
        <Link href={vers} className={`${bouton("primaire", "lg")} mt-3 w-full`}>
          {en ? "View the presentation" : "Voir la présentation"}
        </Link>
        <p className="mt-3 text-xs text-rof-gris">{mienne ? (en ? "Other age groups" : "Les autres catégories") : en ? "Choose an age group" : "Choisis une catégorie"}</p>
        <div className="mt-1 flex flex-wrap gap-2">
          {autres.map((c) => (
            <Link key={c.id} href={lien(c.id)} className={bouton("secondaire", "md")}>
              {c.nom}
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
