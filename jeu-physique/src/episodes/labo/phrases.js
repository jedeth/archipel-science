/*
  L'ATELIER DES FORMULES : LES MOTS
  =================================
  Les jugements de la table (src/lib/chimiodex.js) rendent un verdict et un motif, jamais une
  phrase. C'est ici que chaque motif reçoit ses mots. On peut donc reformuler une réponse
  sans toucher aux règles, et les tests (phrases.test.js) vérifient qu'aucun motif n'est
  resté sans phrase.

  Deux sortes de réponses :

  UN RETOUR, quand la réponse n'est pas encore la bonne. Rien n'est perdu : la formule reste
  écrite, le joueur la corrige et valide à nouveau.
      { ton: "indice" | "faux", lignes: ["phrase", …], tableau: null | { entetes, lignes },
        formules: ["H4O2"] (facultatif) }
    « indice » : la réponse n'a pas pu être jugée (vide, illisible…) ; « faux » : elle l'a été.
    « tableau » compare deux comptes d'atomes, élément par élément.
    « formules » : des formules à montrer sous les phrases, avec leurs indices en bas. Une
    phrase est un texte simple, où « H4O2 » s'écrirait sans indices : on les sort donc du texte.

  UN GAIN, quand le défi est réussi : ce qu'il faut pour dessiner la carte gagnée.
      { sorte: "molecule" | "reaction" | "piege", etiquette, nom, surnom, formule, couleur,
        cases: [["MASSE MOLAIRE", "18,02 g/mol"], …], citation, lignes: ["phrase", …] }

  LES MOTS DE LA PAILLASSE (étape 4), tout en bas : ce que dit la paillasse des gants
  pendant que le joueur accroche les boules, et le retour qu'il trouve en revenant à sa
  formule. La paillasse ne donne jamais le nom ni la formule de la molécule.

  VOCABULAIRE (arrêté avec Jérôme le 25 novembre 2026) : un atome a des GANTS, autant que de
  liaisons à former. Le gant qui ne trouve pas de partenaire est un ÉLECTRON CÉLIBATAIRE.
*/
import { nomsDesProduits } from "./defis.js";

const EN_LETTRES = ["zéro", "un", "deux", "trois", "quatre", "cinq", "six"];
const enLettres = (n) => EN_LETTRES[n] ?? String(n);
const pluriel = (n, mot) => n + " " + mot + (n > 1 ? "s" : "");

// Le calcul des gants, écrit comme le joueur le poserait : « 2 × 1 + 2 = 4 ».
// « gants » est ce que rend compterLesGants : { parElement: [{ element, nombre, gants }], total }.
export function calculDesGants(gants) {
  const termes = gants.parElement.map((e) => (e.nombre === 1 ? String(e.gants) : e.nombre + " × " + e.gants));
  return termes.join(" + ") + " = " + gants.total;
}

// ---- Les retours d'un assemblage -----------------------------------------------------------

export function retourDAssemblage(verdict) {
  const indice = (...lignes) => ({ ton: "indice", lignes, tableau: null });
  const faux = (...lignes) => ({ ton: "faux", lignes, tableau: null });
  switch (verdict.motif) {
    case "vide":
      return indice("Écris d'abord quelque chose. Les gants sous chaque atome disent combien de poignées de main il doit donner.");
    case "illisible":
      return indice(verdict.message);
    case "plusieurs":
      return indice("Une seule molécule à la fois ici : pas de +.");
    case "coefficient":
      return indice("Pas de coefficient pour assembler une molécule : écris seulement sa formule.");
    case "inconnue":
      return indice("Les gants tombent juste, mais cette molécule n'a pas encore de carte dans le jeu.");
    case "aucune-a-tort":
      return faux(
        "Pourtant tous les gants peuvent se serrer ici : " + calculDesGants(verdict.gants) + " gants, deux par liaison, et personne ne reste seul.",
        "Cherche la molécule."
      );
    case "comptes":
      return {
        ton: "faux",
        lignes: ["Ta formule n'a pas les atomes de la table. Compare, corrige, et valide à nouveau."],
        tableau: { entetes: ["Sur la table", "Dans ta formule"], lignes: verdict.lignes }
      };
    case "celibataire":
      return faux(
        "Les comptes sont bons. Mais compte les gants : " + calculDesGants(verdict.gants) + ", un nombre impair.",
        "Une liaison prend deux gants, un de chaque atome : il en reste un sans partenaire, un électron célibataire. Ce n'est pas une molécule stable.",
        "Si c'est ce que tu penses, réponds « aucune »."
      );
    case "gants-libres":
      return faux(
        "Les comptes sont bons. Mais un atome a plus de gants que tous les autres réunis : il lui en resterait de libres.",
        "Si c'est ce que tu penses, réponds « aucune »."
      );
    case "morceaux":
      return faux(
        "Les comptes sont bons. Mais il n'y a pas assez de gants pour tenir tous ces atomes ensemble : ils feraient plusieurs molécules, pas une seule.",
        "Si c'est ce que tu penses, réponds « aucune »."
      );
    case "quadruple":
      return faux(
        "Les comptes sont bons. Mais ces deux atomes devraient se serrer la main quatre fois, et le jeu s'arrête à la liaison triple.",
        "Si c'est ce que tu penses, réponds « aucune »."
      );
    default:
      return indice("Je n'ai pas su juger cette réponse. Corrige-la et valide à nouveau.");
  }
}

// ---- Les retours d'un bilan ----------------------------------------------------------------

// L'indice donné quand le joueur s'est trompé plus d'une fois : combien de molécules sortent,
// et leurs noms. Jamais les formules ni les coefficients : c'est le travail du joueur.
export function indiceDesProduits(reaction) {
  const noms = nomsDesProduits(reaction);
  if (noms.length === 1) { return "Indice : une seule sorte de molécule sort. Son nom : " + noms[0] + "."; }
  return "Indice : " + enLettres(noms.length) + " sortes de molécules sortent. Leurs noms : "
    + noms.slice(0, -1).join(", ") + " et " + noms[noms.length - 1] + ".";
}

// « erreurs » : le nombre de réponses fausses déjà données à ce défi, celle-ci comprise.
export function retourDuBilan(verdict, reaction, erreurs = 1) {
  const indice = (...lignes) => ({ ton: "indice", lignes, tableau: null });
  const coupDePouce = erreurs >= 2 ? [indiceDesProduits(reaction)] : [];
  switch (verdict.motif) {
    case "vide":
      return indice("Écris d'abord ce qui sort de la réaction : des molécules, avec leurs coefficients.");
    case "illisible":
      return indice(verdict.message);
    case "reactifs-changes":
      return indice("Les réactifs sont déjà sur la table : garde-les tels quels, ou écris seulement ce qui sort.");
    case "aucune":
      return { ton: "faux", lignes: ["La réaction a bien lieu : écris ce qui sort. Les mêmes atomes, autrement assemblés.", ...coupDePouce], tableau: null };
    case "lavoisier":
      return {
        ton: "faux",
        lignes: [
          "Règle de Lavoisier : les atomes se conservent. Compte-les des deux côtés, puis corrige.",
          "Points : " + verdict.pointsAvant + " avant, " + verdict.pointsApres + " après. Un bilan juste garde les points.",
          ...coupDePouce
        ],
        tableau: { entetes: ["Avant", "Après"], lignes: verdict.lignes }
      };
    case "autres-produits": {
      const conserve = "Lavoisier est content : chaque élément est conservé, " + pluriel(verdict.points, "point") + " avant comme après.";
      const suite = verdict.inconnues.length === 0
        ? "Mais ce n'est pas ce que fabrique cette réaction. Pense aux molécules que tu as déjà gagnées."
        : verdict.inconnues.length === 1
          ? "Mais la molécule montrée ci-dessous n'a pas de carte dans le jeu. Pense à celles que tu as déjà gagnées."
          : "Mais les molécules montrées ci-dessous n'ont pas de carte dans le jeu. Pense à celles que tu as déjà gagnées.";
      return { ton: "faux", lignes: [conserve, suite, ...coupDePouce], tableau: null, formules: verdict.inconnues };
    }
    default:
      return indice("Je n'ai pas su juger cette réponse. Corrige-la et valide à nouveau.");
  }
}

// ---- Les gains -----------------------------------------------------------------------------
/*
  Un GAIN dit ce que le joueur vient de gagner. Depuis l'étape 3, une molécule ou une
  réaction gagnée, c'est une vraie carte du Chimiodex : le gain donne son identifiant
  (« carte »), et l'écran dessine la carte elle-même. Les « lignes » sont ce que la carte
  ne dit pas : ce qui tient à CETTE partie.
  Le piège, lui, n'a pas de carte (« carte: null ») : il garde son panneau à lui.
*/

// Une molécule gagnée. « molecule » vient de MOLECULES (src/lib/chimiodex.js).
export function gainDeMolecule(molecule) {
  const lignes = [];
  // La condition de la carte : montrée, mais pas encore demandée (ZONE-CHIMIODEX.md, section 9).
  if (!molecule.condition.startsWith("aucune")) {
    lignes.push("Dans le jeu complet, il faudra d'abord la carte " + molecule.condition.replace(/\.$/, "") + ". L'atelier ne la demande pas.");
  }
  return { sorte: "molecule", carte: molecule.carte.id, nom: molecule.nom, lignes };
}

// Une réaction réussie. « points » : les points en jeu, les mêmes avant et après.
// L'énergie gagnée ou dépensée n'est pas redite ici : elle est écrite sur la carte, et
// l'atelier ne compte pas encore les cartes Énergie.
export function gainDeReaction(reaction, points) {
  return {
    sorte: "reaction",
    carte: reaction.carte.id,
    nom: reaction.nom,
    lignes: ["Le bilan est juste : " + pluriel(points, "point") + " avant, " + pluriel(points, "point") + " après."]
  };
}

// Le piège déjoué : le joueur a répondu « aucune », et c'était vrai.
export function gainDuPiege(verdict) {
  return {
    sorte: "piege",
    carte: null,
    etiquette: "Piège déjoué",
    nom: "AUCUNE MOLÉCULE",
    surnom: "L'ÉLECTRON CÉLIBATAIRE",
    formule: null,
    couleur: "#141210",
    cases: [["GANTS", calculDesGants(verdict.gants)], ["LIAISONS", "2 gants chacune"], ["RESTE", "1 gant"]],
    citation: null,
    lignes: [
      "Un nombre impair de gants : il en reste toujours un sans partenaire.",
      "Une espèce qui porte un électron célibataire s'appelle un radical. HO existe un instant dans une flamme, puis il s'accroche à ce qui passe. Ce n'est pas une molécule stable : il n'aura pas de carte."
    ]
  };
}

// ---- La paillasse des gants ----------------------------------------------------------------
/*
  La paillasse (src/lib/paillasse-gants.js) rend des mots-clés : un « verdict » quand elle
  fait le point, un « refus » quand un geste est impossible. Voici leurs phrases.
*/

const gantsLibresEnMots = (n) => (n === 0 ? "aucun gant libre" : n + (n > 1 ? " gants libres" : " gant libre"));

// « d'hydrogène », « de carbone » : le petit mot change devant une voyelle ou un h.
const deLElement = (nom) => (/^[aeiouyhàâéèêîôû]/i.test(nom) ? "d'" : "de ") + nom;

// Ce que lit un lecteur d'écran sur une boule : « oxygène, 2 gants libres ».
export function etiquetteDeLAtome(nom, libres) {
  return nom + ", " + gantsLibresEnMots(libres);
}

// Ce que lit un lecteur d'écran sur une liaison. « ordre » : 1, 2 ou 3 poignées de main.
export function etiquetteDeLaLiaison(nomA, nomB, ordre) {
  const sorte = ["simple", "simple", "double", "triple"][ordre] ?? "simple";
  return "Liaison " + sorte + " entre " + nomA + " et " + nomB + ". Appuyer pour lâcher une main.";
}

// Le dessin entier, pour un lecteur d'écran. « point » est ce que rend faireLePoint.
export function descriptionDeLaPaillasse(nombreDAtomes, point) {
  return "La paillasse : " + pluriel(nombreDAtomes, "atome") + ", " + (point.mains === 0 ? "aucune poignée de main" : point.mains + (point.mains > 1 ? " poignées de main" : " poignée de main"))
    + ", " + gantsLibresEnMots(point.libres) + ".";
}

/*
  Où en est le joueur : { ton, lignes }.
    ton  "gagne"   c'est une molécule (le panneau passe au doré) ;
         "bloque"  il faut défaire quelque chose ;
         "calme"   il reste des gestes à tenter.
*/
export function phraseDeLaPaillasse(point) {
  switch (point.verdict) {
    case "molecule":
      return { ton: "gagne", lignes: [
        "Plus aucun gant libre, et tous les atomes se tiennent : c'est une molécule.",
        "Compte ses atomes, puis retourne écrire sa formule."
      ] };
    case "morceaux":
      return { ton: "bloque", lignes: [
        "Plus aucun gant libre, mais les atomes forment " + enLettres(point.groupes) + " groupes séparés.",
        "Il faut une seule molécule, avec tous les atomes : défais une liaison et essaie autrement."
      ] };
    case "coince":
      return { ton: "bloque", lignes: [
        (point.libres > 1 ? "Il reste " + point.libres + " gants en l'air, et plus personne à qui les donner." : "Il reste un gant en l'air, et plus personne à qui le donner."),
        "Défais une liaison pour essayer autrement. Si aucune façon ne marche, ces atomes ne forment pas une molécule."
      ] };
    default:
      return { ton: "calme", lignes: [
        point.mains === 0
          ? "Les points dorés sont les gants libres : il y en a " + point.libres + "."
          : "Encore " + gantsLibresEnMots(point.libres) + "."
      ] };
  }
}

// Un geste refusé. « refus » vient de serrer() ; « nom » est l'élément de l'atome en cause.
export function refusDeLaPaillasse(refus, nom) {
  switch (refus) {
    case "plus-de-gant":
      return "Cet atome " + deLElement(nom) + " n'a plus de gant libre. Pour lui en rendre un, touche une de ses liaisons.";
    case "triple":
      return "Ces deux atomes se serrent déjà la main trois fois : le jeu s'arrête à la liaison triple.";
    default:
      return "Il faut deux atomes différents.";
  }
}

/*
  Le retour que le joueur trouve sous sa formule quand il revient de la paillasse. Il redit
  ce que la paillasse a montré, jamais la réponse. Rend null quand la paillasse n'a rien
  conclu : le retour d'avant reste alors affiché.
*/
export function retourDeLaPaillasse(point) {
  if (point.verdict === "molecule") {
    return { ton: "indice", tableau: null, lignes: [
      "Sur la paillasse, tous les gants se sont serrés et tous les atomes se tiennent : ils forment bien une molécule.",
      "Écris sa formule : chaque sorte d'atome, avec son nombre."
    ] };
  }
  if (point.verdict === "coince") {
    return { ton: "indice", tableau: null, lignes: [
      "Sur la paillasse, " + (point.libres > 1 ? "il restait " + point.libres + " gants en l'air, sans personne à qui les donner." : "il restait un gant en l'air, sans personne à qui le donner."),
      "Si aucune façon d'accrocher ne marche, réponds « aucune »."
    ] };
  }
  return null;
}
