/*
  PRÉPARER LE DOSSIER DU TESTEUR
  ==============================
  Le testeur travaille dans un dossier à lui, HORS du dépôt (TESTEUR-ELEVE.md § 2). Cet outil
  y dépose, d'un seul geste, tout ce dont il a besoin :

    - son sac, sac-<profil>.json, fabriqué à partir de la carte des notions (src/testeur/sac.js) ;
    - le banc (banc.py), son mode d'emploi (MODE-D-EMPLOI-DU-TESTEUR.md) et le modèle du
      rapport qu'il rend (MODELE-DE-RAPPORT.md), copiés depuis essais/testeur/ ;
    - trois dossiers vides s'ils n'existent pas : captures/, carnets/, rapports/.

  POUR LE LANCER, depuis le dossier jeu-physique, sous l'utilisateur qui lancera Chrome (molina) :

      npm run testeur -- fin-de-3e /home/molina/testeur-eleve

  On peut le relancer quand on veut (la carte a changé, le banc a changé) : il remplace le sac,
  le banc et le mode d'emploi, et ne touche jamais à ce que le testeur a écrit (carnets,
  rapports, photos), ni à ce que le banc garde pour lui (.banc/).

  Il refuse un dossier qui serait DANS le dépôt : le testeur n'ouvre jamais le dépôt.

  Toute la préparation est dans « preparer », qui ne touche à aucun fichier : c'est elle que le
  test essaie. La partie qui écrit est en bas, et ne tourne que si ce fichier est lancé.
*/
import { copyFileSync, mkdirSync, readFileSync, writeFileSync, chmodSync } from "node:fs";
import { dirname, join, relative, resolve, isAbsolute } from "node:path";
import { fileURLToPath } from "node:url";
import { PROFILS, fabriquerSac, texteDuSac } from "../../src/testeur/sac.js";

const ICI = dirname(fileURLToPath(import.meta.url));
/** La racine du dépôt archipel-science (jeu-physique/outils/testeur → trois dossiers plus haut). */
export const DEPOT = resolve(ICI, "../../..");
/** Là où sont rangés, dans le dépôt, les fichiers à copier chez le testeur. */
export const SOURCES = resolve(ICI, "../../essais/testeur");
/** Les fichiers copiés tels quels chez le testeur. */
export const FICHIERS_COPIES = ["banc.py", "MODE-D-EMPLOI-DU-TESTEUR.md", "MODELE-DE-RAPPORT.md"];
/** Les dossiers où le testeur écrit (le banc écrit dans captures/). */
export const DOSSIERS = ["captures", "carnets", "rapports"];

const MODE_D_EMPLOI = [
  "Préparer le dossier du testeur. Depuis jeu-physique :",
  "  npm run testeur -- <profil> <dossier>",
  `Profils : ${Object.keys(PROFILS).join(", ")}. Le dossier doit être hors du dépôt.`,
];

/** Vrai si « chemin » est le dépôt lui-même ou un dossier à l'intérieur. */
export function dansLeDepot(chemin, depot = DEPOT) {
  const ecart = relative(depot, resolve(chemin));
  return ecart === "" || (!ecart.startsWith("..") && !isAbsolute(ecart));
}

/*
  Prépare le dépôt chez le testeur, sans rien toucher.
  Reçoit : les mots de la commande, après « npm run testeur -- » ([profil, dossier]).
  Renvoie : { lignes, dossiers, ecrire, copier } : les lignes à afficher ; les dossiers à créer ;
            les fichiers à écrire ({ chemin, contenu }) ; les fichiers à copier ({ depuis, vers }).
            Sans profil ni dossier : le mode d'emploi, et rien à faire.
  Lance une erreur si le profil n'existe pas, ou si le dossier est dans le dépôt.
*/
export function preparer([profil, dossier] = []) {
  if (profil === undefined || dossier === undefined) {
    return { lignes: MODE_D_EMPLOI, dossiers: [], ecrire: [], copier: [] };
  }
  const sac = fabriquerSac(profil);
  const racine = resolve(dossier);
  if (dansLeDepot(racine)) {
    throw new Error(`Le dossier du testeur doit être HORS du dépôt (${DEPOT}) : le testeur n'ouvre jamais le dépôt.`);
  }
  return {
    lignes: [
      `Le dossier du testeur : ${racine}`,
      `  sac-${sac.profil}.json : ${sac.nombre} notions (${sac.eleve})`,
      ...FICHIERS_COPIES.map((nom) => `  ${nom} : copié depuis essais/testeur/`),
      `  ${DOSSIERS.map((d) => d + "/").join(", ")} : créés s'ils manquaient ; leur contenu n'est pas touché`,
    ],
    dossiers: [racine, ...DOSSIERS.map((d) => join(racine, d))],
    ecrire: [{ chemin: join(racine, `sac-${sac.profil}.json`), contenu: texteDuSac(sac) }],
    copier: FICHIERS_COPIES.map((nom) => ({ depuis: join(SOURCES, nom), vers: join(racine, nom) })),
  };
}

/**
 * Le mode d'emploi, tel qu'il est déposé là où Python ne s'appelle pas « python3 » (tranche U4,
 * 16/12/2026 : sous Windows, « py -3.12 »). Seul le nom de la commande change.
 * Reçoit : le texte du mode d'emploi ; le nom de Python (la variable TESTEUR_PYTHON), ou rien.
 */
export function modeDEmploiPour(texte, python) {
  return python ? texte.replaceAll("python3 banc.py", `${python} banc.py`) : texte;
}

/** Fait ce que « preparer » a prévu. (Le banc est rendu exécutable : « ./banc.py lire » marche aussi.) */
export function appliquer({ dossiers, ecrire, copier }, python = process.env.TESTEUR_PYTHON) {
  for (const d of dossiers) mkdirSync(d, { recursive: true });
  for (const { chemin, contenu } of ecrire) writeFileSync(chemin, contenu);
  for (const { depuis, vers } of copier) {
    if (python && vers.endsWith("MODE-D-EMPLOI-DU-TESTEUR.md")) writeFileSync(vers, modeDEmploiPour(readFileSync(depuis, "utf8"), python));
    else copyFileSync(depuis, vers);
    if (vers.endsWith(".py")) chmodSync(vers, 0o755);
  }
}

// ---- La partie qui touche aux fichiers ---------------------------------------------------

if (process.argv[1] !== undefined && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const plan = preparer(process.argv.slice(2));
    appliquer(plan);
    console.log(plan.lignes.join("\n"));
  } catch (erreur) {
    console.error("Refusé. " + erreur.message);
    process.exitCode = 1;
  }
}
