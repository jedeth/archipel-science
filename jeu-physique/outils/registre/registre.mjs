/*
  L'OUTIL DU REGISTRE
  ===================
  Le registre des cartes validées (src/registre/cartes-validees.json) ne s'écrit pas à la
  main : une empreinte ne se calcule pas de tête. Cet outil l'écrit.

  POUR LE LANCER, depuis le dossier jeu-physique :

      npm run registre                                    voir où on en est
      npm run registre -- voir parts1                     lire le fond d'une carte
      npm run registre -- valider parts1 parts2           valider des cartes
      npm run registre -- reviser parts1 --raison "…"     tracer la correction d'une carte validée
      npm run registre -- retirer parts1 --raison "…"     tracer le retrait d'une carte validée

  (Les deux tirets seuls, après « registre », disent à npm : la suite est pour l'outil.)

  DEUX RÉGLAGES, surtout utiles pour les essais :
      --jour 2026-12-05        dater le geste d'un autre jour qu'aujourd'hui
      --registre un/chemin     écrire dans un autre fichier que le vrai registre

  L'ORDRE DES GESTES POUR UNE CORRECTION : on corrige d'abord la carte dans le jeu ; le
  test du registre échoue alors, et montre ce qui a changé ; on relit ; puis on lance
  « reviser » avec la raison. Le test repasse.

  Toute la logique est dans src/registre/registre.js. Ici, on lit la commande, on lit le
  fichier, on appelle la logique, on écrit le fichier. La fonction « executer » ne touche
  à aucun fichier : c'est elle que le test essaie.
*/
import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { fondsDesCartes } from "../../src/registre/fonds.js";
import {
  controlerLeRegistre, validerUneCarte, reviserUneCarte, retirerUneCarte,
  fondEnVigueur, texteDuRegistre,
} from "../../src/registre/registre.js";

const VRAI_REGISTRE = fileURLToPath(new URL("../../src/registre/cartes-validees.json", import.meta.url));

const MODE_D_EMPLOI = [
  "Les commandes du registre :",
  "  voir                          où on en est",
  "  voir <carte>                  le fond d'une carte",
  "  valider <carte> [<carte>…]    valider des cartes",
  "  reviser <carte> --raison \"…\"  tracer la correction d'une carte validée",
  "  retirer <carte> --raison \"…\"  tracer le retrait d'une carte validée",
];

/**
 * Le jour d'aujourd'hui à Paris, écrit "2026-12-05".
 * Reçoit : un instant (par défaut, maintenant). Renvoie : un texte.
 */
export function jourDAujourdhui(instant = new Date()) {
  // Le format « en-CA » écrit justement année-mois-jour.
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Paris", year: "numeric", month: "2-digit", day: "2-digit" }).format(instant);
}

/**
 * Range les mots de la commande.
 * Reçoit : la liste des mots tapés après « registre », ["reviser", "parts1", "--raison", "une faute"].
 * Renvoie : { commande, cartes, reglages }, par exemple
 *           { commande: "reviser", cartes: ["parts1"], reglages: { raison: "une faute" } }.
 * Lève une erreur pour un réglage inconnu, ou sans valeur.
 */
export function lireLaCommande(mots) {
  const reglages = {};
  const libres = [];
  for (let i = 0; i < mots.length; i += 1) {
    const mot = mots[i];
    if (!mot.startsWith("--")) { libres.push(mot); continue; }
    const nom = mot.slice(2);
    if (!["raison", "jour", "registre"].includes(nom)) throw new Error("Réglage inconnu : " + mot + ".");
    const valeur = mots[i + 1];
    if (valeur === undefined || valeur.startsWith("--")) throw new Error("Il manque une valeur après " + mot + ".");
    reglages[nom] = valeur;
    i += 1;
  }
  return { commande: libres[0] ?? "voir", cartes: libres.slice(1), reglages };
}

// Écrit un fond pour la lecture : du JSON indenté, décalé de quatre espaces.
function montrerLeFond(fond) {
  return JSON.stringify(fond, null, 2).split("\n").map((ligne) => "    " + ligne);
}

// « voir <carte> » : la fiche d'une carte, et ce que le registre en sait.
function voirUneCarte(registre, cartes, id) {
  const carte = cartes.find((c) => c.id === id) ?? null;
  const entree = registre.cartes.find((e) => e.id === id) ?? null;
  if (carte === null && entree === null) throw new Error("Aucune carte ne s'appelle « " + id + " ».");
  const lignes = ["La carte « " + id + " »"];
  if (entree === null) {
    lignes.push(carte.manque === null ? "  Pas encore validée. Elle peut l'être." : "  Pas encore validée. Elle ne peut pas l'être : " + carte.manque + ".");
  } else {
    lignes.push("  Validée le " + entree.validee + ".");
    for (const revision of entree.revisions) lignes.push("  Révisée le " + revision.date + " : " + revision.raison);
    if (entree.retiree !== undefined) lignes.push("  Retirée le " + entree.retiree.date + " : " + entree.retiree.raison);
  }
  if (carte !== null) lignes.push("  Son fond dans le jeu aujourd'hui :", ...montrerLeFond(carte.fond));
  else lignes.push("  Son fond gardé au registre :", ...montrerLeFond(fondEnVigueur(entree).fond));
  return lignes;
}

// « voir » : où on en est.
function voirLeRegistre(registre, cartes) {
  const validees = new Set(registre.cartes.map((entree) => entree.id));
  const lignes = [];
  if (registre.cartes.length === 0) lignes.push("Le registre est vide : aucune carte n'est encore validée.");
  else {
    lignes.push("Les cartes validées (" + registre.cartes.length + ") :");
    for (const entree of registre.cartes) {
      const suite = (entree.revisions.length > 0 ? ", révisée " + entree.revisions.length + " fois" : "") +
        (entree.retiree !== undefined ? ", retirée le " + entree.retiree.date : "");
      lignes.push("  " + entree.id.padEnd(12) + " validée le " + entree.validee + suite);
    }
  }
  const pretes = cartes.filter((carte) => carte.manque === null && !validees.has(carte.id));
  const enAttente = cartes.filter((carte) => carte.manque !== null && !validees.has(carte.id));
  lignes.push("", "Les cartes qui peuvent être validées (" + pretes.length + ") :");
  for (const famille of [...new Set(pretes.map((carte) => carte.famille))]) {
    lignes.push("  " + famille + " : " + pretes.filter((carte) => carte.famille === famille).map((carte) => carte.id).join(", "));
  }
  lignes.push("", "Les cartes qui ne se jouent pas encore, donc pas encore validables : " + enAttente.length + ".");
  return lignes;
}

/**
 * Exécute une commande, sans toucher à aucun fichier.
 * Reçoit : mots     : les mots tapés après « registre » ;
 *          registre : le contenu du registre ;
 *          cartes   : les cartes du jeu et leur fond (fondsDesCartes()) ;
 *          jour     : le jour d'aujourd'hui (le réglage --jour passe avant).
 * Renvoie : { registre, lignes, enOrdre }
 *   registre : le nouveau registre à écrire, ou null s'il n'y a rien à écrire ;
 *   lignes   : ce qu'il faut afficher ;
 *   enOrdre  : faux si le contrôle du registre trouve un problème.
 * Lève une erreur (une phrase claire) si la commande est refusée.
 */
export function executer(mots, registre, cartes, jour) {
  const { commande, cartes: ids, reglages } = lireLaCommande(mots);
  const quand = reglages.jour ?? jour;
  let nouveau = null;
  const lignes = [];

  if (commande === "voir") {
    if (ids.length > 1) throw new Error("« voir » lit une carte à la fois.");
    lignes.push(...(ids.length === 1 ? voirUneCarte(registre, cartes, ids[0]) : voirLeRegistre(registre, cartes)));
  } else if (commande === "valider") {
    if (ids.length === 0) throw new Error("Quelle carte valider ? Par exemple : valider parts1");
    nouveau = registre;
    for (const id of ids) {
      nouveau = validerUneCarte(nouveau, cartes, id, quand);
      lignes.push("Validée le " + quand + " : " + id);
    }
  } else if (commande === "reviser" || commande === "retirer") {
    if (ids.length !== 1) throw new Error("« " + commande + " » traite une carte à la fois, avec sa raison.");
    nouveau = commande === "reviser"
      ? reviserUneCarte(registre, cartes, ids[0], quand, reglages.raison)
      : retirerUneCarte(registre, ids[0], quand, reglages.raison);
    lignes.push((commande === "reviser" ? "Révision tracée le " : "Retrait tracé le ") + quand + " : " + ids[0]);
  } else {
    throw new Error("Commande inconnue : « " + commande + " ».\n" + MODE_D_EMPLOI.join("\n"));
  }

  const problemes = controlerLeRegistre(nouveau ?? registre, cartes);
  if (problemes.length > 0) lignes.push("", "LE REGISTRE N'EST PAS EN ORDRE :", ...problemes);
  else if (commande === "voir" && ids.length === 0) lignes.push("", "Le registre est en ordre.");
  return { registre: nouveau, lignes, enOrdre: problemes.length === 0 };
}

// ---- La partie qui touche aux fichiers ---------------------------------------------------
// Elle ne tourne que si ce fichier est lancé directement, pas quand le test l'importe.

if (process.argv[1] !== undefined && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const mots = process.argv.slice(2);
    const chemin = resolve(lireLaCommande(mots).reglages.registre ?? VRAI_REGISTRE);
    const registre = JSON.parse(readFileSync(chemin, "utf8"));
    const resultat = executer(mots, registre, fondsDesCartes(), jourDAujourdhui());
    if (resultat.registre !== null) {
      writeFileSync(chemin, texteDuRegistre(resultat.registre));
      resultat.lignes.push("", "Écrit dans " + chemin, "Reste à relire le changement (git diff) et à le committer.");
    }
    console.log(resultat.lignes.join("\n"));
    process.exitCode = resultat.enOrdre ? 0 : 1;
  } catch (erreur) {
    console.error("Refusé. " + erreur.message);
    process.exitCode = 1;
  }
}
