/*
  SEMER DES CARTES DANS LE COMPTE D'ESSAI
  =======================================
  (REVISION.md, tranche A4, 16 décembre 2026.) Pour que le testeur joue une séance de
  révision, il lui faut des cartes à revoir. Or une carte n'est due que le lendemain du jour
  où elle a été gagnée, et le testeur ne sait pas avancer l'horloge. Le bâtisseur sème donc,
  AVANT la partie, des cartes gagnées HIER dans le journal du compte « test » d'un serveur
  LOCAL : quand le testeur dira « Oui, c'est le mien », le jeu recevra ces faits, et la porte
  « Réviser » lui proposera ses cartes du jour.

  POUR LE LANCER, depuis jeu-physique/essais/testeur, après la remise à neuf du compte :

      node semer_des_cartes.mjs <dossier de données du serveur local> tri1 boite8

  ATTENTION, LA REMISE À NEUF. « compte.js remettre-a-neuf test » écrit dans le journal un fait
  « parcours effacé », daté de maintenant : des cartes semées HIER seraient d'avant, donc
  effacées. On sème dans un compte qui n'a jamais été remis à neuf : un dossier de données
  neuf (c'est ce que fait « lancer.py reviser », qui refuse un journal déjà effacé).

  Chaque nom est celui d'une étape qui a une carte de l'océan (« tri1 » : « Solide, liquide,
  gaz »). L'outil refuse un nom que le jeu ne connaît pas.

  CE QU'IL TOUCHE : un seul fichier, <données>/journal/test.jsonl, auquel il ajoute une ligne
  par carte. Le compte est « test », écrit en dur : jamais un compte d'enfant. Il ne parle à
  aucun serveur et ne sert que sur des données locales : sur le site, on ne sème rien.
  Les faits passent par la fonction du serveur (deposer, olympiade/outils/journal-du-jeu.js) :
  ils ont donc la forme exacte de ceux que le jeu dépose.
*/
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ICI = path.dirname(fileURLToPath(import.meta.url));
const RACINE = path.resolve(ICI, "../../..");
const COMPTE = "test";                      // jamais un autre
const UN_JOUR = 24 * 3600 * 1000;

// pathToFileURL : sous Windows, « import » veut une adresse « file:///C:/… », pas « C:\… ».
const importer = (...morceaux) => import(pathToFileURL(path.join(RACINE, ...morceaux)).href);

/**
 * Les faits à semer : une étape traversée par carte, hier à 17 h (à l'heure de la machine),
 * à une minute d'écart pour que leur ordre soit celui de la commande.
 * Reçoit : les noms des étapes ; l'instant présent (une Date).
 */
export function faitsASemer(etapes, maintenant) {
  const hier = new Date(maintenant.getTime() - UN_JOUR);
  const jour = hier.toISOString().slice(0, 10);
  return etapes.map((etape, rang) => ({
    id: `seme-${etape}-${jour}`,
    quand: new Date(hier.getFullYear(), hier.getMonth(), hier.getDate(), 17, rang).toISOString(),
    qui: COMPTE,
    appareil: "batisseur",
    fait: "etape-traversee",
    sur: etape,
  }));
}

if (process.argv[1] !== undefined && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [donnees, ...etapes] = process.argv.slice(2);
  if (!donnees || etapes.length === 0) {
    console.error("Usage : node semer_des_cartes.mjs <dossier de données du serveur local> <étape> [<étape>…]");
    process.exit(1);
  }
  if (!fs.existsSync(path.join(donnees, "comptes.json"))) {
    console.error(`Refusé : ${donnees} n'est pas le dossier de données d'un serveur (pas de comptes.json).`);
    process.exit(1);
  }
  const { TITRES_DU_JEU } = await importer("commun", "titres-du-jeu.js");
  const inconnues = etapes.filter((etape) => !TITRES_DU_JEU.revisables.includes(etape));
  if (inconnues.length > 0) {
    console.error(`Refusé : pas de carte de l'océan pour ${inconnues.join(", ")}.`);
    process.exit(1);
  }
  const { deposer } = await importer("olympiade", "outils", "journal-du-jeu.js");
  const dossier = path.join(donnees, "journal");
  const fichier = path.join(dossier, `${COMPTE}.jsonl`);
  fs.mkdirSync(dossier, { recursive: true });
  const texte = fs.existsSync(fichier) ? fs.readFileSync(fichier, "utf8") : "";
  const depot = deposer(texte, faitsASemer(etapes, new Date()), COMPTE, new Date().toISOString());
  if (depot.ajout) fs.appendFileSync(fichier, depot.ajout);
  for (const etape of etapes) console.log(`  ${etape} : « ${TITRES_DU_JEU.etapes[etape]} », gagnée hier`);
  console.log(`${depot.recus} carte(s) semée(s) dans ${fichier} (${depot.connus} déjà là, ${depot.refuses} refusée(s)).`);
}
