// Un seul bouton : ouvre sur North Prospect un profil déjà rempli avec les informations de ROF Connect.
// Rien ne part sans ce clic. La joueuse choisit ensuite son mot de passe et donne son accord sur North Prospect.
import { bouton } from "@/components/ui/boutons";
import { RECEPTION_NP, type InfosNP } from "@/lib/north-prospect";
import { signerPourNP } from "@/lib/north-prospect-signature";

export function ProfilNorthProspect({ infos, moinsDe14, locale }: { infos: InfosNP; moinsDe14: boolean; locale: string }) {
  const en = locale === "en";
  const donnees = JSON.stringify(infos);
  return (
    <section id="north-prospect" aria-labelledby="titre-np" className="scroll-mt-24 rounded-xl border border-rof-or bg-rof-blanc p-4">
      <h2 id="titre-np" className="font-condensed text-xs font-bold uppercase tracking-[0.2em] text-rof-or">
        North Prospect
      </h2>
      <p className="mt-1 text-sm text-rof-texte">
        {en
          ? "Create your free recruiting profile and join the rankings. It is already filled in: just choose a password."
          : "Crée ton profil de recrutement gratuit et entre au classement. Tout est déjà rempli : choisis seulement ton mot de passe."}
      </p>
      {moinsDe14 && (
        <p className="mt-2 text-sm font-semibold text-rof-texte">
          {en ? "Under 14: a parent must press this button." : "Moins de 14 ans : c’est un parent qui doit appuyer sur ce bouton."}
        </p>
      )}
      <form method="post" action={RECEPTION_NP} className="mt-3">
        <input type="hidden" name="d" value={donnees} />
        <input type="hidden" name="s" value={signerPourNP(donnees)} />
        <button className={`${bouton("primaire", "lg")} w-full sm:w-auto`}>{en ? "Create my profile" : "Créer mon profil"}</button>
      </form>
      <p className="mt-3 text-xs text-rof-gris">
        {en
          ? `By pressing, you send North Prospect: name, email, date of birth, position, batting and throwing side${infos.resultats.length ? ", best test results" : ""}${moinsDe14 ? ", parent’s email" : ""}. Optional: it changes nothing at ROF. Some people who run ROF are also involved in North Prospect.`
          : `En appuyant, tu envoies à North Prospect : nom, courriel, date de naissance, position, côté au bâton et au lancer${infos.resultats.length ? ", meilleurs résultats de tests" : ""}${moinsDe14 ? ", courriel du parent" : ""}. C’est facultatif et ça ne change rien à ta place à ROF. Des personnes qui dirigent ROF participent aussi à North Prospect.`}
      </p>
    </section>
  );
}
