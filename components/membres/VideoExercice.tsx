"use client";

import { useState } from "react";
import { bouton } from "@/components/ui/boutons";
import type { LangueBras, Video } from "@/lib/programme-bras";

const adresses = (v: Video) =>
  "vimeo" in v
    ? { lecteur: `https://player.vimeo.com/video/${v.vimeo}?autoplay=1&dnt=1`, page: `https://vimeo.com/${v.vimeo}` }
    : { lecteur: `https://www.youtube-nocookie.com/embed/${v.youtube}?autoplay=1&rel=0&playsinline=1`, page: `https://www.youtube.com/watch?v=${v.youtube}` };

/** Bouton qui ouvre la vidéo de démonstration dans la page. Rien n'est chargé de YouTube ou Vimeo avant le clic. */
export function VideoExercice({ video, nom, langue = "fr" }: { video: Video; nom: string; langue?: LangueBras }) {
  const en = langue === "en";
  const [visible, setVisible] = useState(false);
  const liens = adresses(video);
  return (
    <div className="mt-3">
      <button
        type="button"
        aria-expanded={visible}
        aria-label={en ? `${visible ? "Close" : "Watch"} the video: ${nom}` : `${visible ? "Fermer" : "Voir"} la vidéo : ${nom}`}
        onClick={() => setVisible(!visible)}
        className={bouton(visible ? "neutre" : "accent", "md")}
      >
        {visible ? (en ? "Close the video" : "Fermer la vidéo") : en ? "▶ Watch the video" : "▶ Voir la vidéo"}
      </button>
      {visible && (
        <>
          <iframe
            src={liens.lecteur}
            title={en ? `Video: ${nom}` : `Vidéo : ${nom}`}
            allow="autoplay; fullscreen; picture-in-picture"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
            className="mt-3 aspect-video w-full rounded-lg bg-black"
          />
          <a href={liens.page} target="_blank" rel="noopener noreferrer" className="mt-2 inline-block py-1 text-sm text-rof-poudre underline">
            {en ? "Video not playing? Open it in a new tab." : "La vidéo ne joue pas? Ouvre-la dans un nouvel onglet."}
          </a>
        </>
      )}
    </div>
  );
}
