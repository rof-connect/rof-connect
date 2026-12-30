"use client";

import { useEffect } from "react";

/** Défile jusqu'à la section nommée dans l'adresse (#tests…) : l'écran de chargement fait sinon perdre l'ancre. */
export function AllerAncre() {
  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (id) document.getElementById(id)?.scrollIntoView();
  }, []);
  return null;
}
