// Les cartes du collège, lot 10 : l'archipel des Ondes et de la Lumière (5 décembre 2026, dans la nuit). Trois cartes, une par
// étape « C » de « Le rayon », la seule île de l'archipel déjà dans le jeu (« La vague » a ses épisodes à elle, hors océan ;
// « Les grains de lumière » n'a que des étapes de lycée). Kit de dessin du primaire (P). Une ref (Lucky Luke), règle d'OCEAN.md § 5.
const COLLEGE_10 = {};
{
  // Une lentille convergente vue de profil, debout sur l'axe
  const lentille = (cx, cy, ry) => `<ellipse class="b" cx="${cx}" cy="${cy}" rx="11" ry="${ry}"/>`;
  // Un rayon de lumière fin, dans la couleur de l'île
  const rayon = (d) => `<path class="a" style="stroke-width:3.5" d="${d}"/>`;
  // La Terre vue de loin
  const terre = (cx, cy, r) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#p-terre)" stroke="#141210" stroke-width="3"/>` + P.reflet(cx, cy, r);

  Object.assign(COLLEGE_10, {
    rayon: [
      { t: "Le verre qui rassemble", c: "Trouver le foyer d'une lentille convergente", v: "annonce",
        f: P.fond() + lentille(160, 100, 58) + [60, 80, 100, 120, 140].map((y) => rayon(`M20 ${y}L160 ${y}L250 100`)).join("") + F.ronds([[250, 100]], 6, "o") +
          T(250, 128, "F", "s") + T(250, 148, "le foyer", "s") + `<path class="d" d="M160 172H250"/>` + T(205, 192, "distance focale", "s") + T(70, 40, "rayons du Soleil", "s"),
        r: "Une lentille convergente est bombée au milieu : les rayons qui arrivent parallèles, ceux du Soleil ou d'un objet très lointain, se rassemblent en un point, le foyer. Sa distance à la lentille est la distance focale : quelques centimètres pour une loupe. Au foyer, la lumière du Soleil est assez concentrée pour enflammer un papier. L'œil, l'appareil photo et le télescope en ont chacun une.",
        p: "Petite annonce. Lentille convergente, foyer à 5 cm, cherche soleil sans nuage et feuille morte pour allumer un feu de camp. Ne jamais regarder le Soleil à travers moi : je rassemble aussi ce qui entre dans l'œil." },
      { t: "L'image à l'envers", c: "Construire l'image d'un objet par une lentille", v: "voix",
        f: P.fond() + `<path class="t" d="M20 110H300"/>` + lentille(160, 110, 56) + rayon("M50 60L160 110L250 151") + rayon("M50 60H160L250 151") + F.fl(50, 110, 50, 60, true) + F.fl(250, 110, 250, 151) +
          F.ronds([[110.5, 110], [209.5, 110]], 4, "n") + T(110, 132, "F", "s") + T(210, 132, "F′", "s") + T(50, 46, "la bougie", "s") + T(250, 174, "son image", "s") + T(96, 178, "deux rayons suffisent", "s"),
        r: "Pour trouver l'image d'un point, on trace deux rayons : celui qui passe par le centre de la lentille ne dévie pas ; celui qui arrive parallèle à l'axe ressort par le foyer. Là où ils se croisent, l'image est là. Un objet plus loin que le foyer donne une image renversée, qu'on peut recueillir sur un écran : c'est le cas dans l'œil et l'appareil photo. Plus près que le foyer, c'est la loupe : image droite et agrandie.",
        p: "« Je suis l'image de la bougie sur l'écran. Je suis à l'envers, plus petite, et je tremble quand elle tremble. Au fond de ton œil, le monde entier est comme moi, tête en bas : c'est ton cerveau qui remet tout d'aplomb. Il ne s'en est jamais vanté. »" },
      { t: "Huit minutes de retard", c: "Connaître la vitesse de la lumière et ce qu'elle implique", v: "chiffre", ref: "Lucky Luke",
        f: P.fond("nuit") + `<circle cx="50" cy="90" r="46" fill="url(#p-halo)"/>` + P.boule(50, 90, 26, "o") + terre(262, 90, 16) + `<path class="d" style="stroke:#f2b705" d="M82 90H240"/>` +
          T(160, 78, "8 min", "s W") + T(160, 150, "300 000 km/s", "W") + T(160, 184, "sept tours de Terre par seconde", "s W"),
        r: "La lumière va à 300 000 km/s dans le vide, un peu moins dans l'eau ou le verre. Rien ne va plus vite. Elle met 1,3 s pour venir de la Lune, 8 min du Soleil, 4 ans de l'étoile la plus proche : regarder loin, c'est regarder dans le passé. Fizeau l'a mesurée en 1849 entre Montmartre et Suresnes, avec une roue dentée et un miroir à 8 km.",
        p: "Lucky Luke tire plus vite que son ombre. Son ombre va à 300 000 km/s : sept fois le tour de la Terre pendant que tu dis « une ». Pour la battre, sa balle devrait partir avant qu'il ait appuyé. Le dessinateur n'a jamais répondu." },
    ],
  });
}

rangerAuCollege(COLLEGE_10);
