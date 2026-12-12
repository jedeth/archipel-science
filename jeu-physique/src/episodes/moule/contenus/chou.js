/*
  ÎLE « LE CHOU ROUGE » — LES FICHES DES ÉTAPES DU PRIMAIRE
  =========================================================
  Deux étapes, jouées par le moule (voir MOULE.md, à la racine du dépôt) :
    chou1 « La potion qui change de couleur » : reconnaître un acide et une base ;
    chou2 « Le citron et le savon »           : trier acide, neutre et basique.

  Le fil de l'île : le jus de chou rouge est violet, et sa couleur change selon ce qu'on y
  verse. Tout se lit sur une rangée de verres : rose du côté du citron, vert de l'autre.

  Sûreté : rien que de la cuisine (citron, vinaigre, eau, bicarbonate alimentaire), « avec
  un adulte » pour couper et chauffer, et on ne goûte rien. Le savon de l'étape 2 est celui
  du titre de la carte : il n'apparaît qu'à l'écran, pas dans l'expérience à refaire.

  Ce fichier ne contient que des données : des textes, des nombres, des listes.
  contenus.test.js relit chaque fiche.
*/

// Le liquide d'un verre, de la couleur demandée. « points » : les quatre coins du liquide.
// Le violet est la couleur de l'île. Le rose est un rouge éclairci, le bleu-vert un bleu
// recouvert d'un voile vert.
function liquide(teinte, points) {
  if (teinte === "rose") return `<polygon class="rouge" opacity="0.5" points="${points}"/>`;
  if (teinte === "bleuvert") return `<polygon class="bleu" points="${points}"/><polygon class="vert" opacity="0.55" points="${points}"/>`;
  const classe = teinte === "violet" ? "p" : teinte;      // "rouge", "bleu", "vert"
  return `<polygon class="${classe}" points="${points}"/>`;
}

// Une rangée de verres de jus. Chaque verre : { nom, teinte, sous }, « nom » écrit sous le
// verre (ce qu'on y verse) et « sous » en plus petit (la couleur, dite en toutes lettres
// pour qui distingue mal les couleurs).
function verres(liste, alt) {
  const largeur = liste.length > 4 ? 340 : 300;
  const pas = largeur / liste.length;
  const svg = liste.map((verre, rang) => {
    const x = pas / 2 + rang * pas;
    const nom = liste.length > 4 ? "gras petit" : "gras";
    return liquide(verre.teinte, `${x - 20.5},52 ${x + 20.5},52 ${x + 17},104 ${x - 17},104`)
      + `<path class="t" d="M${x - 22} 30L${x - 17} 104H${x + 17}L${x + 22} 30"/>`
      + `<text class="${nom}" x="${x}" y="122" text-anchor="middle">${verre.nom}</text>`
      + (verre.sous ? `<text class="petit doux" x="${x}" y="138" text-anchor="middle">${verre.sous}</text>` : "");
  }).join("");
  return { type: "dessin", vue: [largeur, 148], alt, svg };
}

export const ETAPES = {
  // -------------------------------------------------------------------------------------
  chou1: {
    accroche: [
      "Avec un adulte, on a fait tremper des feuilles de chou rouge dans de l'eau chaude. On obtient un jus violet, qu'on verse dans trois verres.",
      "Dans le premier, on va presser un citron. Dans le deuxième, rien. Dans le troisième, on va verser du bicarbonate alimentaire, une poudre blanche.",
      "De quelle couleur seront les verres ?",
    ],
    figure: verres(
      [{ nom: "citron", teinte: "violet", sous: "violet" }, { nom: "rien", teinte: "violet", sous: "violet" }, { nom: "bicarbonate", teinte: "violet", sous: "violet" }],
      "Trois verres de jus violet. Sous le premier est écrit citron, sous le deuxième rien, sous le troisième bicarbonate.",
    ),
    pari: {
      reponses: [
        { id: "a", texte: "Tous violets : c'est le chou qui donne la couleur" },
        { id: "b", texte: "Un violet jauni par le citron, pâli par la poudre blanche" },
        { id: "c", texte: "Rose avec le citron, vert avec le bicarbonate" },
      ],
      bonne: "c",
      relectures: {
        a: "Le chou donne bien le violet du départ. Mais ce violet n'est pas fixe : il vire au rose avec le citron et au vert avec le bicarbonate.",
        b: "On s'attend à un mélange de couleurs, comme en peinture. Ici, c'est autre chose : le jus change vraiment de couleur. Rose avec le citron, vert avec le bicarbonate, qui est pourtant blanc.",
        c: "Gagné. Rose avec le citron, vert avec le bicarbonate, et toujours violet dans le verre où l'on n'a rien versé.",
      },
    },
    gestes: [
      {
        bouton: "Presser le citron",
        figure: verres(
          [{ nom: "citron", teinte: "rose", sous: "rose" }, { nom: "rien", teinte: "violet", sous: "violet" }, { nom: "bicarbonate", teinte: "violet", sous: "violet" }],
          "Les trois verres. Le premier, celui du citron, est devenu rose. Les deux autres sont restés violets.",
        ),
        texte: "Le jus du premier verre vire au rose, d'un seul coup. Le citron est acide : c'est ce qui pique la langue quand on le goûte. Avec un acide, le jus de chou rouge devient rose.",
      },
      {
        bouton: "Verser le bicarbonate",
        figure: verres(
          [{ nom: "citron", teinte: "rose", sous: "rose" }, { nom: "rien", teinte: "violet", sous: "violet" }, { nom: "bicarbonate", teinte: "bleuvert", sous: "vert" }],
          "Les trois verres. Le premier est rose, le deuxième violet, et le troisième, celui du bicarbonate, est devenu vert.",
        ),
        texte: "Le troisième verre vire au vert, un vert qui tire sur le bleu. Pourtant la poudre est blanche. Le bicarbonate n'est pas acide du tout : c'est même le contraire.",
      },
      {
        bouton: "Comparer les trois verres",
        figure: {
          type: "tableau",
          entetes: ["On verse", "Le jus devient"],
          lignes: [["du citron", "rose"], ["rien", "violet"], ["du bicarbonate", "vert"]],
          alt: "Un tableau : avec du citron, le jus devient rose ; sans rien, il reste violet ; avec du bicarbonate, il devient vert.",
        },
        texte: "Le verre du milieu n'a pas bougé : tout seul, le jus reste violet. Sa couleur dépend de ce qu'on y verse, pas de la couleur de ce qu'on verse.",
      },
    ],
    aRefaire: "Avec un adulte : coupe trois feuilles de chou rouge, couvre-les d'eau très chaude et attends dix minutes. Garde le jus violet refroidi dans trois verres. Presse un citron dans le premier, verse du bicarbonate alimentaire dans le troisième. On regarde, on ne boit pas.",
    defis: [
      {
        type: "choix",
        consigne: "Tu presses un citron vert dans un verre de jus de chou rouge. Le citron vert pique la langue, comme le citron jaune. De quelle couleur devient le jus ?",
        reponses: [
          { id: "a", texte: "Vert, comme le citron vert" },
          { id: "b", texte: "Rose" },
          { id: "c", texte: "Il reste violet" },
        ],
        bonne: "b",
        relectures: {
          a: "Le jus ne prend pas la couleur du fruit. Le citron vert est acide, comme le jaune : avec lui, le jus devient rose.",
          b: "Oui. Le citron vert est acide, lui aussi : le jus de chou rouge devient rose.",
          c: "Le jus reste violet quand on n'y verse rien d'acide. Or le citron vert pique la langue : il est acide.",
        },
      },
      {
        type: "cocher",
        consigne: "On a versé quatre liquides de cuisine dans quatre verres de jus de chou rouge. Coche les verres qui ont reçu un acide.",
        figure: verres(
          [{ nom: "A", teinte: "rose", sous: "rose" }, { nom: "B", teinte: "violet", sous: "violet" }, { nom: "C", teinte: "vert", sous: "vert" }, { nom: "D", teinte: "rose", sous: "rose" }],
          "Quatre verres. Le verre A est rose, le verre B violet, le verre C vert, le verre D rose.",
        ),
        elements: [
          { id: "a", texte: "Le verre A" },
          { id: "b", texte: "Le verre B" },
          { id: "c", texte: "Le verre C" },
          { id: "d", texte: "Le verre D" },
        ],
        bonnes: ["a", "d"],
        reussi: "Oui. A et D sont roses : ils ont reçu un acide. B est resté violet, et C, devenu vert, a reçu le contraire d'un acide.",
        rate: "Regarde la couleur de chaque verre, et souviens-toi de celle que le citron a donnée au jus.",
      },
      {
        type: "choix",
        consigne: "Deux verres de jus de chou rouge. Dans l'un, on verse de l'eau. Dans l'autre, du vinaigre transparent, qui pique la langue. Les deux liquides n'ont aucune couleur. Que voit-on ?",
        figure: verres(
          [{ nom: "eau", teinte: "violet", sous: "?" }, { nom: "vinaigre", teinte: "violet", sous: "?" }],
          "Deux verres de jus violet. Sous le premier est écrit eau, sous le second vinaigre. Un point d'interrogation sous chacun.",
        ),
        reponses: [
          { id: "a", texte: "Les deux verres restent violets" },
          { id: "b", texte: "Seul le verre au vinaigre devient rose" },
          { id: "c", texte: "Les deux verres deviennent roses" },
        ],
        bonne: "b",
        relectures: {
          a: "Transparent ne veut pas dire sans effet. Le vinaigre est acide : il fait virer le jus au rose, même s'il n'a aucune couleur.",
          b: "Oui. Le vinaigre est acide : le jus devient rose. L'eau ne l'est pas : le jus reste violet. La couleur du liquide versé n'y est pour rien.",
          c: "L'eau n'est pas acide : avec elle, le jus reste violet, juste un peu plus clair. Seul le vinaigre le fait virer au rose.",
        },
      },
    ],
    mots: [
      { mot: "Un acide", texte: "Le citron et le vinaigre sont acides : ils piquent la langue. Avec un acide, le jus de chou rouge devient rose." },
      { mot: "Une base", texte: "Le contraire d'un acide. Le bicarbonate en est une. Avec une base, le jus de chou rouge devient vert." },
      { mot: "Violet tout seul", texte: "Quand on n'y verse ni acide ni base, le jus de chou rouge garde sa couleur : violet." },
    ],
  },

  // -------------------------------------------------------------------------------------
  chou2: {
    accroche: [
      "Cinq verres de jus de chou rouge, tous violets. Dans chacun, on verse autre chose : du citron, du vinaigre, de l'eau, du bicarbonate, de l'eau savonneuse.",
      "Le citron pique la langue. Le savon, lui, pique les yeux.",
      "Le verre au savon prendra-t-il la même couleur que le verre au citron ?",
    ],
    figure: verres(
      [{ nom: "citron", teinte: "violet" }, { nom: "vinaigre", teinte: "violet" }, { nom: "eau", teinte: "violet" }, { nom: "bicarbonate", teinte: "violet" }, { nom: "savon", teinte: "violet" }],
      "Cinq verres de jus violet. Sous chacun, ce qu'on va y verser : citron, vinaigre, eau, bicarbonate, savon.",
    ),
    pari: {
      reponses: [
        { id: "a", texte: "Non : avec le savon, le jus part de l'autre côté, vers le vert" },
        { id: "b", texte: "Oui : les deux piquent, le jus sera rose dans les deux verres" },
        { id: "c", texte: "Non : le savon est doux, le jus restera violet" },
      ],
      bonne: "a",
      relectures: {
        a: "Gagné. Le citron tire le jus vers le rouge, le savon vers le vert : ils sont aux deux bouts de la rangée.",
        b: "Les deux piquent, mais pas pour la même raison. Le citron est acide : le jus rougit. Le savon est une base, le contraire d'un acide : le jus verdit.",
        c: "Le jus ne reste violet que dans l'eau. Le savon n'est pas acide, c'est vrai, mais il n'est pas sans effet : c'est une base, et le jus devient vert.",
      },
    },
    gestes: [
      {
        bouton: "Verser les cinq produits",
        figure: verres(
          [{ nom: "citron", teinte: "rouge", sous: "rouge" }, { nom: "vinaigre", teinte: "rose", sous: "rose" }, { nom: "eau", teinte: "violet", sous: "violet" }, { nom: "bicarbonate", teinte: "bleuvert", sous: "bleu-vert" }, { nom: "savon", teinte: "vert", sous: "vert" }],
          "Les cinq verres ont changé : rouge avec le citron, rose avec le vinaigre, violet avec l'eau, bleu-vert avec le bicarbonate, vert avec le savon.",
        ),
        texte: "Citron : rose vif, presque rouge. Vinaigre : rose. Eau : toujours violet. Bicarbonate : bleu-vert. Savon : vert. Le citron et le savon sont aux deux bouts de la rangée.",
      },
      {
        bouton: "Ranger en trois familles",
        figure: {
          type: "tableau",
          entetes: ["Famille", "Le jus devient", "Exemples"],
          lignes: [["acide", "rouge ou rose", "citron, vinaigre"], ["neutre", "violet", "eau"], ["basique", "bleu ou vert", "bicarbonate, savon"]],
          alt: "Un tableau en trois familles. Acide : rouge ou rose, citron et vinaigre. Neutre : violet, eau. Basique : bleu ou vert, bicarbonate et savon.",
        },
        texte: "D'un côté les acides : citron, vinaigre. De l'autre les bases : bicarbonate, savon. On dit qu'elles sont basiques. Au milieu, l'eau n'est ni l'un ni l'autre : elle est neutre, et le jus reste violet.",
      },
    ],
    aRefaire: "Avec un adulte, prépare du jus de chou rouge : feuilles coupées, eau très chaude, dix minutes. Verse le jus refroidi dans quatre verres et ajoute : citron, vinaigre, eau, bicarbonate alimentaire. Range les verres du plus rouge au plus bleu. On regarde, on ne goûte rien.",
    defis: [
      {
        type: "choix",
        consigne: "On verse de l'eau salée dans un verre de jus de chou rouge. Le jus reste violet. L'eau salée est-elle acide, neutre ou basique ?",
        reponses: [
          { id: "a", texte: "Acide" },
          { id: "b", texte: "Neutre" },
          { id: "c", texte: "Basique" },
        ],
        bonne: "b",
        relectures: {
          a: "Avec un acide, le jus deviendrait rouge ou rose. Ici, il n'a pas changé de couleur.",
          b: "Oui. Le jus est resté violet : l'eau salée n'est ni acide ni basique, elle est neutre.",
          c: "Avec une base, le jus deviendrait bleu ou vert. Ici, il n'a pas changé de couleur.",
        },
      },
      {
        type: "ranger",
        consigne: "Trois verres de jus de chou rouge ont reçu chacun un liquide. Range-les : d'abord celui qui a reçu un acide, puis celui qui a reçu un liquide neutre, puis celui qui a reçu une base.",
        elements: [
          { id: "a", texte: "Le verre devenu bleu" },
          { id: "b", texte: "Le verre resté violet" },
          { id: "c", texte: "Le verre devenu rouge" },
        ],
        ordre: ["c", "b", "a"],
        reussi: "Oui : rouge pour l'acide, violet pour le neutre, bleu pour la base. Le violet est toujours au milieu.",
        rate: "Pas tout à fait. Repense aux cinq verres : de quel côté était le citron, de quel côté le savon, et qui était au milieu ?",
      },
      {
        type: "choix",
        consigne: "La limonade est douce et sucrée. Pourtant, quand on en verse dans le jus de chou rouge, il devient rose. Dans quelle famille ranges-tu la limonade ?",
        reponses: [
          { id: "a", texte: "Neutre : elle est sucrée, elle ne pique pas comme le citron" },
          { id: "b", texte: "Acide : le jus est devenu rose" },
          { id: "c", texte: "Basique : elle fait des bulles, comme le savon" },
        ],
        bonne: "b",
        relectures: {
          a: "Le goût peut tromper : le sucre cache l'acide. C'est la couleur du jus qui décide, et il est devenu rose.",
          b: "Oui. Rose, donc acide. Le sucre cache le goût, mais pas la couleur : c'est le jus de chou rouge qui tranche.",
          c: "Les bulles ne disent rien de la famille. Avec une base, le jus serait devenu bleu ou vert. Il est rose : la limonade est acide.",
        },
      },
    ],
    mots: [
      { mot: "Un indicateur", texte: "Un produit qui change de couleur selon ce qu'on y verse. Le jus de chou rouge en est un." },
      { mot: "Acide, neutre, basique", texte: "Rouge ou rose : c'est un acide. Violet : c'est neutre. Bleu ou vert : c'est une base." },
      { mot: "Neutre", texte: "Ni acide ni basique. L'eau est neutre : le jus de chou rouge y reste violet." },
    ],
  },
};
