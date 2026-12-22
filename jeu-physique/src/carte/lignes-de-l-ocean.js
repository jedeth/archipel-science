/*
  LES LIGNES ET LES PICTOGRAMMES DES ÎLES POSÉES SUR LA CARTE LE 4 DÉCEMBRE 2026
  ==============================================================================
  Vingt-deux îles de l'océan (src/ocean), 229 étapes, puis treize îles de plus le 6 décembre 2026
  (sans étape du primaire : une île peut s'ouvrir au collège, décision de Jérôme). Leur dessin
  est dans iles-de-l-ocean.js ; ici, on rassemble ce que la carte écrit et montre de chaque étape.

  UN DOSSIER, DEUX FICHIERS PAR ÎLE (src/carte/iles/)
    <île>.js        : RESUMES et PICTOS des étapes qui se jouent : celles « dès le primaire »
                      et, depuis le 6 décembre 2026, celles du collège qui ont leur fiche
                      (voir src/episodes/moule) ;
    <île>.suite.js  : RESUMES des autres étapes, encore en construction.
  Le titre d'une étape n'est écrit qu'à un endroit, dans l'océan (src/ocean/catalogue.js) :
  on le lit là-bas. Le nom d'une étape est la clé de son île suivie de son rang : « des3 ».

  Une étape en construction n'a pas encore de dessin à elle : elle porte le pictogramme
  « à venir », une barrière de chantier. La carte la montre en gris, et sa fiche le dit
  (voir chantiers.js).

  Les fichiers sont importés un par un, sans raccourci : ainsi ce fichier se lit aussi bien
  dans le jeu que dans les outils lancés par Node (outils/), qui ne connaissent pas les
  raccourcis de Vite.

  Ce fichier est lu par episodes.js (les lignes) et par pictos.js (les dessins).
*/
import { ILES as ILES_DU_CATALOGUE } from "../ocean/catalogue.js";
import * as balance from "./iles/balance.js";
import * as balanceSuite from "./iles/balance.suite.js";
import * as robot from "./iles/robot.js";
import * as robotSuite from "./iles/robot.suite.js";
import * as des from "./iles/des.js";
import * as desSuite from "./iles/des.suite.js";
import * as sondage from "./iles/sondage.js";
import * as sondageSuite from "./iles/sondage.suite.js";
import * as escaliers from "./iles/escaliers.js";
import * as escaliersSuite from "./iles/escaliers.suite.js";
import * as pente from "./iles/pente.js";
import * as penteSuite from "./iles/pente.suite.js";
import * as boule from "./iles/boule.js";
import * as bouleSuite from "./iles/boule.suite.js";
import * as roue from "./iles/roue.js";
import * as roueSuite from "./iles/roue.suite.js";
import * as boite from "./iles/boite.js";
import * as boiteSuite from "./iles/boite.suite.js";
import * as chute from "./iles/chute.js";
import * as chuteSuite from "./iles/chute.suite.js";
import * as pousser from "./iles/pousser.js";
import * as pousserSuite from "./iles/pousser.suite.js";
import * as ciel from "./iles/ciel.js";
import * as cielSuite from "./iles/ciel.suite.js";
import * as chaud from "./iles/chaud.js";
import * as chaudSuite from "./iles/chaud.suite.js";
import * as circuit from "./iles/circuit.js";
import * as circuitSuite from "./iles/circuit.suite.js";
import * as aimant from "./iles/aimant.js";
import * as aimantSuite from "./iles/aimant.suite.js";
// L'île des charges (19 décembre 2026), la troisième de L'Étincelle.
import * as charges from "./iles/charges.js";
import * as chargesSuite from "./iles/charges.suite.js";
// L'île « Le courant qui tourne » (22 décembre 2026), la première de l'océan des notions appliquées.
import * as alternatif from "./iles/alternatif.js";
import * as alternatifSuite from "./iles/alternatif.suite.js";
import * as rayon from "./iles/rayon.js";
import * as rayonSuite from "./iles/rayon.suite.js";
import * as tambour from "./iles/tambour.js";
import * as tambourSuite from "./iles/tambour.suite.js";
import * as tri from "./iles/tri.js";
import * as triSuite from "./iles/tri.suite.js";
import * as tableau from "./iles/tableau.js";
import * as tableauSuite from "./iles/tableau.suite.js";
import * as coeur from "./iles/coeur.js";
import * as coeurSuite from "./iles/coeur.suite.js";
import * as douzaine from "./iles/douzaine.js";
import * as douzaineSuite from "./iles/douzaine.suite.js";
import * as chou from "./iles/chou.js";
import * as chouSuite from "./iles/chou.suite.js";
import * as rouille from "./iles/rouille.js";
import * as rouilleSuite from "./iles/rouille.suite.js";
import * as carbone from "./iles/carbone.js";
import * as carboneSuite from "./iles/carbone.suite.js";
import * as vite from "./iles/vite.js";
import * as viteSuite from "./iles/vite.suite.js";
import * as paquet from "./iles/paquet.js";
import * as paquetSuite from "./iles/paquet.suite.js";
import * as cadenas from "./iles/cadenas.js";
import * as cadenasSuite from "./iles/cadenas.suite.js";
import * as machine from "./iles/machine.js";
import * as machineSuite from "./iles/machine.suite.js";
import * as serveur from "./iles/serveur.js";
import * as serveurSuite from "./iles/serveur.suite.js";
import * as site from "./iles/site.js";
import * as siteSuite from "./iles/site.suite.js";
import * as donnees from "./iles/donnees.js";
import * as donneesSuite from "./iles/donnees.suite.js";
import * as crm from "./iles/crm.js";
import * as crmSuite from "./iles/crm.suite.js";
import * as erp from "./iles/erp.js";
import * as erpSuite from "./iles/erp.suite.js";
import * as python from "./iles/python.js";
import * as pythonSuite from "./iles/python.suite.js";
import * as chemin from "./iles/chemin.js";
import * as cheminSuite from "./iles/chemin.suite.js";
import * as mbot from "./iles/mbot.js";
import * as mbotSuite from "./iles/mbot.suite.js";
import * as ia from "./iles/ia.js";
import * as iaSuite from "./iles/ia.suite.js";

// Pour chaque île, dans l'ordre de la carte : ses deux fichiers.
const FICHIERS = {
  balance: [balance, balanceSuite],
  robot: [robot, robotSuite],
  des: [des, desSuite],
  sondage: [sondage, sondageSuite],
  escaliers: [escaliers, escaliersSuite],
  pente: [pente, penteSuite],
  boule: [boule, bouleSuite],
  roue: [roue, roueSuite],
  boite: [boite, boiteSuite],
  chute: [chute, chuteSuite],
  pousser: [pousser, pousserSuite],
  ciel: [ciel, cielSuite],
  chaud: [chaud, chaudSuite],
  circuit: [circuit, circuitSuite],
  aimant: [aimant, aimantSuite],
  charges: [charges, chargesSuite],
  rayon: [rayon, rayonSuite],
  tambour: [tambour, tambourSuite],
  tri: [tri, triSuite],
  tableau: [tableau, tableauSuite],
  coeur: [coeur, coeurSuite],
  douzaine: [douzaine, douzaineSuite],
  chou: [chou, chouSuite],
  rouille: [rouille, rouilleSuite],
  carbone: [carbone, carboneSuite],
  vite: [vite, viteSuite],
  paquet: [paquet, paquetSuite],
  cadenas: [cadenas, cadenasSuite],
  machine: [machine, machineSuite],
  serveur: [serveur, serveurSuite],
  site: [site, siteSuite],
  donnees: [donnees, donneesSuite],
  crm: [crm, crmSuite],
  erp: [erp, erpSuite],
  python: [python, pythonSuite],
  chemin: [chemin, cheminSuite],
  mbot: [mbot, mbotSuite],
  ia: [ia, iaSuite],
  alternatif: [alternatif, alternatifSuite],
};

// Le pictogramme des étapes en construction : une barrière de chantier.
export const PICTO_A_VENIR = '<path class="t" d="M6.5 12v9.5M17.5 12v9.5"/><rect class="p" x="2.5" y="6" width="19" height="6" rx="1"/><path class="t" d="M8 6 5.5 12M13.2 6l-2.5 6M18.4 6l-2.5 6"/>';

/*
  Les lignes : une par île, au format d'episodes.js.
    cle      : la clé de l'île ;
    nom      : son nom, celui de l'océan ;
    episodes : ses étapes, { id, numero, titre, resume }.
*/
export const LIGNES_DE_L_OCEAN = Object.entries(FICHIERS).map(([cle, [primaire, suite]]) => {
  const ile = ILES_DU_CATALOGUE.find((uneIle) => uneIle.cle === cle);
  const resumes = { ...suite.RESUMES, ...primaire.RESUMES };
  return {
    cle,
    nom: ile.nom,
    episodes: ile.etapes.map((etape, rang) => {
      const id = `${cle}${rang + 1}`;
      return { id, numero: `Étape ${rang + 1}`, titre: etape.titre, resume: resumes[id] };
    }),
  };
});

// Les pictogrammes : celui du fichier de l'île quand l'étape en a un, sinon « à venir ».
export const PICTOS_DE_L_OCEAN = {};
for (const ligne of LIGNES_DE_L_OCEAN) {
  const dessins = FICHIERS[ligne.cle][0].PICTOS;
  for (const etape of ligne.episodes) {
    PICTOS_DE_L_OCEAN[etape.id] = dessins[etape.id] ?? PICTO_A_VENIR;
  }
}
