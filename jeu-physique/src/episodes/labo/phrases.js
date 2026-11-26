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

// Une molécule gagnée. « molecule » vient de MOLECULES (src/lib/chimiodex.js).
export function gainDeMolecule(molecule) {
  const lignes = [];
  // La condition de la carte : montrée, mais pas encore demandée (ZONE-CHIMIODEX.md, section 9).
  if (!molecule.condition.startsWith("aucune")) {
    lignes.push("Dans le jeu complet, il faudra d'abord la carte " + molecule.condition.replace(/\.$/, "") + ". L'atelier ne la demande pas.");
  }
  return {
    sorte: "molecule",
    etiquette: "Molécule gagnée",
    nom: molecule.nom,
    surnom: molecule.surnom,
    formule: molecule.formule,
    couleur: molecule.carte.couleur,
    cases: [["POINTS", String(molecule.points)], ...molecule.carte.stats],
    citation: molecule.carte.citation ?? null,
    lignes
  };
}

// Une réaction réussie. « points » : les points en jeu, les mêmes avant et après.
export function gainDeReaction(reaction, points) {
  const vraieVie = reaction.carte.capacites.find((c) => c.type === "DANS LA VRAIE VIE");
  const energie = reaction.energie > 0
    ? "Elle rapporte " + pluriel(reaction.energie, "carte") + " Énergie."
    : "Elle coûte " + pluriel(-reaction.energie, "carte") + " Énergie.";
  return {
    sorte: "reaction",
    etiquette: "Réaction réussie",
    nom: reaction.nom,
    surnom: reaction.surnom,
    formule: reaction.equation,
    couleur: reaction.carte.couleur,
    cases: [["POINTS", points + " = " + points], ...reaction.carte.stats],
    citation: null,
    lignes: [
      "Le bilan est juste : " + pluriel(points, "point") + " avant, " + pluriel(points, "point") + " après. " + energie,
      ...(vraieVie ? [vraieVie.texte] : [])
    ]
  };
}

// Le piège déjoué : le joueur a répondu « aucune », et c'était vrai.
export function gainDuPiege(verdict) {
  return {
    sorte: "piege",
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
