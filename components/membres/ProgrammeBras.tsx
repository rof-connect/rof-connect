"use client";

import { useState } from "react";
import { bouton } from "@/components/ui/boutons";
import { VideoExercice } from "@/components/membres/VideoExercice";
import { BLOCS, ERREURS, GROUPES, MECANIQUE, PROGRESSION, totalLancers, type GroupeBras } from "@/lib/programme-bras";

const titre = "font-condensed text-2xl font-bold uppercase leading-tight text-rof-texte";
const carte = "rounded-2xl border border-rof-ligne bg-rof-blanc p-4";

/** groupe : celui de la joueuse. null (personnel, ou âge inconnu) : les deux groupes sont offerts au choix. */
export function ProgrammeBras({ groupe }: { groupe: GroupeBras | null }) {
  const [choisi, setChoisi] = useState<GroupeBras>(groupe ?? "jeune");
  const actif = groupe ?? choisi;

  return (
    <>
      <section aria-labelledby="b-lancer" className="flex flex-col gap-3">
        <h2 id="b-lancer" className={titre}>Comment fonctionne un bon lancer</h2>
        <ol className={`${carte} flex flex-col gap-3`}>
          {MECANIQUE.map((m, i) => (
            <li key={m.titre} className="flex gap-3">
              <span aria-hidden="true" className="font-condensed text-2xl font-bold leading-none text-rof-or">{i + 1}</span>
              <p className="text-base text-rof-texte"><strong>{m.titre}.</strong> {m.texte}</p>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="b-erreurs" className="flex flex-col gap-3">
        <h2 id="b-erreurs" className={titre}>Les erreurs fréquentes</h2>
        <ul className={`${carte} flex flex-col gap-3`}>
          {ERREURS.map((e) => (
            <li key={e.erreur} className="text-base">
              <p className="font-semibold text-rof-texte">{e.erreur}</p>
              <p className="text-rof-gris">{e.correction}</p>
            </li>
          ))}
        </ul>
      </section>

      {groupe ? (
        <p className="text-base text-rof-texte">
          Quantités pour ton groupe d&apos;âge : <strong className="text-rof-or">{GROUPES[groupe]}</strong>
        </p>
      ) : (
        <div role="group" aria-label="Groupe d'âge" className="flex flex-wrap gap-2">
          {(Object.keys(GROUPES) as GroupeBras[]).map((g) => (
            <button key={g} type="button" aria-pressed={g === actif} onClick={() => setChoisi(g)} className={bouton(g === actif ? "primaire" : "neutre", "md")}>
              {GROUPES[g]}
            </button>
          ))}
        </div>
      )}

      <section aria-labelledby="b-lancers" className="flex flex-col gap-3">
        <h2 id="b-lancers" className={titre}>Combien de lancers?</h2>
        <ul className="flex flex-col gap-2">
          {PROGRESSION.map((p) => (
            <li key={p.debut} className={carte}>
              <p className="font-condensed text-lg font-bold uppercase text-rof-texte">
                {p.fin > p.debut ? `Semaines ${p.debut} et ${p.fin}` : `Semaine ${p.debut}`} · {p.etape}
              </p>
              <dl className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1 text-sm">
                <dt className="text-rof-gris">Jour A</dt>
                <dd className="font-semibold text-rof-texte">{totalLancers(2, p.a[actif])}</dd>
                <dt className="text-rof-gris">Jour C</dt>
                <dd className="font-semibold text-rof-texte">{totalLancers(p.nbExercices, p.c[actif])}</dd>
                <dt className="text-rof-gris">Effort au Jour C</dt>
                <dd className="text-rof-texte">{p.effort}</dd>
                <dt className="text-rof-gris">Exercices du Jour C</dt>
                <dd className="text-rof-texte">1 à {p.nbExercices}</dd>
              </dl>
            </li>
          ))}
        </ul>
        <p className="text-sm text-rof-gris">
          « 3 × 5 » veut dire 3 exercices, 5 lancers chacun. Au Jour A, l&apos;effort reste à 50 %. À la semaine 5, fais aussi une série de moins à chaque exercice des Jours A et B.
        </p>
      </section>

      <nav aria-label="Aller à une séance" className="flex flex-wrap gap-2">
        {BLOCS.map((b) => (
          <a key={b.id} href={`#${b.id}`} className={bouton("secondaire", "md")}>{b.titre}</a>
        ))}
      </nav>

      {BLOCS.map((b) => (
        <section key={b.id} id={b.id} aria-labelledby={`t-${b.id}`} className="flex scroll-mt-20 flex-col gap-3">
          <h2 id={`t-${b.id}`} className={titre}>{b.titre}</h2>
          <p className="text-sm text-rof-gris">{b.info}</p>
          <ul className="flex flex-col gap-2">
            {b.exercices.map((x) => (
              <li key={x.nom} className={carte}>
                <h3 className="font-condensed text-lg font-bold uppercase leading-tight text-rof-texte">{x.nom}</h3>
                <p className="font-semibold text-rof-or">{typeof x.quantite === "string" ? x.quantite : x.quantite[actif]}</p>
                <p className="mt-1 text-base text-rof-texte">{x.comment}</p>
                {x.video && <VideoExercice video={x.video} nom={x.nom} />}
              </li>
            ))}
          </ul>
        </section>
      ))}
    </>
  );
}
