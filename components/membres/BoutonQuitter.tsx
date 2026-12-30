"use client";

import { deconnecter } from "@/app/connexion/actions";
import { couperNotifications } from "@/lib/appareil";

/** Déconnexion : le téléphone cesse d'abord de recevoir les notifications du compte. */
export function BoutonQuitter({ libelle }: { libelle: string }) {
  return (
    <form
      action={async () => {
        await Promise.race([couperNotifications().catch(() => {}), new Promise((fin) => setTimeout(fin, 3000))]);
        await deconnecter();
      }}
      className="shrink-0"
    >
      <button type="submit" className="-my-2 min-h-11 text-sm text-rof-gris underline">
        {libelle}
      </button>
    </form>
  );
}
