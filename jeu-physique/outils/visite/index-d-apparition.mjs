/*
  L'INDEX D'APPARITION
  ====================
  Tranche T5 de la visite guidée (30 décembre 2026). Lancé par « npm run build », il écrit
  dist/index-d-apparition.json : pour chaque clé du jeu, LA VERSION OÙ ELLE EST APPARUE.

  À QUOI IL SERT. La planche de la page du parent dit « depuis ta dernière visite : 2 îles, 14
  notions, 3 cartes, 9 figures ». Pour cela il faut savoir ce qui est né entre deux commits — et
  un sha n'a aucun ordre : rien dans le dépôt ne permet de le déduire après coup. On le calcule
  donc une fois, à l'assemblage, où l'histoire est encore là.

  POURQUOI À L'ASSEMBLAGE, ET PAS DANS LE CONTENEUR. Le conteneur ne reçoit pas .git : il ne
  reçoit que le résultat du build. L'index doit donc être calculé avant, et voyager avec dist.

  IL NE VA PAS DANS LA COPIE HORS LIGNE (src/hors-ligne/liste.js) : seul le serveur le lit, et il
  pèse près de cent kilo-octets. Un enfant n'a pas à le télécharger sur son téléphone.

  CE QU'IL CONTIENT, ET CE QU'IL NE CONTIENT PAS. Des clés publiques du jeu (« parts », « eau »,
  « entiers ») et des commits courts. AUCUNE DONNÉE D'ENFANT, aucun nom, aucun chemin du dépôt.

  LE REPLI, ÉCRIT D'AVANCE PAR LA CONCEPTION. Sans dépôt git — un dossier exporté, une
  reconstruction depuis une archive — le script n'échoue pas : il écrit un index VIDE, et la
  planche se rabat alors sur « depuis la version précédente ». Un build ne doit jamais s'arrêter
  pour une planche.
*/

import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { clesDUneRevision, porteursDesCles, SORTES_DE_CLE } from "../../src/visite/apparitions.js";

/* Les quatre sources, et la sorte de clé que chacune apporte. Chemins depuis la racine du dépôt. */
const SOURCES = [
  { source: "catalogue", fichier: "jeu-physique/src/ocean/catalogue.js" },
  { source: "cartes", fichier: "jeu-physique/src/ocean/cartes-de-notion.js" },
  { source: "figures", fichier: "jeu-physique/src/ocean/figures.js" },
  { source: "notions", fichier: "jeu-physique/src/notions/maths.js" },
  { source: "notions", fichier: "jeu-physique/src/notions/physique.js" },
  { source: "notions", fichier: "jeu-physique/src/notions/chimie.js" },
  { source: "notions", fichier: "jeu-physique/src/notions/informatique.js" },
];

/** Lance git et rend sa sortie, ou null s'il n'y a pas de dépôt (le repli). */
function git(racine, args) {
  try {
    // stderr est AVALÉ : « git show <version>:<fichier> » échoue, et c'est NORMAL, chaque fois
    // qu'un fichier n'existait pas encore à cette version — le cas le plus fréquent au début de
    // l'histoire. Sans cela, l'assemblage cracherait soixante lignes « fatal: … » parfaitement
    // attendues, et la vraie erreur du jour s'y perdrait.
    return execFileSync("git", args, { cwd: racine, encoding: "utf8", maxBuffer: 64 * 1024 * 1024, stdio: ["ignore", "pipe", "ignore"] });
  } catch {
    return null;
  }
}

/**
 * Construit l'index.
 * Reçoit : la racine du dépôt.
 * Renvoie : { versions, apparitions } — versions : la suite ordonnée des commits qui ont touché
 *           une source, du plus ancien au plus récent, chacun { commit, instant } ; apparitions :
 *           par clé préfixée de sa sorte (« ile:parts »), le commit où elle est apparue.
 *           Un index VIDE si git ne répond pas : c'est le repli.
 */
export function construireLIndex(racine) {
  /*
    LA SUITE ORDONNÉE DES VERSIONS, C'EST TOUTE L'HISTOIRE, et non les seuls commits qui ont
    touché une source. La raison est précise : le repère de Jérôme garde le commit du jeu SERVI,
    et une mise en ligne se fait souvent sur un commit qui n'a changé aucune de ces quatre
    sources. Avec une liste réduite, ce commit-là n'aurait pas de place dans l'ordre, et l'on ne
    saurait rien compter. 922 commits à ce jour, huit octets chacun : le prix est négligeable.
  */
  const toute = git(racine, ["log", "--reverse", "--format=%h%x09%cI"]);
  if (toute === null) return { versions: [], apparitions: {}, porteurs: {}, nomsDesIles: {} };
  const versions = toute.trim().split("\n").filter((ligne) => ligne !== "").map((ligne) => {
    const [commit, instant] = ligne.split("\t");
    return { commit, instant };
  });

  // Les commits qui ont touché une source : les seuls qu'il vaille la peine de relire.
  const fichiers = SOURCES.map((s) => s.fichier);
  const journal = git(racine, ["log", "--reverse", "--format=%h", "--", ...fichiers]);
  if (journal === null) return { versions, apparitions: {}, porteurs: {}, nomsDesIles: {} };
  const aRelire = journal.trim().split("\n").filter((ligne) => ligne !== "");

  const apparitions = {};
  // Les clés DÉJÀ VUES, par sorte : une clé n'apparaît qu'une fois, à sa première venue. Une clé
  // retirée puis remise garde sa première date — c'est voulu : elle n'est pas une nouveauté.
  const dejaVues = new Set();
  for (const commit of aRelire) {
    for (const { source, fichier } of SOURCES) {
      // « git show » échoue si le fichier n'existait pas encore à cette version : c'est normal,
      // et c'est même le cas le plus fréquent au début de l'histoire.
      const texte = git(racine, ["show", `${commit}:${fichier}`]);
      if (texte === null) continue;
      const releve = clesDUneRevision(source, texte);
      for (const sorte of SORTES_DE_CLE) {
        for (const cle of releve[sorte]) {
          const nom = `${sorte}:${cle}`;
          if (dejaVues.has(nom)) continue;
          dejaVues.add(nom);
          apparitions[nom] = commit;
        }
      }
    }
  }
  /*
    ET L'ÎLE QUI PORTE CHAQUE CLÉ, relevée sur la RÉVISION COURANTE seulement : l'histoire ne
    sert qu'aux dates. La planche s'en sert pour lier chaque nom à l'île qui le porte, jamais à
    la chose elle-même — une figure et une notion n'ont pas d'écran à elles, une île si.
    On lit les fichiers sur le disque, et non par git : c'est la version que l'on assemble.
  */
  const surLeDisque = (fichier) => {
    try { return fs.readFileSync(path.join(racine, fichier), "utf8"); } catch { return ""; }
  };
  const { porteurs, nomsDesIles } = porteursDesCles({
    catalogue: surLeDisque("jeu-physique/src/ocean/catalogue.js"),
    cartes: surLeDisque("jeu-physique/src/ocean/cartes-de-notion.js"),
    figures: surLeDisque("jeu-physique/src/ocean/figures.js"),
  });
  return { versions, apparitions, porteurs, nomsDesIles };
}

/** Lancé par le build : écrit l'index dans le dossier donné (dist). */
export function ecrireLIndex(racine, dossier) {
  const index = construireLIndex(racine);
  fs.mkdirSync(dossier, { recursive: true });
  fs.writeFileSync(path.join(dossier, "index-d-apparition.json"), JSON.stringify(index));
  return index;
}

// Lancé à la main : « node outils/visite/index-d-apparition.mjs », depuis jeu-physique/.
if (process.argv[1] && import.meta.url.endsWith(path.basename(process.argv[1]))) {
  const racine = path.resolve(process.cwd(), "..");
  const index = ecrireLIndex(racine, path.resolve(process.cwd(), "dist"));
  const parSorte = {};
  for (const nom of Object.keys(index.apparitions)) {
    const sorte = nom.slice(0, nom.indexOf(":"));
    parSorte[sorte] = (parSorte[sorte] ?? 0) + 1;
  }
  console.log(`index d'apparition : ${index.versions.length} versions, ${Object.keys(index.apparitions).length} clés`);
  console.log("  " + SORTES_DE_CLE.map((s) => `${s} ${parSorte[s] ?? 0}`).join(" · "));
}
