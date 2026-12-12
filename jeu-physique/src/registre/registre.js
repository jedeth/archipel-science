/*
  LE REGISTRE DES CARTES VALIDÉES
  ===============================
  Décision de Jérôme des 2 et 3 décembre 2026. Une carte qu'il a validée garde son fond
  pour toujours : l'enfant qui l'a gagnée retrouvera, dans un an, la même règle et le même
  défi. Le registre est la liste de ces cartes. Il est rangé dans cartes-validees.json, et
  il repart vide : Jérôme valide les cartes une à une.

  CE QUE LE REGISTRE GARDE, pour chaque carte validée :
    id         : l'identifiant de la carte, "parts1" ;
    famille    : sa famille, "ocean" (voir fonds.js) ;
    validee    : le jour de la validation, "2026-12-05" ;
    fond       : une copie du fond ce jour-là ;
    empreinte  : l'empreinte de ce fond (voir plus bas) ;
    revisions  : les corrections tracées depuis, dans l'ordre : { date, raison, fond, empreinte } ;
    retiree    : si la carte a quitté le jeu : { date, raison }. Sinon, la clé est absente.

  QU'EST-CE QU'UNE EMPREINTE ? Un petit texte de 64 signes calculé à partir du fond, par une
  recette connue de tous (SHA-256). Deux fonds identiques donnent la même empreinte. Changer
  une seule lettre du fond donne une empreinte toute différente. Comparer deux empreintes,
  c'est donc comparer deux fonds, d'un coup d'œil.

  LES QUATRE GESTES.
    valider : la carte entre au registre. Son fond est gelé.
    réviser : on a trouvé une erreur dans une carte validée (une faute, une règle fausse).
              On corrige le jeu, puis on trace la correction : date, raison, nouveau fond.
              L'identifiant ne change pas, et l'ancien fond reste lisible dans le registre.
    retirer : le défi doit vraiment changer. La carte quitte le jeu, une NOUVELLE carte la
              remplace sous un autre identifiant. L'ancienne reste au registre et dans les
              journaux des enfants : aucun parcours n'est réécrit. Son identifiant ne
              resservira jamais.
    contrôler : comparer le registre au jeu d'aujourd'hui. C'est le test registre.test.js :
              si le fond d'une carte validée a changé sans révision, le test échoue.

  CE FICHIER NE TOURNE PAS DANS LE JEU. Il se sert de « node:crypto », l'outil de Node pour
  calculer des empreintes, qui n'existe pas dans un navigateur. Seuls le test et l'outil
  outils/registre/registre.mjs l'utilisent. Le jeu, s'il veut un jour savoir qu'une carte
  est validée, lira simplement cartes-validees.json.

  Logique pure : aucune fonction ne lit ni n'écrit de fichier, aucune ne modifie ce qu'elle
  reçoit. Vérifié par registre.test.js.
*/
import { createHash } from "node:crypto";

// Le numéro du format du registre. Il changera si le format change un jour.
export const VERSION_DU_REGISTRE = 1;

// Rend un registre tout neuf.
export function registreVide() {
  return { version: VERSION_DU_REGISTRE, cartes: [] };
}

// ---- L'empreinte d'un fond ---------------------------------------------------------------

// Vrai si la valeur est un objet ordinaire : ni null, ni une liste, ni une date, ni autre chose.
function estUnObjetOrdinaire(valeur) {
  if (typeof valeur !== "object" || valeur === null || Array.isArray(valeur)) return false;
  const modele = Object.getPrototypeOf(valeur);
  return modele === Object.prototype || modele === null;
}

// Recopie une valeur en la rangeant : les clés des objets par ordre alphabétique, les
// lettres accentuées écrites d'une seule façon (« NFC » : un « é » est un seul signe, pas
// un « e » suivi d'un accent). « chemin » sert seulement au message d'erreur.
function ranger(valeur, chemin) {
  if (valeur === null || typeof valeur === "boolean") return valeur;
  if (typeof valeur === "string") return valeur.normalize("NFC");
  if (typeof valeur === "number" && Number.isFinite(valeur)) return valeur;
  if (Array.isArray(valeur)) return valeur.map((element, i) => ranger(element, chemin + "[" + i + "]"));
  if (estUnObjetOrdinaire(valeur)) {
    const range = {};
    for (const cle of Object.keys(valeur).sort()) {
      range[cle] = ranger(valeur[cle], chemin === "" ? cle : chemin + "." + cle);
    }
    return range;
  }
  throw new Error(
    "Un fond ne contient que des textes, des nombres, des listes et des fiches. " +
    "Ce n'est pas le cas de « " + (chemin || "le fond") + " » (" + typeof valeur + ").",
  );
}

/**
 * Écrit un fond d'une seule façon possible : deux fonds égaux donnent le même texte, même
 * si leurs clés n'ont pas été écrites dans le même ordre.
 * Reçoit : un fond (voir fonds.js).
 * Renvoie : un texte. Lève une erreur si le fond contient une fonction, « undefined »…
 */
export function formeCanonique(fond) {
  return JSON.stringify(ranger(fond, ""));
}

/**
 * L'empreinte d'un fond.
 * Reçoit : un fond.
 * Renvoie : "sha256:" suivi de 64 signes (des chiffres et les lettres a à f).
 */
export function empreinteDuFond(fond) {
  return "sha256:" + createHash("sha256").update(formeCanonique(fond), "utf8").digest("hex");
}

// ---- Dire ce qui a changé ----------------------------------------------------------------

// Met un fond à plat : { regle: "…", defi: { parts: 6 } } devient
// la table  "regle" → "…",  "defi.parts" → 6.
function aPlat(valeur, chemin, table) {
  if (Array.isArray(valeur) || estUnObjetOrdinaire(valeur)) {
    const cles = Array.isArray(valeur) ? valeur.map((_, i) => i) : Object.keys(valeur);
    if (cles.length === 0) table.set(chemin, Array.isArray(valeur) ? "[]" : "{}");
    for (const cle of cles) {
      const suite = Array.isArray(valeur) ? chemin + "[" + cle + "]" : chemin === "" ? cle : chemin + "." + cle;
      aPlat(valeur[cle], suite, table);
    }
    return table;
  }
  table.set(chemin, JSON.stringify(valeur));
  return table;
}

/**
 * Les différences entre deux fonds.
 * Reçoit : le fond d'avant, le fond d'après.
 * Renvoie : une liste de { chemin, avant, apres }, par ordre alphabétique des chemins.
 *           « avant » ou « apres » vaut null quand la ligne n'existait pas, ou n'existe plus.
 *           Une liste vide si les deux fonds sont égaux.
 */
export function ecartsEntre(avant, apres) {
  const a = aPlat(ranger(avant, ""), "", new Map());
  const b = aPlat(ranger(apres, ""), "", new Map());
  const chemins = [...new Set([...a.keys(), ...b.keys()])].sort();
  return chemins
    .filter((chemin) => a.get(chemin) !== b.get(chemin))
    .map((chemin) => ({ chemin, avant: a.get(chemin) ?? null, apres: b.get(chemin) ?? null }));
}

// ---- Les dates ---------------------------------------------------------------------------

/**
 * Vrai si le texte est un vrai jour du calendrier, écrit "2026-12-05".
 * "2026-02-30" est refusé : ce jour n'existe pas.
 */
export function estUnJour(texte) {
  if (typeof texte !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(texte)) return false;
  const date = new Date(texte + "T00:00:00Z");
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === texte;
}

// ---- Lire une entrée ---------------------------------------------------------------------

/**
 * Le fond en vigueur d'une carte validée : celui de sa dernière révision, sinon celui de
 * sa validation.
 * Reçoit : une entrée du registre.
 * Renvoie : { fond, empreinte, depuis }, « depuis » étant le jour où ce fond a été fixé.
 */
export function fondEnVigueur(entree) {
  const derniere = entree.revisions.at(-1);
  if (derniere !== undefined) return { fond: derniere.fond, empreinte: derniere.empreinte, depuis: derniere.date };
  return { fond: entree.fond, empreinte: entree.empreinte, depuis: entree.validee };
}

// L'entrée d'une carte, ou null si elle n'est pas au registre.
function entreeDe(registre, id) {
  return registre.cartes.find((entree) => entree.id === id) ?? null;
}

// ---- Contrôler ---------------------------------------------------------------------------

// Vrai si la valeur est un texte qui ne contient pas que des espaces.
function estUnTextePlein(valeur) {
  return typeof valeur === "string" && valeur.trim() !== "";
}

// Les défauts d'une entrée prise seule : ce qui prouve que le registre a été retouché à la
// main, ou mal écrit. Rend une liste de phrases.
function defautsDeLEntree(entree) {
  if (!estUnObjetOrdinaire(entree) || !estUnTextePlein(entree.id)) {
    return ["Le registre contient une ligne sans identifiant."];
  }
  const carte = "La carte « " + entree.id + " »";
  const defauts = [];
  if (!estUnJour(entree.validee)) defauts.push(carte + " n'a pas de jour de validation lisible (attendu : 2026-12-05).");
  if (!Array.isArray(entree.revisions)) return [...defauts, carte + " n'a pas de liste de révisions."];

  // Chaque fond gardé doit porter sa propre empreinte : sinon quelqu'un a retouché l'un sans l'autre.
  const etats = [{ nom: "sa validation", jour: entree.validee, fond: entree.fond, empreinte: entree.empreinte },
    ...entree.revisions.map((revision, i) => ({
      nom: "sa révision n° " + (i + 1), jour: revision?.date, fond: revision?.fond, empreinte: revision?.empreinte, raison: revision?.raison, revision: true,
    }))];
  let jourPrecedent = null;
  for (const etat of etats) {
    let calculee = null;
    try { calculee = empreinteDuFond(etat.fond); } catch { /* un fond illisible : dit juste après */ }
    if (!estUnObjetOrdinaire(etat.fond) || calculee === null) {
      defauts.push(carte + " : le fond gardé à " + etat.nom + " est illisible.");
    } else if (calculee !== etat.empreinte) {
      defauts.push(carte + " : l'empreinte écrite à " + etat.nom + " n'est pas celle du fond gardé à côté. Le registre a été retouché à la main.");
    }
    if (etat.revision) {
      if (!estUnJour(etat.jour)) defauts.push(carte + " : " + etat.nom + " n'a pas de jour lisible.");
      if (!estUnTextePlein(etat.raison)) defauts.push(carte + " : " + etat.nom + " ne dit pas sa raison.");
    }
    if (estUnJour(etat.jour) && jourPrecedent !== null && etat.jour < jourPrecedent) {
      defauts.push(carte + " : " + etat.nom + " est datée d'avant ce qui la précède.");
    }
    if (estUnJour(etat.jour)) jourPrecedent = etat.jour;
  }
  if (entree.retiree !== undefined && (!estUnJour(entree.retiree?.date) || !estUnTextePlein(entree.retiree?.raison))) {
    defauts.push(carte + " : son retrait doit dire son jour et sa raison.");
  }
  return defauts;
}

// Écrit une valeur d'un écart pour un message : « (rien) » quand la ligne n'existe pas.
function montrer(valeur) {
  return valeur === null ? "(rien)" : valeur;
}

/**
 * Compare le registre au jeu d'aujourd'hui.
 * Reçoit : registre : le contenu de cartes-validees.json ;
 *          cartes   : les cartes du jeu et leur fond (fondsDesCartes(), dans fonds.js).
 * Renvoie : la liste des problèmes, en phrases. Une liste vide : tout est en ordre.
 *
 * Ce qui est refusé :
 *   1. un registre mal écrit, ou retouché à la main (une empreinte qui ne colle plus) ;
 *   2. deux lignes pour la même carte ;
 *   3. une carte validée qui a disparu du jeu sans être retirée ;
 *   4. une carte validée dont le fond a changé sans révision ;
 *   5. une carte retirée qui est encore dans le jeu, ou dont l'identifiant a resservi.
 */
export function controlerLeRegistre(registre, cartes) {
  if (!estUnObjetOrdinaire(registre) || registre.version !== VERSION_DU_REGISTRE || !Array.isArray(registre.cartes)) {
    return ["Le registre est illisible : on attend { \"version\": " + VERSION_DU_REGISTRE + ", \"cartes\": [ … ] }."];
  }
  const problemes = [];
  const duJeu = new Map(cartes.map((carte) => [carte.id, carte]));
  const vus = new Set();

  for (const entree of registre.cartes) {
    const defauts = defautsDeLEntree(entree);
    problemes.push(...defauts);
    if (defauts.length > 0) continue;   // une entrée abîmée : inutile de la comparer au jeu

    const carte = "La carte « " + entree.id + " »";
    if (vus.has(entree.id)) { problemes.push(carte + " est écrite deux fois dans le registre."); continue; }
    vus.add(entree.id);

    const aujourdhui = duJeu.get(entree.id) ?? null;
    if (entree.retiree !== undefined) {
      if (aujourdhui !== null) {
        problemes.push(carte + " a été retirée le " + entree.retiree.date + ", mais une carte du jeu porte encore cet identifiant. Un identifiant retiré ne ressert jamais.");
      }
      continue;
    }
    if (aujourdhui === null) {
      problemes.push(carte + " est validée, mais elle n'est plus dans le jeu. Une carte validée ne disparaît pas : la remettre, ou tracer son retrait (npm run registre -- retirer " + entree.id + " --raison \"…\").");
      continue;
    }
    const vigueur = fondEnVigueur(entree);
    if (empreinteDuFond(aujourdhui.fond) === vigueur.empreinte) continue;

    const lignes = ecartsEntre(vigueur.fond, aujourdhui.fond)
      .map((ecart) => "    " + ecart.chemin + " : " + montrer(ecart.avant) + "  est devenu  " + montrer(ecart.apres));
    problemes.push(
      carte + " est validée depuis le " + entree.validee + ", et son fond a changé :\n" + lignes.join("\n") +
      "\n  Si c'est une erreur de manipulation : remettre le texte d'avant." +
      "\n  Si c'est une correction voulue : la tracer (npm run registre -- reviser " + entree.id + " --raison \"…\").",
    );
  }
  return problemes;
}

// ---- Les trois gestes qui écrivent -------------------------------------------------------

// Cherche une carte du jeu par son identifiant. Lève une erreur si elle n'existe pas.
function carteDuJeu(cartes, id) {
  const carte = cartes.find((c) => c.id === id);
  if (carte === undefined) throw new Error("Aucune carte du jeu ne s'appelle « " + id + " ».");
  return carte;
}

// Refuse un jour mal écrit, avec une phrase claire.
function exigerUnJour(jour) {
  if (!estUnJour(jour)) throw new Error("Le jour « " + jour + " » n'est pas lisible (attendu : 2026-12-05).");
}

// Refuse une raison vide. Rend la raison sans espaces autour.
function exigerUneRaison(raison) {
  if (!estUnTextePlein(raison)) throw new Error("Il faut dire pourquoi, en une phrase : --raison \"…\".");
  return raison.trim();
}

/**
 * Valide une carte : elle entre au registre, son fond est gelé.
 * Reçoit : le registre, les cartes du jeu (fondsDesCartes()), l'identifiant, le jour.
 * Renvoie : un nouveau registre. Celui qu'on a reçu n'est pas modifié.
 * Lève une erreur si la carte n'existe pas, s'il lui manque quelque chose (son défi), ou
 * si elle est déjà au registre.
 */
export function validerUneCarte(registre, cartes, id, jour) {
  const carte = carteDuJeu(cartes, id);
  exigerUnJour(jour);
  if (entreeDe(registre, id) !== null) throw new Error("La carte « " + id + " » est déjà au registre.");
  if (carte.manque !== null) throw new Error("La carte « " + id + " » ne peut pas être validée : " + carte.manque + ".");
  const fond = ranger(carte.fond, "");
  const entree = { id, famille: carte.famille, validee: jour, empreinte: empreinteDuFond(fond), fond, revisions: [] };
  return { ...registre, cartes: [...registre.cartes, entree] };
}

/**
 * Trace la révision d'une carte validée : le jeu a été corrigé, on note quand et pourquoi.
 * Reçoit : le registre, les cartes du jeu, l'identifiant, le jour, la raison.
 * Renvoie : un nouveau registre.
 * Lève une erreur si la carte n'est pas validée, si elle est retirée, si son fond n'a pas
 * changé, ou si la raison manque.
 */
export function reviserUneCarte(registre, cartes, id, jour, raison) {
  const carte = carteDuJeu(cartes, id);
  exigerUnJour(jour);
  const motif = exigerUneRaison(raison);
  const entree = entreeDe(registre, id);
  if (entree === null) throw new Error("La carte « " + id + " » n'est pas au registre : il n'y a rien à réviser.");
  if (entree.retiree !== undefined) throw new Error("La carte « " + id + " » a été retirée : elle ne se révise plus.");
  const vigueur = fondEnVigueur(entree);
  if (jour < vigueur.depuis) throw new Error("Une révision ne peut pas être datée d'avant le " + vigueur.depuis + ".");
  const fond = ranger(carte.fond, "");
  const empreinte = empreinteDuFond(fond);
  if (empreinte === vigueur.empreinte) throw new Error("Le fond de la carte « " + id + " » n'a pas changé : il n'y a rien à réviser.");
  const revisee = { ...entree, revisions: [...entree.revisions, { date: jour, raison: motif, empreinte, fond }] };
  return { ...registre, cartes: registre.cartes.map((e) => (e === entree ? revisee : e)) };
}

/**
 * Trace le retrait d'une carte validée : elle quitte le jeu, elle reste au registre.
 * Reçoit : le registre, l'identifiant, le jour, la raison.
 * Renvoie : un nouveau registre.
 */
export function retirerUneCarte(registre, id, jour, raison) {
  exigerUnJour(jour);
  const motif = exigerUneRaison(raison);
  const entree = entreeDe(registre, id);
  if (entree === null) throw new Error("La carte « " + id + " » n'est pas au registre : il n'y a rien à retirer.");
  if (entree.retiree !== undefined) throw new Error("La carte « " + id + " » est déjà retirée.");
  if (jour < fondEnVigueur(entree).depuis) throw new Error("Un retrait ne peut pas être daté d'avant le " + fondEnVigueur(entree).depuis + ".");
  const retiree = { ...entree, retiree: { date: jour, raison: motif } };
  return { ...registre, cartes: registre.cartes.map((e) => (e === entree ? retiree : e)) };
}

/**
 * Le texte du fichier cartes-validees.json pour un registre.
 * Reçoit : un registre. Renvoie : son texte, indenté, terminé par un retour à la ligne.
 */
export function texteDuRegistre(registre) {
  return JSON.stringify(registre, null, 2) + "\n";
}
