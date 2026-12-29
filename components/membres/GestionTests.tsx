"use client";

import { useActionState } from "react";
import { enregistrerSeance, supprimerSeance, type EtatSeance } from "@/app/membres/admin/joueurs/tests-actions";
import { bouton } from "@/components/ui/boutons";
import { BoutonDeuxTemps } from "@/components/ui/BoutonDeuxTemps";
import { CATEGORIES, TESTS, type Categorie, type Resultat } from "@/lib/tests-physiques";

const champ = "w-full rounded-lg border border-rof-ligne bg-rof-craie px-3 py-2 text-sm text-rof-texte";
const jour = (d: string) => new Date(d + "T12:00:00").toLocaleDateString("fr-CA", { day: "numeric", month: "long", year: "numeric" });

/** Direction : ajouter, corriger et supprimer les séances de tests d'une joueuse. */
export function GestionTests({ profileId, resultats, categorieParDefaut }: { profileId: string; resultats: Resultat[]; categorieParDefaut: Categorie }) {
  const dates = [...new Set(resultats.map((r) => r.date_test))].sort().reverse();
  return (
    <div className="flex flex-col gap-3">
      {dates.map((date) => {
        const seance = resultats.filter((r) => r.date_test === date);
        return (
          <details key={date} className="rounded-lg border border-rof-ligne p-3">
            <summary className="cursor-pointer py-1 text-sm font-semibold text-rof-texte">
              {jour(date)} · {seance[0].categorie} · {seance.length} résultat{seance.length > 1 ? "s" : ""}
            </summary>
            <FormSeance profileId={profileId} date={date} seance={seance} categorie={seance[0].categorie} />
            <form action={supprimerSeance} className="mt-3">
              <input type="hidden" name="profile_id" value={profileId} />
              <input type="hidden" name="date_test" value={date} />
              <BoutonDeuxTemps libelle="Supprimer la séance" confirmer="Confirmer la suppression" variante="danger" />
            </form>
          </details>
        );
      })}

      <details open={dates.length === 0} className="rounded-lg border border-rof-ligne p-3">
        <summary className="cursor-pointer py-1 text-sm font-semibold text-rof-poudre">+ Nouvelle séance</summary>
        <FormSeance profileId={profileId} date="" seance={[]} categorie={categorieParDefaut} />
      </details>
    </div>
  );
}

function FormSeance({ profileId, date, seance, categorie }: { profileId: string; date: string; seance: Resultat[]; categorie: Categorie }) {
  const [etat, action, enCours] = useActionState<EtatSeance, FormData>(enregistrerSeance, { ok: false, message: "", essai: 0 });
  // React vide le formulaire après l'envoi : en cas de refus, on remet ce qui avait été saisi.
  const valeur = (cle: string, defaut: string) => etat.saisie?.[cle] ?? defaut;
  return (
    <form key={etat.essai} action={action} className="mt-3 flex flex-col gap-3">
      <input type="hidden" name="profile_id" value={profileId} />
      <input type="hidden" name="date_origine" value={date} />
      <div className="grid grid-cols-2 gap-2">
        <label className="flex flex-col gap-1 text-xs text-rof-gris">
          Date du test
          <input name="date_test" type="date" required defaultValue={valeur("date_test", date)} className={champ} />
        </label>
        <label className="flex flex-col gap-1 text-xs text-rof-gris">
          Catégorie
          <select name="categorie" defaultValue={valeur("categorie", categorie)} className={champ}>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </label>
        {TESTS.map((t) => (
          <label key={t.cle} className="flex flex-col gap-1 text-xs text-rof-gris">
            {t.nom} ({t.unite})
            <input
              name={t.cle}
              inputMode="decimal"
              maxLength={7}
              defaultValue={valeur(t.cle, String(seance.find((r) => r.test === t.cle)?.valeur ?? ""))}
              className={champ}
            />
          </label>
        ))}
      </div>
      <button type="submit" disabled={enCours} className={`${bouton("primaire", "md")} self-start`}>
        {enCours ? "Enregistrement…" : "Enregistrer"}
      </button>
      {etat.message && (
        <p role="status" className={`text-sm ${etat.ok ? "text-rof-gazon" : "text-rof-rouge"}`}>
          {etat.message}
        </p>
      )}
    </form>
  );
}
