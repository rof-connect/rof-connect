"use client";

import { useActionState } from "react";
import { gererAccesParent } from "@/app/membres/admin/joueurs/actions";
import { bouton } from "@/components/ui/boutons";

const depart = { ok: false, message: "" };

/** Direction : ajouter un deuxième parent à une joueuse, lui renvoyer son accès ou le retirer. */
export function AccesParents({ profileId, principal, parents }: { profileId: string; principal: string | null; parents: { id: string; email: string }[] }) {
  const [etat, action, enCours] = useActionState((_p: typeof depart, f: FormData) => gererAccesParent(f), depart);
  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm text-rof-texte">
        <span className="text-rof-gris">Compte principal : </span>
        <span className="break-all">{principal ?? "aucun courriel"}</span>
      </p>
      {parents.map((p) => (
        <form key={p.id} action={action} className="flex flex-col gap-2 rounded-lg bg-rof-craie p-3">
          <input type="hidden" name="profile_id" value={profileId} />
          <input type="hidden" name="parent_id" value={p.id} />
          <p className="break-all text-sm text-rof-texte">{p.email}</p>
          <div className="flex flex-wrap gap-2">
            <button type="submit" name="geste" value="renvoyer" disabled={enCours} className={bouton("secondaire")}>
              Renvoyer l&apos;accès
            </button>
            <button
              type="submit"
              name="geste"
              value="retirer"
              disabled={enCours}
              className={bouton("danger")}
              onClick={(e) => {
                if (!confirm(`Retirer l'accès de ${p.email} ?`)) e.preventDefault();
              }}
            >
              Retirer l&apos;accès
            </button>
          </div>
        </form>
      ))}
      <form action={action} className="flex flex-col gap-2">
        <input type="hidden" name="profile_id" value={profileId} />
        <label className="text-xs font-semibold uppercase tracking-wide text-rof-gris" htmlFor="courriel-parent">
          Courriel du parent à ajouter
        </label>
        <input id="courriel-parent" name="email" type="email" required className="w-full rounded-xl border border-rof-ligne bg-rof-craie px-3 py-2.5 text-sm text-rof-texte" />
        <button type="submit" name="geste" value="ajouter" disabled={enCours} className={`${bouton("succes", "md")} self-start`}>
          {enCours ? "Un instant…" : "+ Ajouter ce parent"}
        </button>
        <p className="text-xs text-rof-gris">
          Le parent reçoit un courriel pour choisir son mot de passe. Le compte principal reçoit une confirmation. L&apos;accès couvre tous les enfants de ce compte.
        </p>
      </form>
      <p role="status" className={`text-sm ${etat.ok ? "text-rof-gazon" : "text-rof-rouge"}`}>{etat.message}</p>
    </div>
  );
}
