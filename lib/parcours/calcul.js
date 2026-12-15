// Logique de calcul du questionnaire de parcours.
// Module pur (aucune dépendance) : utilisé par le formulaire ET par le serveur.
// Le serveur recalcule toujours : il ne fait jamais confiance au résultat du navigateur.

export const MOIS = ['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'];

export const PARCOURS = [
  { k: 'A', n: '12e année en ligne, 12 mois', off: 1, ceg: false, len: 'Latitude pour l\'entraînement, les voyages et le développement', plus: "Horaire flexible : latitude pour l'entraînement, les voyages (tournois, camps, visites) et le développement.", moins: "" },
  { k: 'B', n: '12e année en ligne, 24 mois', off: 2, ceg: false, len: 'Latitude pour l\'entraînement, les voyages et le développement, sur deux ans', plus: "Horaire flexible : latitude pour l'entraînement, les voyages (tournois, camps, visites) et le développement.", moins: "" },
  { k: 'C', n: 'Cégep, 2 ans',         off: 2, ceg: true,  len: 'DEC pré-universitaire', plus: "Diplôme d'études collégiales (DEC) du Québec, études en personne.", moins: "Horaire fixe et rigide : peu de latitude pour les entraînements, les voyages, les tournois et les camps." },
  { k: 'D', n: 'Cégep, 3 ans',         off: 3, ceg: true,  len: 'DEC technique', plus: "Diplôme d'études collégiales (DEC) du Québec, études en personne.", moins: "Horaire fixe et rigide : peu de latitude pour les entraînements, les voyages, les tournois et les camps." },
];

// Mots qui changent selon le sport (softball au féminin, baseball au masculin).
export const sportParcours = (s) => (s === 'baseball' ? 'baseball' : 'softball');
export function vocabulaire(sport) {
  const g = sportParcours(sport) === 'baseball';
  return {
    programme: g ? 'Royal On Field Baseball' : 'Royal On Field Softball',
    joueur: g ? 'joueur' : 'joueuse',
    Joueur: g ? 'Joueur' : 'Joueuse',
    le: g ? 'le joueur' : 'la joueuse',
    Le: g ? 'Le joueur' : 'La joueuse',
    du: g ? 'du joueur' : 'de la joueuse',
    un: g ? 'un joueur' : 'une joueuse',
    il: g ? 'il' : 'elle',
    Il: g ? 'Il' : 'Elle',
    lui: g ? 'lui' : 'elle',
    e: g ? '' : 'e',
  };
}
export const POSITIONS_SPORT = {
  softball: ['Lanceuse', 'Receveuse', 'Avant-champ', 'Voltigeuse', 'Polyvalente'],
  baseball: ['Lanceur', 'Receveur', 'Avant-champ', 'Voltigeur', 'Polyvalent'],
};

export const NIVEAUX = ['Secondaire III', 'Secondaire IV', 'Secondaire V', '12e année / diplômée', 'Cégep'];

export function fmtDate(d) {
  return d.getDate() + (d.getDate() === 1 ? 'er ' : ' ') + MOIS[d.getMonth()] + ' ' + d.getFullYear();
}

export function parseDate(iso) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || '');
  if (!m) return null;
  const d = new Date(+m[1], +m[2] - 1, +m[3]);
  return d.getMonth() === +m[2] - 1 ? d : null;
}

// Année de la rentrée qui suit le 19e anniversaire :
// anniversaire avant le 1er septembre -> cet automne; sinon l'automne suivant.
export function dateRepere(dob) {
  const y = dob.getFullYear() + 19;
  const b = new Date(y, dob.getMonth(), dob.getDate());
  return b < new Date(y, 8, 1) ? y : y + 1;
}

const saisons = (entree, debut) => Math.max(0, Math.min(5, 5 - (entree - debut)));
export const plage = (a, b) => (a === b ? String(a) : a + ' à ' + b);

/**
 * @param {object} i  { sport:'softball'|'baseball', dob:'YYYY-MM-DD', fin:2027, niveau, projet:'dip'|'direct'|'idk', duree:'1'|'2'|'idk' }
 * @param {Date} now
 */
export function calculer(i, now = new Date()) {
  const dob = parseDate(i.dob);
  const G = Number(i.fin);
  if (!dob || !Number.isInteger(G) || G < 2024 || G > 2035) return null;
  const T = dateRepere(dob);
  const sport = sportParcours(i.sport);
  const v = vocabulaire(sport);
  // Contacts NCAA D1 : 1er septembre au softball, 1er août au baseball.
  const moisD1 = sport === 'baseball' ? 7 : 8;
  const projet = ['dip', 'direct'].includes(i.projet) ? i.projet : 'idk';
  const duree = ['1', '2'].includes(String(i.duree)) ? String(i.duree) : 'idk';

  const liste = PARCOURS.map((d) => {
    const entree = G + d.off;
    const debutB = d.ceg ? T : Math.min(entree, T);          // lecture B : seul l'âge démarre l'horloge
    const debutA = d.ceg ? Math.min(G, T) : Math.min(entree, T); // lecture A : le cégep démarre l'horloge à l'entrée
    const sB = saisons(entree, debutB), sA = saisons(entree, debutA);
    const best = Math.max(sA, sB), worst = Math.min(sA, sB);
    let score = worst * 3 + best;
    if (projet === 'dip' && d.ceg) score += 3;
    if (projet === 'direct' && !d.ceg) score += 3;
    if (duree === '1' && d.k === 'A') score += 3;
    if (duree === '2' && d.off >= 2) score += 3;
    if (duree === '1' && d.off >= 3) score -= 2;
    return {
      ...d, entree, worst, best, marge: T - entree, score,
      d2: new Date(entree - 3, 5, 15), d1: new Date(entree - 3, moisD1, 1),
      signature: 'novembre ' + (entree - 1),
      sram: d.ceg ? '1er mars ' + G : null,
    };
  });

  // Parcours retenus : filtre selon les choix déjà faits, puis un par option encore indécise.
  let pool = liste.filter((o) => {
    if (projet === 'dip' && !o.ceg) return false;
    if (projet === 'direct' && o.ceg) return false;
    if (duree === '1' && o.off !== 1) return false;
    if (duree === '2' && o.off < 2) return false;
    return true;
  });
  if (!pool.length) pool = liste.slice();
  pool.sort((a, b) => b.score - a.score);
  const meilleur = (f) => pool.find(f) || null;
  const cands = [];
  const add = (o) => { if (o && !cands.includes(o)) cands.push(o); };
  if (projet === 'idk') { add(meilleur((o) => o.ceg)); add(meilleur((o) => !o.ceg)); }
  if (duree === 'idk') { add(meilleur((o) => o.off === 1)); add(meilleur((o) => o.off >= 2)); }
  if (!cands.length) add(pool[0]);
  cands.sort((a, b) => b.score - a.score);

  // Alertes
  const alertes = [];
  if (T <= G) alertes.push("Sa date repère tombe avant ou pendant sa dernière année de secondaire : l'horloge pourrait démarrer avant son arrivée au collège américain. Ce cas doit être validé individuellement avec le NCAA Eligibility Center.");
  const ce = now.getFullYear() + (now.getMonth() >= 7 ? 1 : 0);
  let incoherent = false;
  const nv = i.niveau;
  const attendu = nv === 'Secondaire III' ? ce + 2 : nv === 'Secondaire IV' ? ce + 1 : nv === 'Secondaire V' ? ce : null;
  if (attendu !== null && G !== attendu) {
    incoherent = true;
    alertes.push("Vérifiez l'année de fin du secondaire : " + v.un + " actuellement en " + nv.replace('Secondaire', 'secondaire') + ' termine normalement son secondaire V en juin ' + attendu + ', et non en juin ' + G + ". Les dates suivent l'année entrée.");
  } else if ((nv === '12e année / diplômée' || nv === 'Cégep') && G >= ce) {
    incoherent = true;
    alertes.push("Vérifiez l'année de fin du secondaire : " + v.un + " déjà en " + (nv === 'Cégep' ? 'cégep' : '12e année ou diplômé' + v.e) + ' a terminé son secondaire V en juin ' + (ce - 1) + ' ou avant, et non en juin ' + G + '.');
  }
  if (!incoherent && (G < now.getFullYear() || (G === now.getFullYear() && now.getMonth() >= 5)))
    alertes.push("L'année de fin du secondaire est déjà passée ou terminée : certaines étapes du calendrier peuvent être en retard. Nous en discuterons à la rencontre.");

  return {
    sport, dob, fin: G, repere: T,
    anniversaire19: new Date(dob.getFullYear() + 19, dob.getMonth(), dob.getDate()),
    projet, duree, parcours: liste, candidats: cands, multi: cands.length > 1, alertes,
  };
}

export const LIBELLE_PROJET = { dip: 'diplôme québécois (DEC)', direct: '12e année en ligne', idk: 'pas décidé entre le DEC et la 12e année en ligne' };
export const LIBELLE_DUREE = { '1': '1 an', '2': '2 ans', idk: 'pas décidé : 1 an ou 2 ans' };
export const DIVISIONS = ['NCAA D1', 'NCAA D2', 'NCAA D3', 'NAIA', 'NJCAA'];

export const ouverture = (d, now) => (d <= now ? 'ouverte depuis le ' + fmtDate(d) : 'ouvre le ' + fmtDate(d));

export function margeTexte(o) {
  if (o.marge > 0) return o.marge + ' an' + (o.marge > 1 ? 's' : '') + ' de marge';
  if (o.marge === 0) return 'aucune marge';
  return 'arrivée ' + -o.marge + ' an' + (o.marge < -1 ? 's' : '') + ' après la date repère';
}

export function resumeTexte(i, r) {
  const L = [];
  const v = vocabulaire(r.sport);
  L.push('QUESTIONNAIRE DE PARCOURS — ' + v.programme);
  L.push(v.Joueur + ' : ' + ((i.prenom || '') + ' ' + (i.nom || '')).trim());
  L.push('Naissance : ' + fmtDate(r.dob) + ' · Date repère (19 ans) : automne ' + r.repere);
  L.push('Fin du secondaire V : juin ' + r.fin + ' · Niveau actuel : ' + (i.niveau || '—'));
  L.push('Position : ' + (i.position || '—') + ' · Équipe : ' + (i.equipe || '—'));
  L.push('Projet scolaire : ' + LIBELLE_PROJET[r.projet] + ' · Développement : ' + LIBELLE_DUREE[r.duree]);
  const choisi = r.parcours.find((o) => o.k === i.choix);
  L.push('Parcours choisi : ' + (choisi ? choisi.k + ' · ' + choisi.n : 'pas encore choisi'));
  L.push('Divisions : ' + ((i.divisions || []).join(', ') || '—') + ' · Anglais : ' + (i.anglais || '—') + ' · Domaine : ' + (i.domaine || '—'));
  L.push('');
  r.parcours.forEach((o) => L.push(o.k + ' · ' + o.n + ' : arrivée ' + o.entree + ', saisons ' + plage(o.worst, o.best) + '/5, ' + margeTexte(o)));
  L.push('Options correspondant à ses choix : ' + r.candidats.map((o) => o.k).join(', '));
  if (i.objectifs) L.push('', 'Objectifs / questions : ' + i.objectifs);
  L.push('', 'Parent / tuteur : ' + (i.parent || '—') + ' · Courriel : ' + (i.courrielParent || '—') + (i.telephone ? ' · Tél. : ' + i.telephone : ''));
  L.push('', 'Calculs informatifs; à confirmer par écrit auprès du NCAA Eligibility Center.');
  return L.join('\n');
}

// ---------- Plan d'action et calendrier -------------------------------------------------

export const ARC = {
  nom: 'Athlete Recruiting Centre',
  contact: 'Aurélie Leblanc',
  courriel: 'aurelie@athlete-centre.ca',
  site: 'www.athlete-centre.ca',
  suggestion: "Royal On Field suggère l'embauche d'Athlete Recruiting Centre pour gérer le volet scolaire. L'agence offre des services complets : contacter les écoles, assurer le suivi scolaire, produire la vidéo de promotion, etc. Engager l'agence est un choix personnel de la famille : ce n'est pas une obligation du programme.",
};

const jourMs = 86400000;
const moisAnnee = (d) => MOIS[d.getMonth()] + ' ' + d.getFullYear();

/**
 * Étapes à faire et leur calendrier pour le parcours choisi (k = 'A'..'D', ou vide si pas encore choisi).
 * `faites` : identifiants des étapes déjà complétées. Le calendrier se recalcule à chaque appel :
 * une étape non faite dont la date est passée est replacée à « maintenant » (en retard).
 */
export function etapes(r, k, now = new Date(), faites = []) {
  const fait = new Set(faites);
  const o = k ? r.parcours.find((p) => p.k === k) : null;
  const v = vocabulaire(r.sport);
  const L = [];
  const add = (id, date, titre, detail, opt = {}) => L.push({ id, date, titre, detail, precis: !!opt.precis, info: !!opt.info });

  if (o) add('rencontre', now, 'Rencontre avec Royal On Field', 'Finaliser le plan individuel pour le parcours ' + o.k + ' · ' + o.n + '.');
  else add('choix', now, 'Choisir son parcours parmi les options', 'Choisis le parcours qui te convient (A, B, C ou D). Tu pourras le changer en tout temps : le calendrier se recalcule.');
  add('arc', now, 'Engager ' + ARC.nom, ARC.suggestion + ' Contact : ' + ARC.contact + ', ' + ARC.courriel + ', ' + ARC.site + '.');
  add('profil', now, 'Ouvrir son dossier au NCAA Eligibility Center', 'Créer le profil en ligne ' + v.du + ' et y garder ses relevés et sa preuve de graduation.');

  if (o) {
    const E = o.entree;
    if (o.ceg) add('ecrit-ncaa', now, 'Demander au NCAA, par écrit, sa lecture du DEC', "Le cégep démarre-t-il l'horloge de cinq ans? La réponse doit venir du NCAA, par écrit, avant l'inscription.");
    add('video', new Date(E - 3, 3, 1), 'Vidéo de recrutement et CV sportif prêts', "À avoir en main avant le début des rencontres en personne D2. Athlete Recruiting Centre peut produire la vidéo de promotion.", { precis: true });
    add('d2', o.d2, 'Rencontres en personne NCAA D2', 'Les entraîneurs D2 peuvent écrire et téléphoner en tout temps. Les rencontres en personne hors de leur campus sont permises à partir de cette date.', { precis: true, info: true });
    add('d1', o.d1, 'Ouverture des contacts NCAA D1', 'Les entraîneurs D1 peuvent communiquer avec ' + v.lui + ' à partir de cette date.', { precis: true, info: true });
    add('liste', new Date(E - 2, 8, 1), "Liste cible d'écoles et premiers contacts", "Ambition, réaliste et certitude : l'agence contacte les écoles et fait le suivi avec les entraîneurs.", { precis: true });
    [E - 2, E - 1].forEach((an) => {
      const d = new Date(an, 5, 12);
      if (d.getTime() >= now.getTime() - jourMs) add('camps-' + an, d, 'Été ' + an + ' : camps et visites', 'Grande fenêtre de contact : du 12 juin au 31 juillet.', { precis: true });
    });
    add('admission', new Date(E - 1, 8, 1), "Demandes d'admission et test d'anglais", "Déposer les demandes d'admission, les bourses et le test d'anglais si l'école l'exige.", { precis: true });
    add('signature', new Date(E - 1, 10, 1), 'Ouverture de la signature', "Période de signature de la lettre d'intention (" + o.signature + ').', { precis: true });
    if (o.sram) add('sram', new Date(r.fin, 2, 1), 'Demande SRAM au cégep', o.sram + ' (à confirmer).', { precis: true });
    add('releves', new Date(E, 5, 30), 'Relevés finaux et preuve de graduation', "Transmettre les relevés finaux et la preuve de graduation à l'école et au NCAA.", { precis: true });
    add('arrivee', new Date(E, 7, 15), 'Arrivée au collège américain', "Examen médical, preuve d'assurance, visa si requis. Rentrée : automne " + E + '.', { precis: true });
  }

  const sortie = L.map((e) => {
    const faite = fait.has(e.id);
    const passe = e.date.getTime() < now.getTime() - jourMs;
    const retard = !e.info && !faite && passe;
    let quand;
    if (e.info) quand = passe ? 'Déjà ouvert · ' + fmtDate(e.date) : fmtDate(e.date);
    else if (retard) quand = 'À faire maintenant (prévu : ' + moisAnnee(e.date) + ')';
    else if (e.date.getTime() <= now.getTime() + jourMs) quand = 'Maintenant';
    else quand = e.precis && e.date.getDate() !== 1 ? fmtDate(e.date) : moisAnnee(e.date);
    return { id: e.id, titre: e.titre, detail: e.detail, quand, info: e.info, fait: faite, retard, ordre: retard ? now.getTime() : e.date.getTime(), original: e.date.getTime() };
  });
  sortie.sort((a, b) => a.ordre - b.ordre || a.original - b.original);
  return sortie;
}
