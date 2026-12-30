"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { bouton } from "@/components/ui/boutons";
import { abonnementActuel, activerNotifications, couperNotifications, lireAppareil, rattacher, type Appareil } from "@/lib/appareil";
import { essayerNotification } from "@/app/membres/application/actions";

type Etat = Appareil & { active: boolean; refuse: boolean };

async function lireEtat(): Promise<Etat> {
  const appareil = lireAppareil();
  const permission = appareil.notifications ? Notification.permission : "default";
  const abonnement = appareil.notifications && permission === "granted" ? await abonnementActuel() : null;
  if (abonnement) await rattacher(abonnement);
  return { ...appareil, active: Boolean(abonnement), refuse: permission === "denied" };
}

const PLUS_TARD = "rof-app-plus-tard";

/** Accueil : propose d'installer l'app ou d'activer les notifications ; disparaît quand c'est fait. */
export function CarteApp({ en }: { en: boolean }) {
  const [etat, setEtat] = useState<Etat | null>(null);

  useEffect(() => {
    lireEtat()
      .then((e) => {
        if (localStorage.getItem(PLUS_TARD)) return;
        if (e.systeme !== "ordinateur" && (!e.installee || (e.notifications && !e.active && !e.refuse))) setEtat(e);
      })
      .catch(() => {});
  }, []);

  if (!etat) return null;
  return (
    <section className="mt-6 rounded-xl border border-rof-ligne bg-rof-blanc p-4">
      <p className="font-condensed text-lg font-bold uppercase leading-tight text-rof-texte">
        {etat.installee ? (en ? "Turn on notifications" : "Active les notifications") : en ? "Put the app on your phone" : "Mets l'app sur ton téléphone"}
      </p>
      <p className="mt-1 text-sm text-rof-gris">
        {en ? "Know right away about new events, messages and test results." : "Sois averti tout de suite des nouveaux événements, messages et résultats de tests."}
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        <Link href="/membres/application" className={bouton("primaire", "md")}>
          {en ? "Show me how" : "Comment faire"}
        </Link>
        <button
          type="button"
          className={bouton("secondaire", "md")}
          onClick={() => {
            localStorage.setItem(PLUS_TARD, "1");
            setEtat(null);
          }}
        >
          {en ? "Later" : "Plus tard"}
        </button>
      </div>
    </section>
  );
}

function Etapes({ titre, etapes }: { titre: string; etapes: string[] }) {
  return (
    <section className="rounded-xl border border-rof-ligne bg-rof-blanc p-4">
      <h2 className="font-condensed text-lg font-bold uppercase text-rof-texte">{titre}</h2>
      <ol className="mt-2 list-decimal space-y-2 pl-5 text-rof-texte">
        {etapes.map((e) => (
          <li key={e}>{e}</li>
        ))}
      </ol>
    </section>
  );
}

/** Page « Application » : installation selon le téléphone, puis notifications. */
export function GuideApp({ en }: { en: boolean }) {
  const [etat, setEtat] = useState<Etat | null>(null);
  const [message, setMessage] = useState("");
  const [occupe, setOccupe] = useState(false);

  useEffect(() => {
    lireEtat().then(setEtat).catch(() => setEtat({ ...lireAppareil(), active: false, refuse: false }));
  }, []);

  async function agir(action: () => Promise<string>) {
    setOccupe(true);
    setMessage("");
    try {
      setMessage(await action());
      setEtat(await lireEtat());
    } catch {
      setMessage(en ? "Something went wrong. Try again." : "Ça n'a pas fonctionné. Réessaie.");
    }
    setOccupe(false);
  }

  const iphone = {
    titre: "iPhone",
    etapes: en
      ? ["Open royalonfield.ca/connexion in Safari.", "Tap the Share button (square with an arrow). If you don't see it, tap ••• first.", "Choose “Add to Home Screen”, then “Add”.", "Open ROF Connect from the new icon and sign in once."]
      : ["Ouvre royalonfield.ca/connexion dans Safari.", "Touche le bouton Partager (le carré avec une flèche). Si tu ne le vois pas, touche d'abord •••.", "Choisis « Sur l'écran d'accueil », puis « Ajouter ».", "Ouvre ROF Connect avec la nouvelle icône et connecte-toi une fois."],
  };
  const android = {
    titre: "Android",
    etapes: en
      ? ["Open royalonfield.ca/connexion in Chrome.", "Tap the ⋮ menu at the top right.", "Choose “Install app” or “Add to Home screen”."]
      : ["Ouvre royalonfield.ca/connexion dans Chrome.", "Touche le menu ⋮ en haut à droite.", "Choisis « Installer l'application » ou « Ajouter à l'écran d'accueil »."],
  };
  const guides = etat?.systeme === "iphone" ? [iphone] : etat?.systeme === "android" ? [android] : [iphone, android];

  return (
    <div className="mt-6 flex flex-col gap-3">
      {etat?.installee ? (
        <p className="rounded-xl border border-rof-gazon/50 bg-rof-blanc p-4 text-rof-texte">✓ {en ? "The app is installed on this phone." : "L'application est installée sur ce téléphone."}</p>
      ) : (
        guides.map((g) => <Etapes key={g.titre} {...g} />)
      )}

      <section className="rounded-xl border border-rof-ligne bg-rof-blanc p-4">
        <h2 className="font-condensed text-lg font-bold uppercase text-rof-texte">Notifications</h2>
        <p className="mt-1 text-sm text-rof-gris">
          {en ? "New events, attendance reminders, messages and test results." : "Nouveaux événements, rappels de présence, messages et résultats de tests."}
        </p>
        {!etat ? (
          <p className="mt-3 text-sm text-rof-gris">{en ? "Loading…" : "Chargement…"}</p>
        ) : etat.systeme === "iphone" && !etat.installee ? (
          <p className="mt-3 text-sm text-rof-texte">{en ? "Install the app first (steps above), then come back to this page from the icon." : "Installe d'abord l'application (étapes ci-dessus), puis reviens à cette page à partir de l'icône."}</p>
        ) : !etat.notifications ? (
          <p className="mt-3 text-sm text-rof-texte">{en ? "This device doesn't support notifications (iPhone needs iOS 16.4 or later)." : "Cet appareil ne permet pas les notifications (l'iPhone demande iOS 16.4 ou plus récent)."}</p>
        ) : etat.refuse ? (
          <p className="mt-3 text-sm text-rof-texte">
            {en ? "Notifications are blocked. Allow them for ROF Connect in your phone's settings, then come back." : "Les notifications sont bloquées. Autorise-les pour ROF Connect dans les réglages du téléphone, puis reviens."}
          </p>
        ) : etat.active ? (
          <div className="mt-3 flex flex-col gap-3">
            <p className="text-sm text-rof-gazon">✓ {en ? "On for this device." : "Activées sur cet appareil."}</p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={occupe}
                className={bouton("primaire", "md")}
                onClick={() => agir(async () => ((await essayerNotification()) ? (en ? "Test sent." : "Essai envoyé.") : en ? "The test could not be sent." : "L'essai n'a pas pu être envoyé."))}
              >
                {en ? "Send me a test" : "M'envoyer un essai"}
              </button>
              <button type="button" disabled={occupe} className={bouton("secondaire", "md")} onClick={() => agir(async () => (await couperNotifications(), ""))}>
                {en ? "Turn off" : "Désactiver"}
              </button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            disabled={occupe}
            className={`${bouton("primaire", "md")} mt-3`}
            onClick={() =>
              agir(async () => {
                const resultat = await activerNotifications();
                return resultat === "echec" ? (en ? "Activation failed. Try again." : "L'activation a échoué. Réessaie.") : "";
              })
            }
          >
            {en ? "Turn on notifications" : "Activer les notifications"}
          </button>
        )}
        <p role="status" className="mt-2 text-sm text-rof-texte">
          {message}
        </p>
      </section>
    </div>
  );
}
