"use client";

import { useId, useRef, useState, useTransition } from "react";
import { inscrireAthlete, inscrireEntraineur } from "@/app/inscription/actions";
import type { Dictionnaire } from "@/lib/i18n/dictionaries";
import { ChampPiege } from "@/components/inscription/ChampPiege";
import { BoutonEnvoyer } from "@/components/ui/BoutonEnvoyer";
import { accorderPosition, genreDe } from "@/lib/genre";

type Textes = Dictionnaire["inscription"];

const STYLE_CHAMP = "min-h-11 w-full rounded-lg border border-rof-champ bg-rof-craie px-3 py-2 text-base [color-scheme:dark] text-rof-texte placeholder:text-rof-gris/60";
const STYLE_ETIQUETTE = "mb-1 block text-xs font-semibold uppercase tracking-wide text-rof-gris";

export function FormInscription({ i, typeInitial = "athlete" }: { i: Textes; typeInitial?: "athlete" | "entraineur" }) {
  const [type, setType] = useState<"athlete" | "entraineur">(typeInitial);

  return (
    <div className="mt-4 flex flex-col gap-5">
      <div role="group" aria-label={i.typeCompte} className="flex gap-2">
        {(["athlete", "entraineur"] as const).map((valeur) => (
          <button
            key={valeur}
            type="button"
            aria-pressed={type === valeur}
            onClick={() => setType(valeur)}
            className={`min-h-11 flex-1 rounded-lg border px-3 py-2 font-condensed text-sm font-bold uppercase tracking-wide ${
              type === valeur ? "border-rof-poudre bg-rof-royal-sombre text-white" : "border-rof-champ bg-rof-craie text-rof-gris"
            }`}
          >
            {valeur === "athlete" ? i.typeAthlete : i.typeEntraineur}
          </button>
        ))}
      </div>

      {type === "athlete" ? <FormAthlete i={i} /> : <FormEntraineur i={i} />}
    </div>
  );
}

/** Inscription en 3 étapes. Les étapes cachées restent dans la page : rien de ce qui est écrit ne se perd. */
function FormAthlete({ i }: { i: Textes }) {
  const [etape, setEtape] = useState(0);
  const [positions, setPositions] = useState(["", "", ""]);
  const [sport, setSport] = useState("");
  const [sexe, setSexe] = useState("");
  const genre = genreDe(sport, sexe);
  const etapes = i.etapes.map((nom, n) => (n === 1 && genre === "f" ? i.etapeJoueuse : nom));
  const [erreur, setErreur] = useState("");
  const [enCours, demarrer] = useTransition();
  const formulaire = useRef<HTMLFormElement>(null);
  const titre = useRef<HTMLParagraphElement>(null);
  const derniere = i.etapes.length - 1;

  function aller(n: number) {
    setEtape(n);
    requestAnimationFrame(() => {
      titre.current?.focus({ preventScroll: true });
      titre.current?.scrollIntoView({ block: "start", behavior: "smooth" });
    });
  }

  function champInvalide(n: number) {
    return formulaire.current?.querySelector<HTMLInputElement | HTMLSelectElement>(`[data-etape="${n}"] :is(input, select):invalid`) ?? null;
  }

  function envoyer(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (enCours) return;
    for (let n = 0; n <= etape; n++) {
      const champ = champInvalide(n);
      if (!champ) continue;
      setEtape(n);
      requestAnimationFrame(() => champ.reportValidity());
      return;
    }
    setErreur("");
    if (etape < derniere) return aller(etape + 1);

    const donnees = new FormData(e.currentTarget);
    demarrer(async () => {
      const retour = await inscrireAthlete(donnees);
      if (retour?.erreur) {
        setErreur(retour.erreur);
        aller(retour.etape);
      }
    });
  }

  function choisirPosition(n: number, valeur: string) {
    const suite = positions.map((p, k) => (k === n ? valeur : p)).filter(Boolean);
    setPositions([0, 1, 2].map((k) => suite[k] ?? ""));
  }

  const nbPositions = Math.min(3, positions.filter(Boolean).length + 1);
  const groupe = (n: number) => ({
    "data-etape": n,
    hidden: etape !== n,
    "aria-label": etapes[n],
    className: etape === n ? "flex min-w-0 flex-col gap-4" : "hidden",
  });

  return (
    <form ref={formulaire} onSubmit={envoyer} noValidate className="relative flex flex-col gap-4">
      <ChampPiege />

      <div>
        <p ref={titre} tabIndex={-1} aria-live="polite" className="scroll-mt-4 font-condensed text-lg font-bold uppercase tracking-wide text-rof-texte outline-none">
          <span className="text-rof-or">{i.etape.replace("{n}", String(etape + 1))}</span> · {etapes[etape]}
        </p>
        <div aria-hidden className="mt-2 flex gap-1.5">
          {i.etapes.map((nom, n) => (
            <span key={nom} className={`h-1.5 flex-1 rounded-full transition-colors ${n <= etape ? "bg-rof-or" : "bg-rof-ligne"}`} />
          ))}
        </div>
      </div>

      {erreur && (
        <div role="alert" className="rounded-lg bg-rof-rouge/15 px-3 py-2 text-sm text-rof-texte">
          {erreur}
        </div>
      )}

      <fieldset {...groupe(0)}>
        <Champ label={i.nomAthlete} name="full_name" required maxLength={80} placeholder={i.exempleAthlete} autoComplete="off" />
        <Champ label={i.courrielParent} name="email" type="email" required placeholder="parent@courriel.com" autoComplete="email" />
        <Champ label={i.motDePasse} aide={i.aideMotDePasse} name="password" type="password" required minLength={8} pattern=".{8,}" title={i.aideMotDePasse} autoComplete="new-password" />
        <Choix label={i.sport} name="sport" required onChange={(e) => setSport(e.target.value)}>
          <option value="">{i.choisir}</option>
          <option value="softball">Softball</option>
          <option value="baseball">Baseball</option>
        </Choix>
        {sport === "baseball" && (
          <Choix label={i.sexe} name="sexe" required onChange={(e) => setSexe(e.target.value)}>
            <option value="">{i.choisir}</option>
            <option value="m">{i.garcon}</option>
            <option value="f">{i.fille}</option>
          </Choix>
        )}
        <Champ label={i.dateNaissance} name="birth_date" type="date" />
      </fieldset>

      <fieldset {...groupe(1)}>
        <div>
          <span className={STYLE_ETIQUETTE}>{i.position}</span>
          <div className="flex flex-col gap-2">
            {Array.from({ length: nbPositions }, (_, n) => (
              <select
                key={n}
                name={n === 0 ? "position" : `position${n + 1}`}
                aria-label={`${i.positionNo} ${n + 1}`}
                value={positions[n]}
                onChange={(e) => choisirPosition(n, e.target.value)}
                className={STYLE_CHAMP}
              >
                <option value="">{n === 0 ? i.choisir : i.autrePosition}</option>
                {i.positions
                  .filter((p) => p === positions[n] || !positions.includes(p))
                  .map((p) => (
                    <option key={p} value={p}>
                      {accorderPosition(p, genre)}
                    </option>
                  ))}
              </select>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Choix label={i.lance} name="throws">
            <option value="">—</option>
            <option value="Droite">{i.droite}</option>
            <option value="Gauche">{i.gauche}</option>
          </Choix>
          <Choix label={i.frappe} name="bats">
            <option value="">—</option>
            <option value="Droite">{i.droite}</option>
            <option value="Gauche">{i.gauche}</option>
            <option value="Ambidextre">{i.ambidextre}</option>
          </Choix>
        </div>
        <p className="text-sm text-rof-gris">{i.aideJoueur}</p>
      </fieldset>

      <fieldset {...groupe(2)}>
        <Champ label={i.nomParent} name="guardian_name" maxLength={80} placeholder={i.exempleParent} autoComplete="name" />
        <Champ label={i.telParent} name="guardian_phone" type="tel" placeholder="450 555-1234" autoComplete="tel" />
        <Champ label={i.courrielParentSiDifferent} name="guardian_email" type="email" autoComplete="off" />
        <label className="flex min-h-11 cursor-pointer items-start gap-3 rounded-lg border border-rof-champ bg-rof-craie p-3 text-sm text-rof-texte">
          <input type="checkbox" name="photo_consent" className="mt-0.5 h-5 w-5 shrink-0 accent-rof-or" />
          <span>
            {i.consentement} <span className="text-rof-gris">({i.optionnel})</span>
          </span>
        </label>
        <LienPolitique />
      </fieldset>

      <div className="mt-1 flex gap-3">
        {etape > 0 && (
          <button
            type="button"
            onClick={() => aller(etape - 1)}
            className="min-h-12 rounded-xl border border-rof-champ px-5 font-condensed text-base font-bold uppercase tracking-wide text-rof-texte"
          >
            {i.retour}
          </button>
        )}
        <BoutonEnvoyer texte={etape < derniere ? i.continuer : i.minscrire} enCours={enCours} />
      </div>
    </form>
  );
}

function FormEntraineur({ i }: { i: Textes }) {
  return (
    <form action={inscrireEntraineur} className="relative flex flex-col gap-4">
      <ChampPiege />
      <p className="text-sm text-rof-gris">{i.entraineurIntro}</p>
      <Champ label={i.nomEntraineur} name="full_name" required maxLength={80} placeholder={i.exempleParent} autoComplete="name" />
      <Champ label={i.courrielEntraineur} name="email" type="email" required placeholder="entraineur@courriel.com" autoComplete="email" />
      <Champ label={i.motDePasse} aide={i.aideMotDePasse} name="password" type="password" required minLength={8} pattern=".{8,}" title={i.aideMotDePasse} autoComplete="new-password" />
      <LienPolitique />
      <BoutonEnvoyer texte={i.sinscrireEntraineur} />
    </form>
  );
}

function LienPolitique() {
  return (
    <a href="/confidentialite" target="_blank" rel="noopener" className="inline-flex min-h-11 items-center text-sm text-rof-gris underline">
      Politique de confidentialité · Privacy Policy
    </a>
  );
}

function Champ({ label, aide, ...props }: { label: string; aide?: string; name: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className={STYLE_ETIQUETTE}>
        {label}
      </label>
      <input id={id} aria-describedby={aide ? `${id}-aide` : undefined} className={STYLE_CHAMP} {...props} />
      {aide && (
        <p id={`${id}-aide`} className="mt-1 text-xs text-rof-gris">
          {aide}
        </p>
      )}
    </div>
  );
}

function Choix({ label, children, ...props }: { label: string; name: string } & React.SelectHTMLAttributes<HTMLSelectElement>) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className={STYLE_ETIQUETTE}>
        {label}
      </label>
      <select id={id} defaultValue="" className={STYLE_CHAMP} {...props}>
        {children}
      </select>
    </div>
  );
}
