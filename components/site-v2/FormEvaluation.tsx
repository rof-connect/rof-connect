"use client";

import Link from "next/link";
import { useActionState, useEffect, useState } from "react";
import { demanderEvaluation, type EtatEvaluation } from "@/app/site-v2/joindre/actions";

const initial: EtatEvaluation = { ok: false, erreur: null };
const MOIS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];

export function FormEvaluation({ sportInitial }: { sportInitial: "softball" | "baseball" }) {
  const [etat, action, enCours] = useActionState(demanderEvaluation, initial);
  const v = etat.valeurs ?? {};
  // Sport, mois et année : repris du calculateur de catégorie quand la famille l'a rempli.
  const [sport, setSport] = useState<string>(v.sport ?? sportInitial);
  const [mois, setMois] = useState<string>(v.mois ?? "");
  const [annee, setAnnee] = useState<string>(v.annee ?? "");
  useEffect(() => {
    const surNaissance = (e: Event) => {
      const d = (e as CustomEvent<{ sport?: string; mois?: string; annee?: string }>).detail;
      if (!d) return;
      if (d.sport === "baseball" || d.sport === "softball") setSport(d.sport);
      if (d.mois) setMois(String(d.mois));
      if (d.annee) setAnnee(String(d.annee));
    };
    window.addEventListener("rof-naissance", surNaissance);
    return () => window.removeEventListener("rof-naissance", surNaissance);
  }, []);
  const annees = Array.from({ length: 16 }, (_, i) => new Date().getFullYear() - 5 - i);

  if (etat.ok) {
    return (
      <div className="jr-merci" role="status">
        <h3>Demande reçue.</h3>
        <p>Merci ! La Direction te répond par courriel avec les prochaines étapes. Pense à vérifier tes courriels indésirables.</p>
      </div>
    );
  }

  return (
    <form action={action} className="jr-form" noValidate aria-describedby={etat.erreur ? "jr-erreur" : undefined}>
      <input type="text" name="site_web" tabIndex={-1} autoComplete="off" aria-hidden="true" className="infolettre-piege" />
      <fieldset className="jr-sport">
        <legend>Sport</legend>
        {(["baseball", "softball"] as const).map((s) => (
          <label key={s}>
            <input type="radio" name="sport" value={s} checked={sport === s} onChange={() => setSport(s)} />
            {s === "baseball" ? "Baseball" : "Softball"}
          </label>
        ))}
      </fieldset>

      <div className="jr-champs">
        <label>
          Prénom de l&apos;athlète
          <input name="athlete" required maxLength={60} autoComplete="off" defaultValue={v.athlete ?? ""} />
        </label>
        <label>
          Équipe ou niveau actuel <span className="jr-fac">(facultatif)</span>
          <input name="niveau" maxLength={80} placeholder="Ex. : Midget AA, Provincial 12U" defaultValue={v.niveau ?? ""} />
        </label>
        <label>
          Mois de naissance
          <select name="mois" required value={mois} onChange={(e) => setMois(e.target.value)}>
            <option value="">Choisir…</option>
            {MOIS.map((m, i) => (
              <option key={m} value={i + 1}>{m}</option>
            ))}
          </select>
        </label>
        <label>
          Année de naissance
          <select name="annee" required value={annee} onChange={(e) => setAnnee(e.target.value)}>
            <option value="">Choisir…</option>
            {annees.map((a) => (
              <option key={a} value={a}>{a}</option>
            ))}
          </select>
        </label>
        <label>
          Nom du parent ou tuteur
          <input name="parent" required maxLength={80} autoComplete="name" defaultValue={v.parent ?? ""} />
        </label>
        <label>
          Courriel
          <input name="courriel" type="email" inputMode="email" required maxLength={120} autoComplete="email" defaultValue={v.courriel ?? ""} />
        </label>
        <label>
          Téléphone <span className="jr-fac">(facultatif)</span>
          <input name="telephone" type="tel" inputMode="tel" maxLength={30} autoComplete="tel" defaultValue={v.telephone ?? ""} />
        </label>
      </div>
      <label className="jr-pleine">
        Un mot pour la Direction <span className="jr-fac">(facultatif)</span>
        <textarea name="message" rows={3} maxLength={600} defaultValue={v.message ?? ""} />
      </label>

      <label className="jr-consent">
        <input type="checkbox" name="consentement" />
        <span>
          Je suis le parent ou le tuteur de l&apos;athlète, ou j&apos;ai son autorisation. J&apos;accepte que Royal On Field utilise ces renseignements pour me répondre. Voir la{" "}
          <Link href="/confidentialite">politique de confidentialité</Link>.
        </span>
      </label>

      {etat.erreur && (
        <p id="jr-erreur" role="alert" className="jr-erreur">
          {etat.erreur}
        </p>
      )}
      <button type="submit" className="btn solid" disabled={enCours}>
        {enCours ? "Envoi…" : "Envoyer ma demande"}
      </button>
    </form>
  );
}
