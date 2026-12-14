// Les cartes du collège, lot 16 : trois étapes neuves de 4e en physique-chimie (14 décembre 2026), pour trois notions
// du programme que la carte n'avait pas (audit du parcours de 4e) : « Le grand tri » 12 (les tests caractéristiques,
// un talon jusque-là), « Le ciel » 12 (l'année-lumière), « Le chaud et le froid » 14 (les formes de l'énergie et leurs
// conversions). Trois cartes, une par étape « C », ajoutées au bout de leur île. Aucune ref. Les nombres sont recalculés :
// 300 000 km/s pendant 365 jours, 9,46 × 10¹² km ; une sonde à 30 km/s, dix mille fois plus lente, dix mille ans pour
// une année-lumière ; à 5 km/h, 1,9 × 10¹² heures, 216 millions d'années.
const COLLEGE_16 = {};
{
  // Une petite flamme, pointe en haut (comme au lot 8)
  const flamme = (cx, base, h) => `<path class="o" d="M${cx} ${base}q${-h * .4} ${-h * .5} 0 ${-h}q${h * .4} ${h * .5} 0 ${h}z"/>`;
  // Un tube à essai debout, de x à x + 48, le fond arrondi à y = 164
  const tube = (x, cls = "w") => `<path class="${cls}" d="M${x} 50V140a24 24 0 0 0 48 0V50Z"/>`;
  // Le liquide d'un tube, de y à son fond
  const liquide = (x, y, cls) => `<path class="${cls}" d="M${x + 4} ${y}V140a20 20 0 0 0 40 0V${y}Z"/>`;
  // Une vague de chaleur qui monte, rouge
  const vague = (x, y) => `<path d="M${x} ${y}q8 -10 0 -20q-8 -10 0 -20" fill="none" stroke="#d1495b" stroke-width="4" stroke-linecap="round"/>`;
  // Une étoile à quatre branches, dorée
  const etoile = (cx, cy, r) => `<path class="o" d="M${cx} ${cy - r}L${cx + r * .3} ${cy - r * .3}L${cx + r} ${cy}L${cx + r * .3} ${cy + r * .3}L${cx} ${cy + r}L${cx - r * .3} ${cy + r * .3}L${cx - r} ${cy}L${cx - r * .3} ${cy - r * .3}Z"/>`;

  Object.assign(COLLEGE_16, {
    tri: [
      { t: "Démasquer un gaz", c: "Reconnaître un gaz par son test caractéristique", v: "absurde",
        f: P.fond() + tube(40) + `<path class="e" d="M64 10V112"/>` + flamme(64, 136, 34) +
          tube(136) + liquide(136, 96, "g") + `<path class="e" d="M168 14V150"/>` + F.ronds([[156, 126], [166, 146], [150, 152]], 4, "w") +
          tube(232) + `<path class="e" d="M306 14L274 40"/>` + flamme(268, 62, 26) + T(286, 98, "pop !", "s") +
          T(64, 192, "O₂", "s") + T(160, 192, "CO₂", "s") + T(256, 192, "H₂", "s"),
        r: "Les gaz se ressemblent : incolores, souvent sans odeur. Chacun a son test. Une bûchette incandescente se rallume dans le dioxygène ; l'eau de chaux se trouble avec le dioxyde de carbone ; le dihydrogène fait une petite détonation à l'approche d'une flamme ; le sulfate de cuivre anhydre, blanc, bleuit au contact de l'eau. Ces tests se font au laboratoire, jamais à la maison.",
        p: "Interrogatoire au laboratoire. Le premier suspect rallume la bûchette : dioxygène. Le deuxième trouble l'eau de chaux ; le troisième, devant une flamme, fait « pop ». Ni couleur, ni odeur, ni alibi : ils se dénoncent tous à la première question." },
    ],
    ciel: [
      { t: "Une année de chemin", c: "Utiliser l'année-lumière comme unité de distance", v: "question",
        f: P.fond("nuit") + `<path d="M30 124H290" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>` +
          [30, 82, 134, 186, 238, 290].map((x) => `<path d="M${x} 116V132" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`).join("") +
          P.boule(30, 124, 14, "b") + etoile(290, 124, 18) + F.fl(54, 96, 262, 96) +
          T(160, 76, "un an de voyage", "s W") + T(160, 166, "9,46 × 10¹² km", "W") + T(160, 192, "une année-lumière", "s W"),
        r: "Une année-lumière est une distance, pas une durée : le chemin que fait la lumière en un an, à 300 000 km par seconde, soit 9,46 × 10¹² km, presque dix mille milliards de kilomètres. L'étoile la plus proche du Soleil est à 4,2 années-lumière, la galaxie d'Andromède à 2,5 millions. Des années-lumière aux kilomètres, on multiplie par 9,46 × 10¹².",
        p: "Le mot « année » est dans le nom, pas dans le voyage. Une sonde à 30 km/s mettrait dix mille ans pour en parcourir une seule. Et toi, à pied, à 5 km/h, sans dormir ni manger, combien de temps pour une année-lumière ?" },
    ],
    chaud: [
      { t: "Le téléphone qui chauffe", c: "Suivre l'énergie d'une forme à l'autre", v: "pique",
        f: P.fond() + P.pave(122, 24, 76, 140, "g", 14) + `<rect class="b" x="132" y="40" width="56" height="104" rx="4"/>` +
          F.fl(118, 72, 60, 52) + F.fl(118, 112, 60, 132) + vague(222, 110) + vague(242, 104) + vague(262, 110) +
          T(56, 38, "lumière", "s") + T(52, 160, "son", "s") + T(252, 52, "chaleur", "s") + T(160, 192, "reçue = utile + perdue", "s"),
        r: "L'énergie a plusieurs formes : chimique, électrique, lumineuse, thermique, de mouvement, de position, nucléaire. Un convertisseur la fait passer d'une forme à l'autre : le téléphone change l'énergie chimique de sa batterie en lumière, en son et surtout en chaleur. Le bilan tombe juste : énergie reçue = énergie utile + énergie perdue. Brûler de l'essence, du gaz ou du charbon rejette en plus du dioxyde de carbone.",
        p: "« J'ai tout consommé, ma batterie est vide. » Faux : ton énergie est toujours là, dans la chaleur de ta main, de ta poche et de ta chambre. Elle n'est juste plus rangée là où tu peux t'en servir. Comme tes chaussettes." },
    ],
  });
}

rangerAuCollege(COLLEGE_16);
