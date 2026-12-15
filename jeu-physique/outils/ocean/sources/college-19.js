// Les cartes du collège, lot 19 : une étape neuve du collège en physique (14 décembre 2026, la nuit), pour une notion
// du programme de 3e que la carte n'avait pas, l'effet de serre (audit du parcours de 3e) : « Le chaud et le froid » 15,
// ajoutée au bout de son île. Aucune ref. Les nombres : une Terre sans gaz à effet de serre aurait une température
// moyenne d'environ −18 °C, la vraie a environ +15 °C ; le dioxyde de carbone de l'air, environ 280 molécules sur un
// million avant l'ère industrielle, plus de 420 en 2024 (moyennes de l'année : 422,8 sur toute la Terre, 424,6 à Mauna Loa). La phrase est un
// objet qui parle : les autres formes du collège de l'île sont prises, sauf le défi, l'absurde et l'annonce.
const COLLEGE_19 = {};
{
  // Une onde rouge, l'infrarouge, de (x1 ; y1) à (x2 ; y2)
  const ir = (x1, y1, x2, y2) => F.onde(x1, y1, x2, y2, 6, 6, "#d1495b");
  // Une molécule de dioxyde de carbone : deux oxygènes autour d'un carbone
  const co2 = (x, y) => F.ronds([[x - 17, y], [x + 17, y]], 10, "w") + `<circle class="n" cx="${x}" cy="${y}" r="11"/>`;
  // La pointe d'une onde : vers le haut (h = -1) ou vers le bas (h = 1)
  const pointe = (x, y, h) => `<path d="M${x - 9} ${y}L${x + 9} ${y}L${x} ${y + 14 * h}Z" fill="#d1495b"/>`;

  Object.assign(COLLEGE_19, {
    chaud: [
      { t: "Les gaz qui tiennent chaud", c: "Expliquer l'effet de serre", v: "voix",
        f: P.fond("ciel") + `<path class="g" d="M0 168H320V200H0Z"/>` + P.boule(44, 40, 22, "o") + F.fl(70, 58, 128, 162) +
          ir(190, 164, 190, 118) + pointe(190, 116, -1) + co2(196, 96) + ir(222, 116, 230, 148) + pointe(231, 150, 1) + ir(280, 164, 280, 34) + pointe(280, 32, -1) +
          T(84, 192, "sans : −18 °C", "s") + T(244, 192, "avec : +15 °C", "s"),
        r: "Le Soleil chauffe le sol ; le sol chaud rayonne à son tour, dans l'infrarouge, une lumière invisible. Une partie file vers l'espace ; une autre est absorbée par la vapeur d'eau, le dioxyde de carbone et le méthane de l'air, qui en renvoient une part vers le sol. C'est l'effet de serre : sans lui, la Terre aurait en moyenne −18 °C ; avec, +15 °C. En ajoutant du dioxyde de carbone, on le renforce : la Terre se réchauffe.",
        p: "Je suis une molécule de dioxyde de carbone. La lumière du Soleil, je la laisse passer. L'infrarouge que le sol renvoie, je l'attrape et j'en relance une partie vers le bas. Avant les usines, nous étions 280 sur un million de molécules d'air ; nous sommes plus de 420. On ne nous voit pas, mais on tient chaud." },
    ],
  });
}

rangerAuCollege(COLLEGE_19);
