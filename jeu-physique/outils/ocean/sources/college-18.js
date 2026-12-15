// Les cartes du collège, lot 18 : une étape neuve du collège en chimie (14 décembre 2026), pour le dernier talon du
// cycle 4, « corps pur ou mélange » : « Le grand tri » 14, ajoutée au bout de son île. Aucune ref. Les faits : une
// eau minérale porte sur son étiquette ses sels dissous en milligrammes par litre (calcium, magnésium,
// bicarbonates). La phrase est au pince-sans-rire : les autres formes du collège de l'île sont déjà prises.
const COLLEGE_18 = {};
{
  // Un verre de 64 de large, posé en x, de 52 à 150 ; « couches » : du haut vers le bas, [hauteur, couleur]
  const verre = (x, couches) => {
    let y = 150, s = "";
    for (const [h, k] of [...couches].reverse()) { y -= h; s += `<rect style="fill:${k}" x="${x + 4}" y="${y}" width="56" height="${h}"/>`; }
    return s + `<rect x="${x + 4}" y="${y}" width="56" height="${150 - y}" fill="url(#p-lum)"/>` +
      `<path class="e" d="M${x} 52V144Q${x} 152 ${x + 8} 152H${x + 56}Q${x + 64} 152 ${x + 64} 144V52"/>` +
      `<path d="M${x + 12} 62V140" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".7"/>`;
  };
  const EAU = "#9bd0ee", HUILE = "#f2c14e";

  Object.assign(COLLEGE_18, {
    tri: [
      { t: "Pur ou mélangé ?", c: "Distinguer un corps pur d'un mélange, homogène ou hétérogène", v: "pince",
        f: P.fond() + verre(28, [[80, EAU]]) + verre(128, [[80, EAU]]) + verre(228, [[32, HUILE], [48, EAU]]) +
          T(60, 36, "eau pure", "s") + T(160, 36, "eau salée", "s") + T(260, 36, "eau et huile", "s") +
          T(60, 182, "corps pur", "s") + T(160, 182, "homogène", "s") + T(260, 182, "hétérogène", "s"),
        r: "Un corps pur ne contient qu'une seule espèce chimique : l'eau distillée, le sucre, le cuivre. Un mélange en contient plusieurs. Quand on n'y distingue, à l'œil nu, qu'une seule phase, le mélange est homogène : l'eau salée, l'air, le sirop. Quand on en voit plusieurs, il est hétérogène : l'eau et l'huile, l'eau boueuse. L'eau du robinet est un mélange.",
        p: "L'étiquette d'une eau minérale détaille, en milligrammes par litre, son calcium, son magnésium, ses bicarbonates. Limpide, fraîche, et qui publie elle-même la liste de tout ce qu'elle contient d'autre que de l'eau : un mélange qui ne s'en cache pas." },
    ],
  });
}

rangerAuCollege(COLLEGE_18);
