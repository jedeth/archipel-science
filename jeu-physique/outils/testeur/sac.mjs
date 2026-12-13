/*
  L'OUTIL DU SAC DU TESTEUR
  =========================
  Fabrique le sac de connaissances du testeur (TESTEUR-ELEVE.md § 3) à partir de la carte des
  notions, et l'écrit dans le dossier du testeur.

  POUR LE LANCER, depuis le dossier jeu-physique :

      npm run sac -- fin-de-3e                               le bilan, sans rien écrire
      npm run sac -- fin-de-3e /home/molina/testeur-eleve    écrit sac-fin-de-3e.json là-bas

  (Les deux tirets seuls, après « sac », disent à npm : la suite est pour l'outil.)

  Le sac s'écrit dans le dossier du testeur, HORS du dépôt : le testeur n'ouvre jamais le dépôt.
  Il se refait à chaque changement de la carte des notions ; deux sacs fabriqués à partir de la
  même carte sont identiques (même ordre, aucune date dedans).

  Toute la logique est dans src/testeur/sac.js. La fonction « executer » ne touche à aucun
  fichier : c'est elle que le test essaie.
*/
import { writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { PROFILS, fabriquerSac, texteDuSac } from "../../src/testeur/sac.js";

const MODE_D_EMPLOI = [
  "Le sac du testeur. Depuis jeu-physique :",
  "  npm run sac -- <profil>              le bilan, sans rien écrire",
  "  npm run sac -- <profil> <dossier>    écrit sac-<profil>.json dans le dossier",
  `Profils : ${Object.keys(PROFILS).join(", ")}.`,
];

/*
  Lit la commande et prépare ce qu'il faut afficher et écrire, sans rien toucher.
  Reçoit : les mots de la commande, après « npm run sac -- » ([profil, dossier]).
  Renvoie : { lignes, fichier, contenu } : les lignes à afficher, et, si un dossier est donné,
            le chemin du fichier à écrire et son contenu (sinon fichier et contenu sont null).
  Lance une erreur si le profil n'existe pas.
*/
export function executer([profil, dossier] = []) {
  if (profil === undefined) return { lignes: MODE_D_EMPLOI, fichier: null, contenu: null };
  const sac = fabriquerSac(profil);
  // Le bilan : combien de notions, par cycle (dans l'ordre de l'école), puis par discipline
  // (dans l'ordre du sac, qui suit celui de la carte).
  const combien = (cle, quoi) => sac.notions.filter((n) => n[cle] === quoi).length;
  const disciplines = [...new Set(sac.notions.map((n) => n.discipline))];
  const lignes = [
    `Le sac « ${sac.profil} » (${sac.eleve}) : ${sac.nombre} notions.`,
    `  par cycle : ${sac.cycles.map((c) => `${c} ${combien("cycle", c)}`).join(", ")}`,
    `  par discipline : ${disciplines.map((d) => `${d} ${combien("discipline", d)}`).join(", ")}`,
  ];
  if (dossier === undefined) {
    lignes.push("", "Rien n'est écrit : ajouter le dossier du testeur à la commande pour écrire le sac.");
    return { lignes, fichier: null, contenu: null };
  }
  return { lignes, fichier: join(resolve(dossier), `sac-${sac.profil}.json`), contenu: texteDuSac(sac) };
}

// ---- La partie qui touche aux fichiers ---------------------------------------------------
// Elle ne tourne que si ce fichier est lancé directement, pas quand le test l'importe.

if (process.argv[1] !== undefined && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const resultat = executer(process.argv.slice(2));
    if (resultat.fichier !== null) {
      writeFileSync(resultat.fichier, resultat.contenu);
      resultat.lignes.push("", "Écrit dans " + resultat.fichier);
    }
    console.log(resultat.lignes.join("\n"));
  } catch (erreur) {
    console.error("Refusé. " + erreur.message);
    process.exitCode = 1;
  }
}
