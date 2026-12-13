/*
  LE SAC DU TESTEUR
  =================
  Le testeur (TESTEUR-ELEVE.md, à la racine du dépôt) est un agent qui joue les îles en ligne
  comme un élève, avant Côme, et écrit un rapport de pré-validation. Il ne voit que ce qu'un
  élève voit. Ce qu'il a le droit de savoir en arrivant tient dans son SAC : la liste des
  notions qu'un élève a apprises à l'école, jusqu'à un certain niveau (le PROFIL).

  Le sac est FABRIQUÉ à partir de la carte des notions (src/notions/notions.js), jamais écrit à
  la main : quand la carte change, on refait le sac. Pour chaque notion, il ne garde que ce
  qu'un élève pourrait en dire :
    - son nom ;
    - sa discipline et son domaine, en toutes lettres (« Mathématiques », « Les fonctions et
      leurs courbes ») ;
    - son cycle (« C3 » : l'école la place au cycle 3).
  Il ne garde JAMAIS la clé de la notion, ses liens (ses « avant »), sa sorte de brique, ni les
  étapes du jeu qui la touchent : ce serait donner au testeur le plan des îles qu'il doit
  découvrir.

  Les TALONS (des notions des programmes qui n'ont pas encore d'étape dans le jeu) entrent dans
  le sac comme les autres : un élève les a apprises en classe, que le jeu en parle ou non.

  Logique pure : rien ici ne touche au disque. L'outil outils/testeur/sac.mjs écrit le fichier ;
  les essais sont dans sac.test.js. Décidé par Jérôme le 12/12/2026, tranche T1 (13/12/2026).
*/
import { LISTE } from "../notions/notions.js";
import { DISCIPLINES, DOMAINES, CYCLES } from "../notions/vocabulaire.js";

/*
  Les profils : un niveau d'élève, et les cycles qu'il a faits.
  - « fin-de-3e » : un élève qui entre en seconde ; c'est lui qui teste les îles de seconde,
    dont « La boîte noire ».
  - « fin-de-2de » : un élève qui entre en première ; pour les îles de première, plus tard.
  Le profil « fin-de-4e » (pour les îles de Saul) n'existe pas encore : la carte range toutes
  les notions du collège dans le seul cycle 4, sans dire lesquelles sont de 5e, de 4e ou de 3e.
  Il viendra quand la carte saura le dire (TESTEUR-ELEVE.md § 3).
*/
export const PROFILS = {
  "fin-de-3e": {
    nom: "un élève qui a fini la 3e et entre en seconde",
    cycles: ["C2", "C3", "C4"],
  },
  "fin-de-2de": {
    nom: "un élève qui a fini la seconde et entre en première",
    cycles: ["C2", "C3", "C4", "2de"],
  },
};

// Ce que le testeur lit en ouvrant son sac. Le « carnet » est l'autre fichier du testeur : ce que
// les pages du jeu lui apprennent pendant la partie.
const CONSIGNE =
  "Ce sac dit ce que tu as appris à l'école. Tu ne sais rien d'autre, sauf ce que les pages du jeu " +
  "t'apprennent pendant la partie : note-le dans ton carnet. À chaque étape, demande-toi : puis-je " +
  "la faire avec seulement mon sac, mon carnet et ce que la page me montre ?";

// Les rangs, pour ranger le sac toujours dans le même ordre : discipline, domaine (dans l'ordre
// du vocabulaire), cycle, puis nom.
const RANG_DISCIPLINE = Object.fromEntries(Object.keys(DISCIPLINES).map((d, i) => [d, i]));
const RANG_CYCLE = Object.fromEntries(CYCLES.map((c, i) => [c.cle, i]));
const rangDomaine = (n) => Object.keys(DOMAINES[n.discipline]).indexOf(n.domaine);

/*
  Fabrique le sac d'un profil.
  Reçoit : la clé du profil (« fin-de-3e »), et, pour les essais seulement, une autre liste de
           notions que celle de la carte.
  Renvoie : { profil, eleve, cycles, consigne, nombre, notions }, où chaque notion est
            { nom, discipline, domaine, cycle }. Toujours dans le même ordre : deux sacs
            fabriqués à partir de la même carte sont identiques.
  Lance une erreur si le profil n'existe pas, avec la liste de ceux qui existent.
*/
export function fabriquerSac(profil, liste = LISTE) {
  if (!Object.hasOwn(PROFILS, profil)) {
    const raison = profil === "fin-de-4e"
      ? " (pas encore : la carte ne distingue pas la 5e, la 4e et la 3e dans le cycle 4)"
      : "";
    throw new Error(`Profil inconnu : « ${profil} »${raison}. Profils possibles : ${Object.keys(PROFILS).join(", ")}.`);
  }
  const { nom, cycles } = PROFILS[profil];
  const notions = liste
    .filter((n) => cycles.includes(n.cycle))
    .sort((a, b) =>
      RANG_DISCIPLINE[a.discipline] - RANG_DISCIPLINE[b.discipline] ||
      rangDomaine(a) - rangDomaine(b) ||
      RANG_CYCLE[a.cycle] - RANG_CYCLE[b.cycle] ||
      a.nom.localeCompare(b.nom, "fr"))
    .map((n) => ({
      nom: n.nom,
      discipline: DISCIPLINES[n.discipline],
      domaine: DOMAINES[n.discipline][n.domaine],
      cycle: n.cycle,
    }));
  return { profil, eleve: nom, cycles, consigne: CONSIGNE, nombre: notions.length, notions };
}

// Le sac en texte, tel qu'on l'écrit dans sac-<profil>.json : deux espaces d'indentation, une
// fin de ligne à la fin.
export const texteDuSac = (sac) => JSON.stringify(sac, null, 2) + "\n";
