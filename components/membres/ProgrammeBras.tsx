"use client";

import { useState } from "react";
import { bouton } from "@/components/ui/boutons";
import { VideoExercice } from "@/components/membres/VideoExercice";
import { BLOCS, ERREURS, GROUPES, MECANIQUE, PROGRESSION, texteBras, totalLancers, type GroupeBras, type LangueBras } from "@/lib/programme-bras";

const titre = "font-condensed text-2xl font-bold uppercase leading-tight text-rof-texte";
const carte = "rounded-2xl border border-rof-ligne bg-rof-blanc p-4";

const LIBELLES = {
  fr: {
    mecanique: "Comment fonctionne un bon lancer", erreurs: "Les erreurs fréquentes", pourGroupe: "Quantités pour ton groupe d'âge :", groupe: "Groupe d'âge",
    combien: "Combien de lancers?", semaine: "Semaine", semaines: "Semaines", et: "et", a: "à", jourA: "Jour A", jourC: "Jour C", effort: "Effort au Jour C", exercices: "Exercices du Jour C", aller: "Aller à une séance",
    note: "« 3 × 5 » veut dire 3 exercices, 5 lancers chacun. Au Jour A, l'effort reste à 50 %. À la semaine 5, fais aussi une série de moins à chaque exercice des Jours A et B.",
  },
  en: {
    mecanique: "How a good throw works", erreurs: "Common mistakes", pourGroupe: "Amounts for your age group:", groupe: "Age group",
    combien: "How many throws?", semaine: "Week", semaines: "Weeks", et: "and", a: "to", jourA: "Day A", jourC: "Day C", effort: "Day C effort", exercices: "Day C exercises", aller: "Go to a session",
    note: "“3 × 5” means 3 exercises, 5 throws each. On Day A, effort stays at 50%. In week 5, also do one less set of each Day A and Day B exercise.",
  },
};

/** groupe : celui de la joueuse. null (personnel, ou âge inconnu) : les deux groupes sont offerts au choix. */
export function ProgrammeBras({ groupe, langue }: { groupe: GroupeBras | null; langue: LangueBras }) {
  const L = LIBELLES[langue];
  const t = (s: string) => texteBras(s, langue);
  const [choisi, setChoisi] = useState<GroupeBras>(groupe ?? "jeune");
  const actif = groupe ?? choisi;

  return (
    <>
      <section aria-labelledby="b-lancer" className="flex flex-col gap-3">
        <h2 id="b-lancer" className={titre}>{L.mecanique}</h2>
        <ol className={`${carte} flex flex-col gap-3`}>
          {MECANIQUE.map((m, i) => (
            <li key={m.titre} className="flex gap-3">
              <span aria-hidden="true" className="font-condensed text-2xl font-bold leading-none text-rof-or">{i + 1}</span>
              <p className="text-base text-rof-texte"><strong>{t(m.titre)}.</strong> {t(m.texte)}</p>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="b-erreurs" className="flex flex-col gap-3">
        <h2 id="b-erreurs" className={titre}>{L.erreurs}</h2>
        <ul className={`${carte} flex flex-col gap-3`}>
          {ERREURS.map((e) => (
            <li key={e.erreur} className="text-base">
              <p className="font-semibold text-rof-texte">{t(e.erreur)}</p>
              <p className="text-rof-gris">{t(e.correction)}</p>
            </li>
          ))}
        </ul>
      </section>

      {groupe ? (
        <p className="text-base text-rof-texte">
          {L.pourGroupe} <strong className="text-rof-or">{t(GROUPES[groupe])}</strong>
        </p>
      ) : (
        <div role="group" aria-label={L.groupe} className="flex flex-wrap gap-2">
          {(Object.keys(GROUPES) as GroupeBras[]).map((g) => (
            <button key={g} type="button" aria-pressed={g === actif} onClick={() => setChoisi(g)} className={bouton(g === actif ? "primaire" : "neutre", "md")}>
              {t(GROUPES[g])}
            </button>
          ))}
        </div>
      )}

      <section aria-labelledby="b-lancers" className="flex flex-col gap-3">
        <h2 id="b-lancers" className={titre}>{L.combien}</h2>
        <ul className="flex flex-col gap-2">
          {PROGRESSION.map((p) => (
            <li key={p.debut} className={carte}>
              <p className="font-condensed text-lg font-bold uppercase text-rof-texte">
                {p.fin > p.debut ? `${L.semaines} ${p.debut} ${L.et} ${p.fin}` : `${L.semaine} ${p.debut}`} · {t(p.etape)}
              </p>
              <dl className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1 text-sm">
                <dt className="text-rof-gris">{L.jourA}</dt>
                <dd className="font-semibold text-rof-texte">{totalLancers(2, p.a[actif], langue)}</dd>
                <dt className="text-rof-gris">{L.jourC}</dt>
                <dd className="font-semibold text-rof-texte">{totalLancers(p.nbExercices, p.c[actif], langue)}</dd>
                <dt className="text-rof-gris">{L.effort}</dt>
                <dd className="text-rof-texte">{t(p.effort)}</dd>
                <dt className="text-rof-gris">{L.exercices}</dt>
                <dd className="text-rof-texte">1 {L.a} {p.nbExercices}</dd>
              </dl>
            </li>
          ))}
        </ul>
        <p className="text-sm text-rof-gris">
          {L.note}
        </p>
      </section>

      <nav aria-label={L.aller} className="flex flex-wrap gap-2">
        {BLOCS.map((b) => (
          <a key={b.id} href={`#${b.id}`} className={bouton("secondaire", "md")}>{t(b.titre)}</a>
        ))}
      </nav>

      {BLOCS.map((b) => (
        <section key={b.id} id={b.id} aria-labelledby={`t-${b.id}`} className="flex scroll-mt-20 flex-col gap-3">
          <h2 id={`t-${b.id}`} className={titre}>{t(b.titre)}</h2>
          <p className="text-sm text-rof-gris">{t(b.info)}</p>
          <ul className="flex flex-col gap-2">
            {b.exercices.map((x) => (
              <li key={x.nom} className={carte}>
                <h3 className="font-condensed text-lg font-bold uppercase leading-tight text-rof-texte">{t(x.nom)}</h3>
                <p className="font-semibold text-rof-or">{t(typeof x.quantite === "string" ? x.quantite : x.quantite[actif])}</p>
                <p className="mt-1 text-base text-rof-texte">{t(x.comment)}</p>
                {x.video && <VideoExercice video={x.video} nom={t(x.nom)} langue={langue} />}
              </li>
            ))}
          </ul>
        </section>
      ))}
    </>
  );
}
