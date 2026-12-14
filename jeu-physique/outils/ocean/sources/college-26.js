// Les cartes du collège, lot 26 (15 décembre 2026) : les deux derniers manques des parcours de 3e. « Le sondage » 11,
// l'histogramme à classes de même amplitude ; « Le chou rouge » 13, les ions H⁺ et HO⁻. Aucune ref. Les faits : trente
// tailles rangées par classes de 5 cm (2, 5, 8, 9, 4, 2 élèves de 145 à 175 cm) ; dans l'eau pure à 25 °C,
// [H⁺] = 10⁻⁷ mol/L et l'eau fait 1 000 ÷ 18 ≈ 55,5 mol/L : un ion H⁺ pour environ 555 millions de molécules d'eau.
// Les formes : le sondage passe à dix cartes (au collège, il avait l'annonce et l'histoire) : la question ; le chou
// rouge passe à huit cartes, toutes de formes différentes (il restait l'annonce et le chiffre) : le chiffre.
const COLLEGE_26 = {};
{
  const EFFECTIFS = [2, 5, 8, 9, 4, 2];
  const barres = EFFECTIFS.map((n, k) => `<rect class="f" x="${52 + 36 * k}" y="${160 - 12 * n}" width="36" height="${12 * n}"/>`).join("");
  const graduations = [145, 155, 165, 175].map((t, k) => T(52 + 72 * k, 178, String(t), "s")).join("");
  // L'eau pure : trente-quatre molécules d'eau, un seul ion H⁺, au bord.
  const eau = [];
  for (let i = 0; i < 7; i += 1) for (let j = 0; j < 5; j += 1) if (!(i === 6 && j === 2)) eau.push(P.boule(78 + 18 * i, 64 + 22 * j, 4, "w"));
  Object.assign(COLLEGE_26, {
    sondage: [
      { t: "Des classes de même largeur", c: "Regrouper des données en classes de même amplitude, lire et dessiner un histogramme", v: "question",
        f: P.fond() + barres + `<path class="e" d="M40 160H284"/>` + graduations + T(160, 198, "30 élèves, par classes de 5 cm", "s") + T(178, 40, "9", "s") + T(70, 128, "2", "s"),
        r: "Quand les valeurs sont nombreuses et presque toutes différentes, on les range en classes de même largeur : de 145 à moins de 150 cm, de 150 à moins de 155… L'histogramme dessine une barre collée par classe, haute de son effectif. Même largeur partout : les hauteurs se comparent.",
        p: "Des classes de 5 cm font voir une bosse au milieu. Des classes de 1 cm, trente barres maigres en désordre ; une seule classe de 30 cm, un pavé. Quelle largeur dit le plus vrai, et qui la choisit ?" },
    ],
    chou: [
      { t: "Le compte des ions", c: "Associer le caractère acide ou basique à la présence d'ions H⁺ et HO⁻", v: "chiffre",
        f: P.fond() + P.ombre(132, 186, 80, 5) + `<path class="w" d="M62 42V160a10 10 0 0 0 10 10H192a10 10 0 0 0 10-10V42Z"/>` + eau.join("") +
          P.boule(186, 108, 7, "o") + `<path class="e" d="M197 108H234"/>` + T(262, 116, "H⁺", "G") + T(262, 140, "un seul", "s") +
          T(132, 30, "eau pure", "s") + T(160, 198, "1 H⁺ pour 555 millions d'eau", "s"),
        r: "Une solution acide contient plus d'ions H⁺ que d'ions HO⁻ ; une solution basique, plus d'ions HO⁻ ; une solution neutre, autant de chaque. Quand un acide rencontre une base, les ions s'assemblent en eau, H⁺ + HO⁻ donnent H₂O : c'est la neutralisation.",
        p: "Dans l'eau pure, à 25 °C : un ion H⁺ pour environ 555 millions de molécules d'eau, et autant d'ions HO⁻. Si peu, et pourtant c'est leur compte qui fait le pH." },
    ],
  });
}

rangerAuCollege(COLLEGE_26);
