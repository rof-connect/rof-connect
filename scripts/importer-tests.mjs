// Importation des résultats de tests. Sans --go : vérifie et résume, n'écrit rien.
//   node scripts/importer-tests.mjs <resultats.csv> <AAAA-MM-JJ> [--go]
// Relançable sans doublon. Le fichier contient des données de mineures : ne pas l'ajouter au dépôt.

import { createClient } from "@supabase/supabase-js";
import { readFileSync } from "node:fs";

const [fichier, date, option] = process.argv.slice(2);
if (!fichier || !/^\d{4}-\d{2}-\d{2}$/.test(date ?? "") || Number.isNaN(Date.parse(date))) {
  console.error("Usage : node scripts/importer-tests.mjs <resultats.csv> <AAAA-MM-JJ> [--go]");
  process.exit(1);
}

const env = Object.fromEntries(
  readFileSync(process.env.ENV_FILE ?? new URL("../.env.local", import.meta.url), "utf8")
    .split(/\r?\n/)
    .filter((l) => l.includes("=") && !l.startsWith("#"))
    .map((l) => [l.slice(0, l.indexOf("=")).trim(), l.slice(l.indexOf("=") + 1).trim().replace(/^"|"$/g, "")]),
);
const admin = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const [entete, ...reste] = readFileSync(fichier, "utf8").replace(/^﻿/, "").trim().split(/\r?\n/);
if (entete !== "player_id,nom_reference,categorie,test,valeur") throw new Error("Colonnes inattendues : " + entete);
const lignes = reste.map((l) => l.split(","));

const TESTS = ["t_5_10_5", "t_60_pieds", "exit_velo", "pull_down", "pop_time", "rapide", "changement"];
const ids = [...new Set(lignes.map((l) => l[0]))];
const { data: profils, error } = await admin.from("profiles").select("id, full_name").in("id", ids);
if (error) throw error;
const noms = new Map(profils.map((p) => [p.id, p.full_name ?? ""]));
const simple = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/\s+/g, " ").trim().toLowerCase();

const erreurs = [];
const differences = new Set();
for (const [id, nom, categorie, test, valeur] of lignes) {
  if (!noms.has(id)) erreurs.push(`${nom} : identifiant introuvable`);
  else if (simple(noms.get(id)) !== simple(nom)) differences.add(`${nom} → ${noms.get(id)}`);
  if (!["14U", "16U", "18U"].includes(categorie) || !TESTS.includes(test) || !(Number(valeur) > 0 && Number(valeur) < 1000))
    erreurs.push(`${nom} : ligne invalide (${categorie}, ${test}, ${valeur})`);
}
const cles = lignes.map((l) => `${l[0]} ${l[3]}`);
if (new Set(cles).size !== cles.length) erreurs.push("Deux valeurs pour la même joueuse et le même test.");

console.log(`${lignes.length} résultats, ${ids.length} joueuses, date du ${date}.`);
for (const t of TESTS) console.log(`  ${t} : ${lignes.filter((l) => l[3] === t).length}`);
if (differences.size) console.log("Noms écrits différemment (à vérifier) :\n  " + [...differences].join("\n  "));
if (erreurs.length) {
  console.error("Importation refusée :\n  " + erreurs.join("\n  "));
  process.exit(1);
}

if (option !== "--go") {
  console.log("Essai seulement : rien n'a été écrit. Ajouter --go pour importer.");
} else {
  const { error: echec } = await admin.from("tests_physiques").upsert(
    lignes.map(([player_id, , categorie, test, valeur]) => ({ player_id, date_test: date, categorie, test, valeur: Number(valeur) })),
    { onConflict: "player_id,date_test,test" },
  );
  if (echec) throw echec;
  const { count } = await admin.from("tests_physiques").select("id", { count: "exact", head: true }).eq("date_test", date);
  console.log(`Importé. ${count} résultats au ${date} dans la base.`);
}
