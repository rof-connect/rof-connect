"use client";

// Envoi volontaire des résultats vers North Prospect. Rien ne part sans le choix et l'accord de la famille,
// et ROF n'enregistre rien : le bouton ouvre North Prospect, où la joueuse confirme dans son propre compte.
import { useState } from "react";
import { bouton } from "@/components/ui/boutons";
import { lienNorthProspect, type ResultatNP } from "@/lib/north-prospect";
import { TESTS } from "@/lib/tests-physiques";

export function EnvoiNorthProspect({ resultats, moinsDe14, locale }: { resultats: ResultatNP[]; moinsDe14: boolean; locale: string }) {
  const en = locale === "en";
  const [choix, setChoix] = useState<string[]>(resultats.map((r) => r.cle));
  const [accord, setAccord] = useState(false);
  const choisis = resultats.filter((r) => choix.includes(r.cle));
  const pret = accord && choisis.length > 0;

  return (
    <details className="mt-4 rounded-lg border border-rof-or p-3">
      <summary className="min-h-11 cursor-pointer content-center font-condensed text-lg font-bold uppercase text-rof-texte">
        {en ? "Send my results to North Prospect" : "Envoyer mes résultats à North Prospect"}
      </summary>
      <p className="mt-2 text-sm text-rof-texte">
        {en
          ? "North Prospect is a Canadian recruiting platform for softball and baseball. An account is free and optional: it changes nothing at ROF."
          : "North Prospect est une plateforme canadienne de recrutement en softball et en baseball. Le compte est gratuit et facultatif : il ne change rien à ta place à ROF."}
      </p>
      <p className="mt-2 text-sm text-rof-gris">
        {en
          ? "To be transparent: some people who run ROF are also involved in North Prospect."
          : "Par transparence : des personnes qui dirigent ROF participent aussi à North Prospect."}
      </p>

      <fieldset className="mt-3">
        <legend className="text-sm font-semibold text-rof-texte">{en ? "Results to send (your best)" : "Résultats à envoyer (tes meilleurs)"}</legend>
        {resultats.map((r) => {
          const def = TESTS.find((t) => t.cle === r.test)!;
          return (
            <label key={r.cle} className="flex min-h-11 items-center gap-3 text-sm text-rof-texte">
              <input
                type="checkbox"
                className="h-5 w-5 shrink-0"
                checked={choix.includes(r.cle)}
                onChange={(e) => setChoix((c) => (e.target.checked ? [...c, r.cle] : c.filter((x) => x !== r.cle)))}
              />
              <span className="flex-1">{en ? def.nomEn : def.nom}</span>
              <span className="font-condensed text-lg font-bold tabular-nums">
                {r.valeur.toFixed(def.dec)} {def.unite}
              </span>
            </label>
          );
        })}
      </fieldset>

      <ul className="mt-2 list-disc pl-5 text-sm text-rof-gris">
        <li>
          {en
            ? "Shown to the public once the account is approved: name, grad year, position, province, place in the rankings, and the profile photo if you add one."
            : "Visible par tous une fois le compte approuvé : le nom, la cohorte, la position, la province, la place au classement, et la photo de profil si tu en ajoutes une."}
        </li>
        <li>
          {en
            ? "Your results count toward the rankings. By default, only verified college coaches can see them."
            : "Tes résultats comptent dans le classement. Par défaut, seuls les entraîneurs universitaires vérifiés peuvent les voir."}
        </li>
        <li>
          {en
            ? "You can leave the rankings or delete your account at any time on North Prospect."
            : "Tu peux te retirer du classement ou supprimer ton compte en tout temps sur North Prospect."}
        </li>
      </ul>

      <label className="mt-3 flex min-h-11 items-start gap-3 text-sm text-rof-texte">
        <input type="checkbox" className="mt-0.5 h-5 w-5 shrink-0" checked={accord} onChange={(e) => setAccord(e.target.checked)} />
        <span>
          {moinsDe14
            ? en
              ? "I am this player’s parent or guardian and I agree to send the selected results to North Prospect."
              : "Je suis le parent ou le tuteur de cette joueuse et j’accepte d’envoyer les résultats choisis à North Prospect."
            : en
              ? "I am the player (14 or older) or her parent, and I agree to send the selected results to North Prospect."
              : "Je suis la joueuse (14 ans ou plus) ou son parent, et j’accepte d’envoyer les résultats choisis à North Prospect."}
        </span>
      </label>
      {moinsDe14 && (
        <p className="mt-1 text-sm text-rof-gris">
          {en
            ? "Under 14, North Prospect will also email a parent to confirm. Nothing is public before that."
            : "Avant 14 ans, North Prospect enverra aussi un courriel à un parent pour confirmer. Rien n’est public avant."}
        </p>
      )}

      {pret ? (
        <a href={lienNorthProspect(choisis, locale)} target="_blank" rel="noopener noreferrer" className={`${bouton("primaire", "md")} mt-3`}>
          {en ? "Send" : "Envoyer"}
        </a>
      ) : (
        <button type="button" disabled className={`${bouton("primaire", "md")} mt-3 opacity-50`}>
          {en ? "Send" : "Envoyer"}
        </button>
      )}
      <p className="mt-2 text-xs text-rof-gris">
        {en ? "North Prospect opens in a new tab. You confirm there, in your own account." : "North Prospect s’ouvre dans un nouvel onglet. Tu confirmes là-bas, dans ton propre compte."}
      </p>
    </details>
  );
}
