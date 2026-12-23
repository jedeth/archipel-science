/*
  LES DEVOIRS DANS LE JEU
  =======================
  23 décembre 2026 (PROCHAINE-TRANCHE.md partie C ; journal/2026-12-23-tout-dans-le-jeu.md). Les devoirs
  que le parent pose sur sa page ne se voyaient que dans l'ancienne appli. Le jeu les lit chez son hôte
  (« /api/devoirs », la même route que l'appli), les garde dans le carnet pour les jours sans réseau, et
  « Aujourd'hui » montre celui qui reste à faire ; il se joue dans « Ma séance » (programmeDuDevoir,
  ../seance/programmes.js).

  CE QUE L'HÔTE ENVOIE, pour chaque devoir : le devoir lui-même (id, niveaux, chapitres, nombre, creeLe,
  echeance, clos), et ce que le jeu ne sait pas calculer seul, faute de connaître les gabarits de l'appli :
  « libelle » (« Niveau 4 · 20 exercices avant le vendredi 17 octobre »), « admises » (les compétences de
  l'appli que ses niveaux admettent), « avancement » (compté par l'hôte sur sa progression) et « luLe »
  (l'instant de ce compte).

  LE COMPTE DU JEU (23/12/2026, « un devoir fini le reste », PROCHAINE-TRANCHE.md § 1). Chaque réponse rangée
  par la séance dans le périmètre d'un devoir augmente, tout de suite, son compte, gardé dans le carnet
  (CLE_DES_COMPTES) : hors ligne, le devoir gardé avance aussitôt. Ce compte part avec la progression
  (« comptesDesDevoirs », ../seance/chez-l-hote.js) ; le serveur garde le plus grand compte atteint. Ainsi
  250 réponses faites hors ligne comptent toutes, alors que l'historique et la file d'attente de la séance
  n'en gardent que 200. Le compte repart chaque fois du plus grand de lui-même et de celui de l'hôte.

  La note du carnet commence par « jeu-physique:hote: » : l'appli l'efface à chaque connexion et
  déconnexion (olympiade/client/js/note-du-jeu.js), comme la lecture de l'hôte. Les devoirs d'un enfant
  ne restent donc pas sur l'appareil pour le suivant.

  Logique pure (sauf les appels qu'on lui passe), essayée par devoirs.test.js.
*/
import { adresseDeLaProgression } from "./hote.js";
import { reponseDuJeuDansLeDevoir, finEcheance } from "../../../commun/devoirs.js";
import { competencesDeLaReponse } from "../seance/seance.js";

export const CLE_DES_DEVOIRS = "jeu-physique:hote:devoirs:v1";
// Le compte du jeu, { id du devoir : nombre de réponses } (23/12/2026). Même préfixe : effacé à chaque connexion.
export const CLE_DES_COMPTES = "jeu-physique:hote:devoirs-comptes:v1";

const estUnObjet = (v) => v !== null && typeof v === "object" && !Array.isArray(v);
const estUnTexte = (v) => typeof v === "string" && v.length > 0 && v.length <= 300;
const estUneDate = (v) => typeof v === "string" && Number.isFinite(Date.parse(v));

/*
  L'adresse des devoirs chez l'hôte : à côté de celle de la progression (« /api/devoirs »).
  Reçoit : l'adresse de retour vers l'hôte, ou null. Renvoie : l'adresse, ou null sans hôte.
*/
export function adresseDesDevoirs(retour) {
  const progression = adresseDeLaProgression(retour);
  return progression === null ? null : progression.replace(/api\/progression$/, "api/devoirs");
}

/*
  Lit avec méfiance ce que l'hôte a envoyé (ou ce que le carnet a gardé : un simple texte).
  Reçoit : n'importe quoi. Renvoie : la liste des devoirs bien formés, les autres écartés ; [] pour tout
           ce qui n'est pas une liste.
*/
export function lireLesDevoirs(corps) {
  if (!Array.isArray(corps)) return [];
  return corps.filter((d) =>
    estUnObjet(d) && estUnTexte(d.id) && Number.isInteger(d.nombre) && d.nombre >= 1 &&
    estUneDate(d.creeLe) && /^\d{4}-\d{2}-\d{2}$/.test(String(d.echeance)) && estUnTexte(d.libelle) &&
    Array.isArray(d.admises) && d.admises.every((c) => typeof c === "string") &&
    estUnObjet(d.avancement) && Number.isInteger(d.avancement.fait) && d.avancement.fait >= 0 && estUneDate(d.luLe),
  ).map((d) => ({
    id: d.id, nombre: d.nombre, creeLe: d.creeLe, echeance: d.echeance, clos: d.clos === true, libelle: d.libelle,
    admises: [...d.admises], chapitres: Array.isArray(d.chapitres) ? d.chapitres.filter((c) => typeof c === "string") : [],
    avancement: { fait: d.avancement.fait, etat: String(d.avancement.etat ?? "en cours") }, luLe: d.luLe,
    // La date de fin, gardée par le serveur (23/12/2026) : un devoir fini le reste.
    faitLe: typeof d.faitLe === "string" ? d.faitLe : null,
  }));
}

// Garde les devoirs dans le carnet. Un carnet absent, plein ou interdit n'est pas une panne.
export function garderLesDevoirs(stockage, devoirs) {
  try { stockage.setItem(CLE_DES_DEVOIRS, JSON.stringify({ version: 1, devoirs })); } catch { /* tant pis */ }
}

// Les devoirs gardés dans le carnet ([] s'il n'y en a pas, ou si la note est abîmée).
export function devoirsGardes(stockage) {
  try {
    const note = JSON.parse(stockage.getItem(CLE_DES_DEVOIRS));
    return estUnObjet(note) && note.version === 1 ? lireLesDevoirs(note.devoirs) : [];
  } catch {
    return [];
  }
}

// Oublie les devoirs gardés (personne n'est plus connecté).
export function oublierLesDevoirs(stockage) {
  try { stockage.removeItem(CLE_DES_DEVOIRS); } catch { /* rien à oublier */ }
}

/*
  Demande ses devoirs à l'hôte. Ne casse jamais.
  Reçoit : l'adresse de retour, le carnet, la fonction qui appelle le réseau.
  Renvoie (promesse) : { etat, devoirs } : « sans-hote » ([]), « lus » (gardés dans le carnet),
           « refuses » (personne n'est connecté : les devoirs gardés sont oubliés, []), « injoignable »
           (les devoirs gardés).
*/
export async function demanderLesDevoirs(retour, stockage, chercher) {
  const adresse = adresseDesDevoirs(retour);
  if (adresse === null) return { etat: "sans-hote", devoirs: [] };
  try {
    const reponse = await chercher(adresse, { cache: "no-store", headers: { Accept: "application/json" } });
    if (reponse.status === 401 || reponse.status === 403) {
      oublierLesDevoirs(stockage);
      return { etat: "refuses", devoirs: [] };
    }
    if (reponse.ok) {
      const devoirs = lireLesDevoirs(await reponse.json());
      garderLesDevoirs(stockage, devoirs);
      return { etat: "lus", devoirs };
    }
  } catch {
    // Pas de réseau, ou une réponse illisible : les devoirs gardés.
  }
  return { etat: "injoignable", devoirs: devoirsGardes(stockage) };
}

// Le compte du jeu gardé dans le carnet ({} s'il n'y en a pas, ou si la note est abîmée).
export function comptesGardes(stockage) {
  try {
    const note = JSON.parse(stockage.getItem(CLE_DES_COMPTES));
    if (!estUnObjet(note)) return {};
    return Object.fromEntries(Object.entries(note).filter(([id, n]) => estUnTexte(id) && Number.isInteger(n) && n >= 0));
  } catch {
    return {};
  }
}

/*
  Une réponse du jeu est-elle dans le périmètre du devoir ?
  Reçoit : le devoir, l'item répondu ({ gabarit, coefficients }), la date de la réponse.
  Renvoie : un booléen : faite depuis la création du devoir (même en retard : il se fait encore), et dans
            son périmètre (commun/devoirs.js). Un gabarit inconnu n'y est pas.
*/
export function reponseDansLeDevoir(devoir, item, date) {
  if (!estUnObjet(item) || typeof item.gabarit !== "string") return false;
  const quand = Date.parse(date);
  if (!Number.isFinite(quand) || quand < Date.parse(devoir.creeLe)) return false;
  let competences;
  try { competences = competencesDeLaReponse(item); } catch { return false; }
  return reponseDuJeuDansLeDevoir(devoir, { gabarit: item.gabarit, competences }, devoir.admises);
}

/*
  Compte une réponse de la séance pour les devoirs (23/12/2026) : chaque devoir ouvert dont elle est dans le
  périmètre avance d'une réponse, à partir du plus grand de son compte gardé et du compte de l'hôte.
  Reçoit : le carnet, les devoirs (gardés), l'item répondu, la date de la réponse.
  Renvoie : le compte du jeu à jour ({ id: n }), gardé dans le carnet.
*/
export function compterUneReponse(stockage, devoirs, item, date) {
  const comptes = comptesGardes(stockage);
  let change = false;
  for (const d of devoirs) {
    if (d.clos || !reponseDansLeDevoir(d, item, date)) continue;
    comptes[d.id] = Math.max(comptes[d.id] ?? 0, d.avancement.fait) + 1;
    change = true;
  }
  if (change) {
    try { stockage.setItem(CLE_DES_COMPTES, JSON.stringify(comptes)); } catch { /* pas de carnet : l'hôte comptera sur l'historique */ }
  }
  return comptes;
}

/*
  Le devoir que montre « Aujourd'hui ».
  Reçoit : les devoirs (lus ou gardés), le compte du jeu ({ id: n }), l'instant présent (ms).
  Renvoie : null s'il n'y a rien à faire (aucun devoir, tous clos ou finis) ; sinon, pour celui dont
            l'échéance vient la première : { id, titre, fait, nombre, reste, echeance, enRetard }. Le compte
            montré est le plus grand de celui de l'hôte et de celui du jeu ; un devoir fini (faitLe, ou le
            quota atteint) ne revient pas. « enRetard » ne sert qu'à choisir une phrase sans reproche : un
            devoir en retard se fait encore.
*/
export function devoirAMontrer(devoirs, comptes, maintenant) {
  const aFaire = devoirs
    .filter((d) => !d.clos && d.faitLe === null && d.avancement.etat !== "fait")
    .map((d) => {
      const fait = Math.max(d.avancement.fait, comptes?.[d.id] ?? 0);
      return { id: d.id, titre: d.libelle, fait: Math.min(fait, d.nombre), nombre: d.nombre, reste: Math.max(0, d.nombre - fait), echeance: d.echeance, enRetard: maintenant > finEcheance(d) };
    })
    .filter((d) => d.reste > 0)
    .sort((a, b) => a.echeance.localeCompare(b.echeance));
  return aFaire[0] ?? null;
}

/*
  Ajoute le compte du jeu à une progression qui part chez l'hôte (« comptesDesDevoirs ») : pour chaque devoir,
  le plus grand de ce qu'elle porte déjà et du compte gardé. Reçoit : la progression (modifiée), le compte.
*/
export function ajouterLesComptes(progression, comptes) {
  if (Object.keys(comptes).length === 0) return progression;
  const deja = estUnObjet(progression.comptesDesDevoirs) ? progression.comptesDesDevoirs : {};
  const fusion = { ...deja };
  for (const [id, n] of Object.entries(comptes)) fusion[id] = Math.max(Number.isInteger(deja[id]) ? deja[id] : 0, n);
  progression.comptesDesDevoirs = fusion;
  return progression;
}

/*
  Le devoir d'un programme de séance (« devoir-<id> »), parmi les devoirs gardés.
  Reçoit : la clé, les devoirs. Renvoie : le devoir, ou null (une autre clé, ou un devoir disparu).
*/
export function devoirDeLaCle(cle, devoirs) {
  if (typeof cle !== "string" || !cle.startsWith("devoir-")) return null;
  return devoirs.find((d) => `devoir-${d.id}` === cle) ?? null;
}
