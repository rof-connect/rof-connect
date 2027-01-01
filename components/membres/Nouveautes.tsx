import Link from "next/link";
import type { IconeNouveaute, Nouveaute } from "@/lib/nouveautes";

const ICONES: Record<IconeNouveaute, string> = {
  document: "M7 3h7l5 5v13H7zM14 3v5h5M10 13h6M10 17h6",
  tests: "M4 19h16M7 19v-6M12 19V7M17 19v-9",
  presentation: "M4 5h16v11H4zM12 16v5M8 21h8",
  northProspect: "M12 3l2.7 5.6 6.1.8-4.5 4.2 1.1 6-5.4-3-5.4 3 1.1-6-4.5-4.2 6.1-.8z",
  bras: "M6 7v10M18 7v10M3 9v6M21 9v6M6 12h12",
};

/** Les ajouts des deux dernières semaines : une icône à toucher par nouveauté. */
export function Nouveautes({ titre, items }: { titre: string; items: Nouveaute[] }) {
  if (items.length === 0) return null;
  const style = "flex flex-col items-center gap-2 rounded-2xl border border-rof-or bg-rof-blanc px-2 py-3 text-center active:scale-[0.97]";
  return (
    <section aria-label={titre} className="mt-6">
      <p className="font-condensed text-xs font-bold uppercase tracking-[0.2em] text-rof-or">{titre}</p>
      <div className="mt-2 grid grid-cols-3 gap-2">
        {items.map((n) => {
          const contenu = (
            <>
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-rof-royal text-white">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d={ICONES[n.icone]} />
                </svg>
              </span>
              <span className="line-clamp-2 font-condensed text-sm font-bold uppercase leading-tight text-rof-texte">{n.titre}</span>
            </>
          );
          return n.fichier ? (
            <a key={n.cle} href={n.href} target="_blank" rel="noreferrer" title={n.titre} className={style}>
              {contenu}
            </a>
          ) : (
            <Link key={n.cle} href={n.href} title={n.titre} className={style}>
              {contenu}
            </Link>
          );
        })}
      </div>
    </section>
  );
}
