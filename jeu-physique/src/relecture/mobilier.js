/*
  LE MOBILIER DE RELECTURE : CE QU'IL MONTRE
  ===========================================
  Les décisions de la poignée, de la pastille et du bandeau, à part du dessin : qui existe, qui
  porte une pastille, ce que le bandeau écrit, et quels boutons il offre. Pur : les essais n'ont
  ni page ni serveur à monter. Les composants (Poignee.svelte, Bandeau.svelte) se contentent de
  dessiner ce qu'on lit ici, et se vérifient à l'œil, au banc (essais/relecture.py).

  DEUX RÈGLES QUI VIENNENT DE LA CONCEPTION :

  · NOMMER N'EST PAS NAVIGUER (§ 5.2). Une poignée MARQUE un item, elle n'y emmène pas. Jérôme
    relit en jouant : un mobilier qui déplacerait le jeu lui ferait perdre l'écran qu'il
    commentait, et l'enfant retrouverait un jeu déplacé.

  · LA PASTILLE NE DIT QU'UNE CHOSE : « celui-ci attend un geste de TOI ». Un fil ouvert attend
    Claude Code, un fil lu est pris en charge, un fil réglé est fini. Une pastille qui
    paraîtrait sur les quatre états ne dirait plus rien.
*/
import { TITRES_DU_JEU } from "../../../commun/titres-du-jeu.js";
import { libelleDeLItem } from "../../../commun/items.js";

/** Le plafond du texte d'un commentaire, le même que celui du serveur (SIGNES_DU_TEXTE). */
export const LE_PLAFOND = 400;

/** L'état d'un fil qui attend un geste de Jérôme, et lui seul. */
const ATTEND_JEROME = "attend-jerome";

/**
  La poignée existe-t-elle sur cet écran ?
  Reçoit : l'état de la relecture ({ droit, montre }).
  Renvoie : vrai seulement si le compte porte le droit ET que l'interrupteur est allumé.
            Sans le droit, un enfant ne voit jamais le mobilier ; l'interrupteur éteint,
            Jérôme relit le parcours tel que l'enfant le voit.
*/
export function laPoigneeExiste({ droit, montre }) {
  return droit === true && montre === true;
}

/**
  La pastille paraît-elle sur cette poignée ?
  Reçoit : le fil de l'item, ou null.
  Renvoie : vrai seulement pour un fil qui attend une réponse de Jérôme.
*/
export function laPastilleParait(fil) {
  return fil?.etat === ATTEND_JEROME;
}

/**
  Le fil d'un item, parmi ceux que l'hôte a rendus.
  Reçoit : la liste des fils (ou rien), et le nom de l'item.
  Renvoie : le fil, ou null. Quand un item en a plusieurs, CELUI QUI ATTEND JÉRÔME passe
            devant : c'est lui qui doit porter la pastille et ouvrir les deux boutons.
*/
export function filDeLItem(fils, sur) {
  if (!Array.isArray(fils)) return null;
  const siens = fils.filter((fil) => fil.sur === sur);
  return siens.find((fil) => fil.etat === ATTEND_JEROME) ?? siens[0] ?? null;
}

/**
  Ce que le bandeau écrit en tête.
  Reçoit : le nom de l'item.
  Renvoie : « Étape · Le message codé ». Une clé que les titres ne connaissent pas reste
            lisible (libelleDeLItem rend la clé brute) : mieux vaut un nom brut qu'un trou.
*/
export function libelleDuBandeau(sur) {
  return libelleDeLItem(sur, TITRES_DU_JEU);
}

/**
  Les boutons du bandeau.
  Reçoit : le fil de l'item, ou null.
  Renvoie : ['envoyer'], ou ['regle', 'toujours-pas'] QUAND LE FIL ATTEND UNE RÉPONSE. Les deux
            boutons remplacent l'envoi : c'est le seul moment où Jérôme a un jugement à rendre,
            et le lui demander au milieu d'une zone de texte le noierait. Sur un fil réglé,
            l'envoi revient : écrire rouvre.
*/
export function boutonsDuBandeau(fil) {
  return fil?.etat === ATTEND_JEROME ? ["regle", "toujours-pas"] : ["envoyer"];
}

/**
  Combien de signes restent à écrire.
  Reçoit : le texte en cours.
  Renvoie : le reste, jamais négatif — un texte trop long se coupe à la saisie, il n'affole
            pas le compteur.
*/
export function resteAEcrire(texte) {
  return Math.max(0, LE_PLAFOND - (texte?.length ?? 0));
}

/*
  LES ÉCRANS DE PASSAGE DU JEU, TRADUITS EN NOMS D'ITEM. Le jeu nomme ses vues pour lui-même
  (« auto », « monde ») ; commun/items.js les nomme pour un humain. Un nom absent de cette
  table ne donne pas de poignée : mieux vaut pas de poignée qu'un commentaire rangé sous un
  nom que le serveur refuse, perdu en silence.
*/
const ECRAN_DE_LA_VUE = {
  "portes": "portes",
  "aujourd-hui": "aujourd-hui",
  "monde": "ocean",
  "album": "album",
  "chapitres": "chapitres",
  "liste": "liste",
  "arcade": "arcade",
};

/**
  L'item que le filet du § 4.1 commente : l'écran où l'on est, ou l'étape qu'on joue.
  Reçoit : { ecran, dansUnEpisode, vue, accueilDuJour } — l'état d'App.svelte ; et « etabli », la clé
           de l'établi à l'écran (« canon »), ou null.
  Renvoie : « etape:ep1 » DANS UN ÉPISODE (le jeu range le nom de l'étape dans « ecran » :
            commenter là, c'est commenter l'étape, pas un écran), « ecran:portes » ailleurs,
            ou NULL sur un écran qu'on n'a pas nommé.
*/
export function itemDeLEcran({ ecran, dansUnEpisode, vue, accueilDuJour = false, etabli = null }) {
  // L'ÉTABLI DES MODÈLES (31/12/2026) : un seul écran du jeu pour trois établis. La remarque doit dire
  // lequel : « ecran:etabli-canon ». Sur le sommaire, « ecran:etabli ». Le serveur accepte déjà cette
  // forme (commun/items.js, FORME_D_UN_NOM) ; il n'en connaît pas le titre, et écrira la clé brute.
  if (dansUnEpisode && ecran === "etabli") {
    return typeof etabli === "string" && /^[a-z]{1,40}$/.test(etabli) ? `ecran:etabli-${etabli}` : "ecran:etabli";
  }
  if (dansUnEpisode && typeof ecran === "string" && ecran !== "" && ecran !== "accueil") {
    return `etape:${ecran}`;
  }
  // « auto » n'est pas un écran : c'est « le jeu choisit ». On regarde ce qu'il a choisi.
  const laquelle = vue === "auto" ? (accueilDuJour ? "aujourd-hui" : "portes") : vue;
  const nom = ECRAN_DE_LA_VUE[laquelle];
  return nom ? `ecran:${nom}` : null;
}

/**
  L'avertissement d'une ligne « change » : le changement est-il dans la version qu'on joue ?
  Reçoit : une ligne du fil, et la version qui tourne ({ date, commit }, __VERSION_DU_JEU__).
  Renvoie : une phrase à montrer sous la ligne, ou '' quand il n'y a rien à dire.

  POURQUOI. La copie hors ligne garde l'ancienne version du jeu jusqu'à ce que toutes les
  pages soient fermées (hors-ligne.svelte.js : une version installée « attend »). Sans cet
  avertissement, Jérôme recharge, ne voit rien changer, et répond « toujours pas » à tort —
  un tour de relecture perdu, et Claude Code qui cherche un défaut qui n'existe plus. Point
  soulevé par claude.ai le 30/12/2026.

  DEUX COMMITS NE S'ORDONNENT PAS (audit du 30/12/2026). Comparer les shas par égalité suffisait
  le premier soir, mais mentait dès la mise en ligne suivante : en jouant une version PLUS RÉCENTE
  que le changement, Jérôme lisait encore « pas encore celle-là » — et repartait chercher un
  défaut déjà réparé. La version porte donc un « instant » (la date du commit, à la seconde, voir
  vite.config.js), et c'est LUI qui ordonne. « date » ne peut pas : elle s'écrit « 30/12 », sans
  année ni heure, et nos trois mises en ligne du 30/12 tombent le même jour.

  On se tait dans tous les cas douteux : une ligne sans version (écrite là où git manque), une
  version courante inconnue (en développement), ou DEUX VERSIONS QU'ON NE SAIT PAS ORDONNER —
  les lignes rangées avant cette correction n'ont pas d'instant. Un avertissement faux serait
  pire que rien : c'est exactement le défaut qu'on corrige ici.
*/
export function phraseDeLaVersion(ligne, versionQuiTourne) {
  const entree = ligne?.sorte === "change" ? ligne?.contexte?.version : null;
  if (!entree || !versionQuiTourne) return "";
  if (entree.commit === versionQuiTourne.commit) return "";
  // Sans les deux instants, on ne sait pas laquelle est la plus récente : on se tait.
  const quandLeChangementEstEntre = Date.parse(entree.instant);
  const quandLeJeuAEteAssemble = Date.parse(versionQuiTourne.instant);
  if (Number.isNaN(quandLeChangementEstEntre) || Number.isNaN(quandLeJeuAEteAssemble)) return "";
  // Le jeu qu'on joue a été assemblé APRÈS le changement : il l'a donc dedans. Rien à dire.
  if (quandLeJeuAEteAssemble >= quandLeChangementEstEntre) return "";
  return `Entré dans la version ${entree.commit} (${entree.date}) — tu joues ${versionQuiTourne.commit}, pas encore celle-là.`;
}
