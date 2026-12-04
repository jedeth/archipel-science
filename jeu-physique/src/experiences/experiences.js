/*
  LES EXPÉRIENCES À LA MAISON : LIRE LE CATALOGUE
  ===============================================
  Les fonctions qui servent le catalogue du matériel (materiel.js, objets.js) :

    materielDeLEtape(etape)    ce qu'il faut pour l'expérience d'une étape, objets nommés ;
    materielDesEtapes(etapes)  ce qu'il faut pour plusieurs étapes (une île, un archipel),
                               objet par objet, avec les étapes qui s'en servent ;
    listeDeCourses()           tous les objets du jeu, rangés par endroit de la maison ;
    controler()                les défauts du catalogue, vide si tout va bien.

  Logique pure. Le test (experiences.test.js) relit en plus chaque fiche du moule pour
  vérifier que le catalogue et les textes « à refaire » disent la même chose.
*/
import { OBJETS, LIEUX } from "./objets.js";
import { MATERIEL } from "./materiel.js";

// Un objet nommé : { cle, nom, lieu }.
const objet = (cle) => (OBJETS[cle] ? { cle, nom: OBJETS[cle][0], lieu: OBJETS[cle][1] } : undefined);

// Le matériel d'une étape : { objets: [{ cle, nom, lieu }], adulte, cadre }, ou undefined
// si l'étape n'a pas d'expérience à refaire.
export function materielDeLEtape(etape) {
  const m = MATERIEL[etape];
  if (!m) return undefined;
  return { objets: m.objets.map(objet).filter(Boolean), adulte: m.adulte, cadre: m.cadre ?? null };
}

/*
  Le matériel de plusieurs étapes, objet par objet : [{ cle, nom, lieu, etapes: [...] }],
  rangé par endroit (l'ordre de LIEUX) puis par première apparition. Les étapes sans
  expérience sont ignorées.
*/
export function materielDesEtapes(etapes) {
  const parObjet = {};
  for (const e of etapes) {
    for (const cle of MATERIEL[e]?.objets ?? []) {
      parObjet[cle] ??= { ...objet(cle), etapes: [] };
      parObjet[cle].etapes.push(e);
    }
  }
  const rang = Object.keys(LIEUX);
  return Object.values(parObjet).sort((a, b) => rang.indexOf(a.lieu) - rang.indexOf(b.lieu));
}

// La liste de courses du jeu entier : { lieu: [{ cle, nom, lieu, etapes }] }, dans l'ordre de LIEUX.
export function listeDeCourses() {
  const tout = materielDesEtapes(Object.keys(MATERIEL));
  const liste = {};
  for (const lieu of Object.keys(LIEUX)) liste[lieu] = tout.filter((o) => o.lieu === lieu);
  return liste;
}

// Les défauts du catalogue, en français. Ce que les fiches disent est vérifié par le test.
export function controler() {
  const defauts = [];
  for (const [cle, [nom, lieu]] of Object.entries(OBJETS)) {
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(cle)) defauts.push(`objet mal nommé : « ${cle} »`);
    if (!nom) defauts.push(`${cle} : objet sans nom`);
    if (!LIEUX[lieu]) defauts.push(`${cle} : lieu inconnu « ${lieu} »`);
  }
  const utilises = new Set();
  for (const [etape, m] of Object.entries(MATERIEL)) {
    if (!Array.isArray(m.objets)) { defauts.push(`${etape} : pas de liste d'objets`); continue; }
    if (new Set(m.objets).size !== m.objets.length) defauts.push(`${etape} : un objet cité deux fois`);
    for (const o of m.objets) { if (!OBJETS[o]) defauts.push(`${etape} : objet inconnu « ${o} »`); utilises.add(o); }
    if (m.adulte !== false && (typeof m.adulte !== "string" || m.adulte.length < 3)) defauts.push(`${etape} : « adulte » doit être false ou une raison`);
    if (m.cadre !== undefined && typeof m.cadre !== "string") defauts.push(`${etape} : cadre mal formé`);
  }
  for (const cle of Object.keys(OBJETS)) if (!utilises.has(cle)) defauts.push(`objet jamais utilisé : « ${cle} »`);
  return defauts;
}
