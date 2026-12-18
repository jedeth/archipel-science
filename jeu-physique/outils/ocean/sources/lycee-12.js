// Les cartes de la première, lot 12 : la chimie, le bloc structure (17 décembre 2026, PROCHAINE-TRANCHE.md de 20 h 15, § 2.2,
// tranche P4a de PREMIERE.md). Cinq cartes, directement au moule de la brique : Le grand tableau 11 (l'électronégativité) et
// Les chaînes de carbone 2 à 5 (les alcanes, les isomères, les écritures, les groupes caractéristiques).
// Le résumé, l'adresse, la règle, la formule et la pastille sont ceux de claude.ai, mot pour mot ; la compétence, la forme
// d'humour et sa phrase, que le brief ne donnait pas, sont de Claude Code (journal 2026-12-17-premiere-p4a.md) ; la phrase
// des « mêmes pièces » reprend celle de l'ébauche (iles-chimie.js). Aucune ref.
// LES TITRES sont ceux des étapes, au catalogue : « Qui tire le plus fort ? » (avec son point d'interrogation) et « Le petit
// bout qui change tout » pour carbone5 (le brief disait « La poignée de la molécule » : l'étape garde son nom).
// Les formes : au lycée, Le grand tableau avait absurde, pique, chiffre, question : tableau11 prend voix. Les chaînes de
// carbone avaient histoire (carbone12) : chiffre, pince, defi, absurde.
// LES PASTILLES SONT RECOUPÉES (17 décembre 2026) : Pauling, l'échelle d'électronégativité, 1932 ; le congrès de Genève,
//   avril 1892, la première nomenclature internationale des composés organiques ; Berzelius, le mot « isomère », 1830
//   (publié en 1831), après l'urée de Wöhler (1828), de même composition que le cyanate d'ammonium ; Kekulé, le benzène en
//   anneau, 1865 ; Gerhardt, la théorie des types, 1853 (« vers 1850 »), qui range les molécules par leurs groupes.
// LE CRAN 3 : deux couleurs, l'encre et celle de l'île ; un mot au plus par étiquette.
// LA CHIMIE AU PROPRE (18 décembre 2026, PROCHAINE-TRANCHE.md de 12 h 15) : les symboles des éléments passent en romain
//   dans les formules (\mathrm), les variables (n) restent en italique ; carbone2, carbone3 et carbone5 portent la clé
//   « volume » (leurs molécules en volume, à la place du dessin, src/ocean/volume.js) ; l'adresse de carbone5 est corrigée,
//   mot pour mot celle du brief (dans CH₃–COOH, le groupe est sur un carbone, l'acide en a deux en tout).
const LYCEE_12 = {};
{
  // Un atome : un rond à la couleur de l'île (blanc pour l'hydrogène), son symbole dessus.
  const at = (x, y, s, r = 13) => F.ronds([[x, y]], r, s === "H" ? "w" : "f") + T(x, y + 5, s, s === "H" ? "s" : "s W");
  // Une chaîne droite développée de n carbones, centrée en (cx ; cy), avec ses hydrogènes.
  const chaine = (n, cx, cy, pas) => {
    const x0 = cx - ((n - 1) * pas) / 2, d = pas * 0.6;
    let s = "";
    for (let i = 0; i < n; i++) {
      const x = x0 + i * pas;
      s += `<path class="e" d="M${x} ${cy - d}V${cy + d}${i > 0 ? "M" + (x - pas) + " " + cy + "H" + x : ""}${i === 0 ? "M" + (x - d) + " " + cy + "H" + x : ""}${i === n - 1 ? "M" + x + " " + cy + "H" + (x + d) : ""}"/>`;
      s += at(x, cy - d, "H", 8) + at(x, cy + d, "H", 8) + (i === 0 ? at(x - d, cy, "H", 8) : "") + (i === n - 1 ? at(x + d, cy, "H", 8) : "");
    }
    for (let i = 0; i < n; i++) s += at(x0 + i * pas, cy, "C", 10);
    return s;
  };

  Object.assign(LYCEE_12, {
    tableau: [
      { t: "Qui tire le plus fort ?", c: "Prévoir la polarité d'une liaison par l'électronégativité", v: "voix",
        moule: "brique",
        resume: "Dans une liaison, l'atome le plus électronégatif tire les électrons à lui : la liaison se polarise, un côté un peu −, l'autre un peu +.",
        adresse: "L'eau dissout le sel parce que ses liaisons O–H sont polarisées : l'oxygène, très électronégatif, donne à la molécule deux pôles.",
        formule: "\\mathrm{H}^{\\delta+}\\!-\\!\\mathrm{Cl}^{\\delta-}",
        // Deux atomes liés, le nuage décalé vers le plus électronégatif, δ+ et δ−, la flèche de polarité.
        f: `<ellipse class="o" cx="186" cy="100" rx="86" ry="38"/>` + `<path class="e" d="M100 100H220"/>` + at(100, 100, "H", 24) + at(220, 100, "Cl", 28) +
          T(100, 54, "δ+", "G") + T(220, 54, "δ−", "G") + F.fl(110, 160, 210, 160) + T(100, 186, "2,20", "s") + T(220, 186, "3,16", "s"),
        r: "L'électronégativité mesure à quel point un atome attire les électrons d'une liaison. Elle croît vers la droite et vers le haut du tableau ; le fluor est le plus électronégatif. Quand deux atomes liés diffèrent, la liaison est polarisée : des charges partielles δ+ et δ− apparaissent.",
        p: "« Je suis le chlore. Dans ma liaison avec l'hydrogène, on partage deux électrons, c'est le contrat. Je les garde simplement un peu plus près de moi. Il appelle ça tirer ; moi, j'appelle ça les tenir. »",
        pastille: "Pauling publie la première échelle d'électronégativité en 1932, à partir des énergies de liaison." },
    ],
    carbone: [
      { t: "Un, deux, trois, quatre", c: "Écrire la formule d'un alcane, le nommer", v: "chiffre",
        moule: "brique",
        resume: "Le carbone fait quatre liaisons ; enchaîné avec des hydrogènes, il donne les alcanes : méthane, éthane, propane, butane — un, deux, trois, quatre carbones.",
        adresse: "Le gaz d'un briquet est du butane, celui de la cuisinière du propane : des alcanes, rangés par le nombre de carbones de leur chaîne.",
        formule: "\\mathrm{C}_n\\mathrm{H}_{2n+2}",
        volume: [{ alcane: 1 }],   // le méthane, un tétraèdre qui tourne
        // Le méthane, puis le propane : la chaîne qui s'allonge, chaque carbone à quatre liaisons.
        f: chaine(1, 52, 92, 40) + chaine(3, 210, 92, 46) + T(52, 172, "CH₄", "s") + T(210, 172, "C₃H₈", "s") + F.fl(96, 92, 126, 92, true),
        r: "Un alcane est une chaîne de carbones, chacun complété par des hydrogènes pour avoir ses quatre liaisons. Sa formule est CₙH₂ₙ₊₂. Les premiers : méthane CH₄, éthane C₂H₆, propane C₃H₈, butane C₄H₁₀. Leurs noms finissent en -ane.",
        p: "L'octane de l'essence a 8 carbones et 18 hydrogènes. Un alcane de 100 carbones en aurait 202 : la règle tient, la bouteille de gaz, elle, deviendrait de la cire.",
        pastille: "La nomenclature des chaînes carbonées est fixée au congrès de Genève en 1892, première convention internationale." },

      { t: "Les mêmes pièces, un autre meuble", c: "Reconnaître deux isomères", v: "pince",
        moule: "brique",
        resume: "Deux isomères ont la même formule brute mais un agencement différent : le butane en ligne et l'isobutane ramifié sont tous deux C₄H₁₀, et pourtant distincts.",
        adresse: "L'indice d'octane de l'essence vient d'un isomère ramifié, l'isooctane, qui résiste mieux à la détonation que la même molécule en ligne.",
        formule: "\\mathrm{C_4H_{10}}",
        volume: [{ alcane: 4 }, { alcane: 4, ramifie: true }],   // le butane et l'isobutane, côte à côte, à la même échelle
        // Le butane en ligne et le 2-méthylpropane ramifié, le même compte d'atomes des deux côtés.
        f: `<path class="e" d="M28 104L60 76L92 104L124 76M200 104H284M242 104V58"/>` + F.ronds([[28, 104], [60, 76], [92, 104], [124, 76], [200, 104], [242, 104], [284, 104], [242, 58]], 12, "f") +
          T(160, 100, "≠", "X") + T(76, 150, "C₄H₁₀", "s") + T(242, 150, "C₄H₁₀", "s"),
        r: "Des isomères ont la même formule brute (le même compte d'atomes) mais un enchaînement différent, donc des propriétés différentes. À partir de quatre carbones, la chaîne peut être droite ou ramifiée : C₄H₁₀ donne le butane et le 2-méthylpropane.",
        p: "Mêmes pièces, deux meubles différents. Le carbone fait ça sans notice, et sans vis en trop.",
        pastille: "Berzelius nomme l'isomérie en 1830, après que Wöhler eut trouvé deux corps de même formule et de propriétés opposées." },

      { t: "L'écriture rapide", c: "Passer d'une écriture d'une molécule à une autre", v: "defi",
        moule: "brique",
        resume: "Pour ne pas tout dessiner, on abrège : la formule semi-développée groupe les H (CH₃–CH₂–CH₃), la topologique ne garde que la ligne brisée des carbones.",
        adresse: "Une base de données de médicaments code chaque molécule par sa structure (le format SMILES) : une ligne de texte plutôt qu'un dessin.",
        formule: "\\mathrm{CH_3\\!-\\!CH_2\\!-\\!CH_3}",
        // Le pentane en trois écritures : la semi-développée, puis la ligne brisée, la même molécule.
        f: T(160, 46, "CH₃–CH₂–CH₂–CH₂–CH₃", "s") + F.fl(160, 66, 160, 96, true) +
          `<path class="a" d="M60 150L110 122L160 150L210 122L260 150"/>` + F.ronds([[60, 150], [110, 122], [160, 150], [210, 122], [260, 150]], 5, "f") + T(160, 186, "5 C", "s"),
        r: "Trois écritures d'une même molécule : développée (toutes les liaisons), semi-développée (les hydrogènes groupés par carbone, CH₃–CH₂–CH₃), topologique (une ligne brisée dont chaque sommet et chaque extrémité est un carbone, les H sous-entendus). On choisit la plus lisible.",
        p: "Ce soir, dessine la ligne brisée d'un alcane de six carbones, puis demande à quelqu'un de compter ses hydrogènes. Il n'y en a aucun sur le dessin : sait-il quand même qu'il y en a 14 ?",
        pastille: "Kekulé donne en 1865 la structure en anneau du benzène ; les dessins de squelette carboné en descendent." },

      { t: "Le petit bout qui change tout", c: "Reconnaître un groupe caractéristique et sa famille", v: "absurde",
        moule: "brique",
        resume: "Greffé sur une chaîne de carbones, un petit groupe — OH, COOH, NH₂ — décide de ce que fait la molécule : c'est son groupe caractéristique.",
        adresse: "Le goût acide du vinaigre tient à un groupe caractéristique, –COOH, au bout d'une chaîne de deux carbones : c'est l'acide acétique.",
        formule: "-\\mathrm{OH},\\ -\\mathrm{COOH},\\ -\\mathrm{NH_2}",
        volume: [{ groupe: "COOH", carbones: 2 }],   // l'acide éthanoïque (acétique), celui de l'adresse
        // Une chaîne de deux carbones, et trois groupes à greffer au bout, chacun avec sa famille.
        f: `<path class="e" d="M40 100H120"/>` + F.ronds([[40, 100], [80, 100]], 11, "f") + T(40, 105, "C", "s W") + T(80, 105, "C", "s W") +
          `<path class="d" d="M126 100L176 50M126 100H176M126 100L176 150"/>` + T(214, 56, "–OH", "G") + T(222, 106, "–COOH", "G") + T(214, 156, "–NH₂", "G") +
          T(286, 56, "alcool", "s") + T(296, 106, "acide", "s") + T(286, 156, "amine", "s"),
        r: "Un groupe caractéristique est un arrangement d'atomes qui donne à une molécule organique sa famille et ses réactions : –OH pour les alcools, –COOH pour les acides, –NH₂ pour les amines, C=O pour les cétones et aldéhydes. La chaîne porte, le groupe agit.",
        p: "Deux carbones avec –OH : l'alcool des boissons. Les mêmes deux carbones avec –COOH : le vinaigre. La chaîne n'a rien demandé ; c'est le bout qui décide si l'on trinque ou si l'on assaisonne.",
        pastille: "Vers 1850, Gerhardt range les molécules organiques en familles d'après ces groupes communs : l'idée de fonction chimique." },
    ],
  });

  // Les espaces fines insécables (U+202F) : un guillemet ne commence pas une ligne.
  const insecable = (texte) => texte.replace(/« /g, "« ").replace(/ »/g, " »");
  for (const cartes of Object.values(LYCEE_12)) for (const c of cartes) for (const champ of ["r", "p", "pastille"]) c[champ] = insecable(c[champ]);
}

rangerAuLycee(LYCEE_12);
