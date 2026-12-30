"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { bouton } from "@/components/ui/boutons";

/** Visionneuse de présentation : une diapo à la fois, boutons, balayage et plein écran (pivoté sur un téléphone tenu droit). */
export function Diaporama({ diapos, titre, en }: { diapos: string[]; titre: string; en: boolean }) {
  const [i, setI] = useState(0);
  const [plein, setPlein] = useState(false);
  const depart = useRef<{ x: number; y: number } | null>(null);
  const aGlisse = useRef(false);
  const dernier = diapos.length - 1;
  const aller = useCallback((pas: number) => setI((v) => Math.min(dernier, Math.max(0, v + pas))), [dernier]);

  useEffect(() => {
    const touche = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") aller(1);
      if (e.key === "ArrowLeft") aller(-1);
      if (e.key === "Escape") setPlein(false);
    };
    window.addEventListener("keydown", touche);
    return () => window.removeEventListener("keydown", touche);
  }, [aller]);

  // Les diapos voisines sont chargées d'avance : « Suivant » s'affiche tout de suite.
  useEffect(() => {
    [i + 1, i + 2, i - 1].forEach((n) => {
      if (diapos[n]) new window.Image().src = diapos[n];
    });
  }, [i, diapos]);

  useEffect(() => {
    if (!plein) return;
    const avant = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = avant;
    };
  }, [plein]);

  const balayage = {
    onTouchStart: (e: React.TouchEvent) => {
      depart.current = e.touches.length === 1 ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null;
      aGlisse.current = false;
    },
    onTouchEnd: (e: React.TouchEvent) => {
      if (!depart.current) return;
      const dx = e.changedTouches[0].clientX - depart.current.x;
      const dy = e.changedTouches[0].clientY - depart.current.y;
      // En plein écran sur un téléphone tenu droit, la diapo est couchée : un balayage vers le haut avance aussi.
      const d = plein && Math.abs(dy) > Math.abs(dx) ? dy : dx;
      if (Math.abs(d) > 40 && (plein || Math.abs(dx) > Math.abs(dy))) {
        aGlisse.current = true;
        aller(d < 0 ? 1 : -1);
      }
    },
  };

  const libelle = `${titre} — ${en ? "slide" : "diapo"} ${i + 1} ${en ? "of" : "sur"} ${diapos.length}`;
  const precedent = en ? "Previous" : "Précédent";
  const suivant = en ? "Next" : "Suivant";

  return (
    <div>
      <button type="button" onClick={() => !aGlisse.current && setPlein(true)} className="block w-full overflow-hidden rounded-lg border border-rof-ligne bg-black" {...balayage}>
        {/* eslint-disable-next-line @next/next/no-img-element -- lien signé du stockage privé */}
        <img src={diapos[i]} alt={libelle} width={1920} height={1080} className="aspect-video w-full object-contain" draggable={false} />
      </button>

      <div className="mt-3 flex items-center justify-between gap-2">
        <button type="button" onClick={() => aller(-1)} disabled={i === 0} className={bouton("secondaire", "lg")}>
          ← {precedent}
        </button>
        <span aria-live="polite" className="font-condensed text-lg font-bold tabular-nums text-rof-texte">
          {i + 1} / {diapos.length}
        </span>
        <button type="button" onClick={() => aller(1)} disabled={i === dernier} className={bouton("primaire", "lg")}>
          {suivant} →
        </button>
      </div>
      <button type="button" onClick={() => setPlein(true)} className={`${bouton("neutre", "lg")} mt-3 w-full`}>
        ⛶ {en ? "Full screen" : "Plein écran"}
      </button>

      {plein && (
        <div role="dialog" aria-modal="true" aria-label={libelle} className="fixed inset-0 z-[60] touch-none bg-black" {...balayage}>
          {/* eslint-disable-next-line @next/next/no-img-element -- lien signé du stockage privé */}
          <img
            src={diapos[i]}
            alt={libelle}
            draggable={false}
            className="h-full w-full max-w-none object-contain portrait:absolute portrait:left-1/2 portrait:top-1/2 portrait:h-[100vw] portrait:w-[100dvh] portrait:-translate-x-1/2 portrait:-translate-y-1/2 portrait:rotate-90"
          />
          {/* Toucher : moitié gauche (ou haut) recule, moitié droite (ou bas) avance. */}
          <button type="button" aria-label={precedent} onClick={() => !aGlisse.current && aller(-1)} className="absolute left-0 top-0 h-full w-1/2 portrait:h-1/2 portrait:w-full" />
          <button type="button" aria-label={suivant} onClick={() => !aGlisse.current && aller(1)} className="absolute bottom-0 right-0 h-full w-1/2 portrait:h-1/2 portrait:w-full" />
          <button
            type="button"
            onClick={() => setPlein(false)}
            aria-label={en ? "Close" : "Fermer"}
            className="absolute right-3 top-[calc(env(safe-area-inset-top)+0.75rem)] flex h-12 w-12 items-center justify-center rounded-full border border-white/40 bg-black/70 text-2xl text-white"
          >
            ✕
          </button>
        </div>
      )}
    </div>
  );
}
