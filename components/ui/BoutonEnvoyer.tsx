"use client";

import { useFormStatus } from "react-dom";

/** Gros bouton d'envoi : réagit dès le toucher, pour qu'on sache que la demande est partie. */
export function BoutonEnvoyer({
  texte,
  variante = "or",
  enCours,
  className = "",
}: {
  texte: string;
  variante?: "or" | "bleu";
  enCours?: boolean;
  className?: string;
}) {
  const { pending } = useFormStatus();
  const occupe = enCours ?? pending;
  return (
    <button
      type="submit"
      disabled={occupe}
      aria-busy={occupe}
      className={`flex min-h-12 w-full items-center justify-center gap-2 rounded-xl px-4 py-3 font-condensed text-lg font-bold uppercase tracking-wider text-black transition-transform active:scale-[0.98] disabled:opacity-70 ${
        variante === "or" ? "bg-rof-or" : "bg-rof-poudre"
      } ${className}`}
    >
      {occupe && <span aria-hidden className="h-4 w-4 animate-spin rounded-full border-2 border-black/30 border-t-black" />}
      {texte}
    </button>
  );
}
