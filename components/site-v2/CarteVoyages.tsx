"use client";

import { useState } from "react";
import { CARTE } from "@/lib/site-v2/carte-donnees";
import { DESTINATIONS_2027, quand } from "@/lib/site-v2/voyages";
import "./carte-voyages.css";

const TEXTES = {
  fr: {
    titre: "Carte des voyages 2027",
    aide: "Choisis une destination sur la carte ou dans la liste.",
    base: "Repentigny, Québec",
    prevu: "Prévisionnel : les mois et les équipes peuvent changer.",
    equipes: "Équipes",
    evenements: (n: number) => `${n} événement${n > 1 ? "s" : ""}`,
    liste: "Destinations",
    nordEst: "Zoom sur le Nord-Est",
    ensemble: "Voir toute la carte",
  },
  en: {
    titre: "2027 travel map",
    aide: "Select a destination on the map or in the list.",
    base: "Repentigny, Québec",
    prevu: "Preliminary: months and teams may change.",
    equipes: "Teams",
    evenements: (n: number) => `${n} event${n > 1 ? "s" : ""}`,
    liste: "Destinations",
    nordEst: "Zoom on the Northeast",
    ensemble: "Show the whole map",
  },
} as const;

/** Cadre du zoom sur le Nord-Est (même proportions que la carte complète). */
const VUE_NORD_EST = { x: 520, y: 92, w: 270 };
const LOIN = new Set<string>(["floride", "texas"]);

/** Arc léger entre Repentigny et la destination. */
function arc([x1, y1]: readonly [number, number], [x2, y2]: readonly [number, number]) {
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2;
  const dx = x2 - x1;
  const dy = y2 - y1;
  const longueur = Math.hypot(dx, dy) || 1;
  // Le contrôle est décalé perpendiculairement, toujours du côté « est » de la carte.
  const cote = dy >= 0 ? 1 : -1;
  const f = 0.18 * longueur;
  return `M${x1} ${y1}Q${mx + (-dy / longueur) * f * cote} ${my + (dx / longueur) * f * cote} ${x2} ${y2}`;
}

/** Carte interactive des destinations de compétition. Aucune requête externe : la carte est dessinée en SVG. */
export function CarteVoyages({ langue = "fr" }: { langue?: "fr" | "en" }) {
  const t = TEXTES[langue];
  const [choix, setChoix] = useState<string>(DESTINATIONS_2027[0].id);
  const [survol, setSurvol] = useState<string | null>(null);
  const [ensemble, setEnsemble] = useState(false);
  const actif = DESTINATIONS_2027.find((d) => d.id === choix) ?? DESTINATIONS_2027[0];
  const etatsVisites = new Set(DESTINATIONS_2027.map((d) => d.etat));
  const etatsActifs = new Set([actif.etat]);
  const base = CARTE.points.repentigny;
  const zoom = !LOIN.has(actif.id) && !ensemble;
  const largeur = zoom ? VUE_NORD_EST.w : CARTE.largeur;
  const k = largeur / CARTE.largeur; // taille des points et du texte, pour qu'ils restent lisibles après le zoom
  const hauteur = (CARTE.hauteur * largeur) / CARTE.largeur;
  const vue = zoom ? `${VUE_NORD_EST.x} ${VUE_NORD_EST.y} ${largeur} ${hauteur}` : `0 0 ${CARTE.largeur} ${CARTE.hauteur}`;
  const choisir = (id: string) => {
    setChoix(id);
    setEnsemble(false);
  };

  return (
    <div className="cv" lang={langue}>
      <div className="cv-carte">
        <svg viewBox={vue} role="group" aria-label={t.titre} style={{ "--k": k } as React.CSSProperties}>
          <path className="cv-canada" d={CARTE.canada} />
          {CARTE.etats.map((e) => (
            <path key={e.id} d={e.d} className={`cv-etat${etatsVisites.has(e.id) ? " visite" : ""}${etatsActifs.has(e.id) ? " actif" : ""}`}>
              <title>{e.nom}</title>
            </path>
          ))}

          {DESTINATIONS_2027.map((d) => (
            <path key={`r-${d.id}`} d={arc(base, CARTE.points[d.id])} className={`cv-route${choix === d.id ? " actif" : ""}`} />
          ))}

          <g className="cv-base" transform={`translate(${base[0]} ${base[1]})`} aria-hidden>
            <circle r={13 * k} />
            <path d={`M0 ${-7 * k} L${7 * k} 0 L0 ${7 * k} L${-7 * k} 0 Z`} />
          </g>
          <text className="cv-base-nom" x={base[0] + 16 * k} y={base[1] - 12 * k} fontSize={14 * k}>
            {t.base}
          </text>

          {DESTINATIONS_2027.map((d) => {
            const [x, y] = CARTE.points[d.id];
            const on = choix === d.id;
            const montre = on || survol === d.id;
            return (
              <g
                key={d.id}
                className={`cv-marque${on ? " actif" : ""}`}
                transform={`translate(${x} ${y})`}
                role="button"
                tabIndex={0}
                aria-label={`${d.nom[langue]} : ${t.evenements(d.evenements.length)}`}
                aria-pressed={on}
                onClick={() => choisir(d.id)}
                onMouseEnter={() => setSurvol(d.id)}
                onMouseLeave={() => setSurvol(null)}
                onFocus={() => setSurvol(d.id)}
                onBlur={() => setSurvol(null)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    choisir(d.id);
                  }
                }}
              >
                <circle className="cv-zone" r={20 * k} />
                <circle className="cv-point" r={(on ? 9 : 7) * k} strokeWidth={2.5 * k} />
                {montre && (
                  <text
                    className="cv-etiquette"
                    x={d.id === "texas" ? 0 : 14 * k}
                    y={d.id === "texas" ? -16 * k : 5 * k}
                    textAnchor={d.id === "texas" ? "middle" : "start"}
                    fontSize={15 * k}
                    strokeWidth={4 * k}
                  >
                    {d.nom[langue].split(",")[0]}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
        <button type="button" className="cv-zoom" onClick={() => setEnsemble(zoom)} hidden={LOIN.has(actif.id) && !zoom}>
          {zoom ? t.ensemble : t.nordEst}
        </button>
        <p className="cv-prevu">{t.prevu}</p>
      </div>

      <div className="cv-panneau">
        <div className="cv-liste" role="group" aria-label={t.liste}>
          {DESTINATIONS_2027.map((d) => (
            <button key={d.id} type="button" className={choix === d.id ? "on" : undefined} aria-pressed={choix === d.id} onClick={() => choisir(d.id)}>
              {d.nom[langue].split(",")[0]}
            </button>
          ))}
        </div>

        <div className="cv-detail" aria-live="polite">
          <p className="cv-region">{actif.region[langue]}</p>
          <h3>{actif.nom[langue]}</h3>
          <ul>
            {actif.evenements.map((e) => (
              <li key={e.nom}>
                <span className="cv-quand">{quand(e, langue)}</span>
                <strong>{langue === "en" && e.nomEn ? e.nomEn : e.nom}</strong>
                {e.note && <em>{e.note[langue]}</em>}
                <span className="cv-equipes">
                  <b>{t.equipes}{langue === "fr" ? " :" : ":"}</b> {e.equipes[langue]}
                </span>
              </li>
            ))}
          </ul>
        </div>
        <p className="cv-aide">{t.aide}</p>
      </div>
    </div>
  );
}
