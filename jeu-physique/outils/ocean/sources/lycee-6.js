// Les cartes du lycée, lot 6 : la physique de seconde qui restait (14 décembre 2026). Quatre cartes, une par étape « L »
// que le parcours de seconde en physique-chimie traverse sur ces îles : La chute 11 (le vecteur vitesse et sa variation),
// Le chaud et le froid 13 (l'énergie d'un changement d'état), Le circuit 12 et 13 (les lois des nœuds et des mailles, la
// caractéristique d'un dipôle).
// Règles de CARTES-POKEMON.md, comme lycee-1.js. Les formes d'humour : La chute passe à sept cartes et prend pique, une des
// trois qui restaient ; Le chaud et le froid passe à neuf cartes et prend pique, la seule qui restait : les neuf formes y
// sont, une fois chacune. Le circuit avait déjà ses neuf formes : ses deux cartes du lycée prennent annonce et voix,
// différentes entre elles, ce que la règle niveau par niveau demande.
// Refs : Portal (GLaDOS : la vitesse se conserve d'un portail à l'autre), Les Indestructibles (Frozone, qui crée de la
// glace). Une sur trois au plus sur chaque archipel, et aucun univers deux fois.
// LES PASTILLES SONT RECOUPÉES, aucune ne garde « à vérifier » (14 décembre 2026) :
//   Marey, le fusil photographique de 1882, douze images par seconde (BIU Santé, Université Paris Cité) ; Black, la chaleur
//   latente de la glace, mesurée vers 1761 et présentée à Glasgow le 23 avril 1762 (APS ; université de Glasgow ; School of
//   Chemistry de l'université d'Édimbourg) ; Kirchhoff, ses lois annoncées en 1845, encore étudiant à Königsberg (MacTutor) ;
//   Ohm, Die galvanische Kette, 1827, et la médaille Copley de 1841 (MacTutor).
// Quatre ponts, mot pour mot la phrase d'une route du parcours de seconde : chute11 (tresor11), chaud13 (recette1),
// circuit12 (paquet4), circuit13 (boite2).
// LE MOULE DE LA BRIQUE (tranche M4e, 17 décembre 2026, PROCHAINE-TRANCHE.md de 12 h 10, § 2) : les cartes de ce lot
// passent au moule de la brique (moule, résumé et adresse mot pour mot du § 2.2, ses formules), et leurs dessins au CRAN 3 :
// ni fond, ni ombre, ni reflet, ni voile, ni couleur écrite à la main ; deux couleurs, l'encre et celle de l'île ; la mesure
// en pointillé violet (classe m) ; un mot au plus par étiquette. Le sujet de chaque dessin ne change pas.
const LYCEE_6 = {};
{
  // La balle lancée à 2 m/s : une image toutes les 0,1 s, 120 points par mètre, le départ en (24 ; 24).
  const M = [0, 1, 2, 3, 4, 5].map((k) => [r1(24 + 24 * k), r1(24 + 5.88 * k * k)]);
  // La flèche de la vitesse en M_k : (2 ; 0,98 k) m/s, 16 points par m/s.
  const vitesse = (k) => F.fl(M[k][0], M[k][1], r1(M[k][0] + 32), r1(M[k][1] + 15.68 * k), true);

  Object.assign(LYCEE_6, {
    chute: [
      { t: "La flèche de la vitesse", c: "Tracer un vecteur vitesse sur une chronophotographie, lire sa variation", v: "pique", ref: "Portal",
        moule: "brique",
        resume: "Le vecteur vitesse pointe dans le sens du mouvement ; sa longueur est la valeur de la vitesse. Sur une chronophotographie, on le trace d'un point au suivant.",
        adresse: "Le pilote d'un drone compare à chaque instant le vecteur vitesse voulu et le vecteur réel, et incline les hélices pour corriger l'écart.",
        f: F.trace((t) => [24 + 120 * t, 24 + 147 * t * t], 0, 1, 30, "q") + [1, 2, 3, 4].map(vitesse).join("") + F.ronds(M, 5, "n") +
          T(54, 18, "M₁", "s") + T(56, 60, "M₂", "s") + T(80, 90, "M₃", "s") +
          F.fl(204, 34, 276, 104.6, true) + F.fl(204, 34, 276, 139.8, true) + F.fl(276, 104.6, 276, 139.8) +
          T(252, 60, "v₂", "s") + T(222, 104, "v₃", "s") + T(300, 128, "Δv", "s") + T(250, 182, "Δv ↓ comme P", "s"),
        r: "Le vecteur vitesse a la direction et le sens du mouvement, et pour longueur la valeur de la vitesse. Sur une chronophotographie, une image toutes les 0,1 s, la vitesse en M₂ vaut environ M₁M₃ ÷ 0,2 s. Balle lancée : la flèche tourne et s'allonge ; d'une image à l'autre, elle gagne 0,98 m/s vers le bas, comme le poids.",
        p: "Dans Portal, ce qui entre vite dans un portail ressort vite, GLaDOS le garantit : même longueur de flèche. Mais la flèche ressort tournée, et une flèche qui tourne, c'est une vitesse qui change.",
        pastille: "1882 : Marey invente un fusil photographique, douze images par seconde, pour décomposer le vol des oiseaux. Ses images en série sont les ancêtres du pointage vidéo de la classe.",
        pont: "La vitesse est une flèche : deux coordonnées, une longueur. Doubler la vitesse, c'est multiplier le vecteur par 2, la flèche étirée de la carte au trésor." },
    ],

    chaud: [
      { t: "Le prix du glaçon", c: "Calculer l'énergie d'un changement d'état, Q = m × L", v: "pique", ref: "Les Indestructibles",
        moule: "brique",
        resume: "Changer d'état coûte de l'énergie sans changer la température : Q = m × L. Fondre un gramme de glace demande 334 J, pris à ce qui est autour.",
        adresse: "Un glaçon refroidit un verre surtout en fondant : il vole à la boisson 334 J par gramme, bien plus qu'en se réchauffant d'un degré.",
        formule: "Q = m \\times L",
        f: `<rect class="b" x="32" y="74" width="76" height="72" rx="12"/>` + T(70, 40, "20 g de glace", "s") + T(70, 176, "0 °C", "s") +
          F.fl(124, 110, 196, 110) + T(160, 96, "+ 6 680 J", "s") +
          `<rect class="o" x="214" y="116" width="76" height="34"/><path class="e" d="M214 66V150H290V66"/>` + T(252, 40, "20 g d'eau", "s") + T(252, 176, "0 °C", "s") + T(160, 196, "Q = m × L = 20 g × 334 J/g", "s"),
        r: "Changer d'état coûte de l'énergie sans changer la température : Q = m × L, où L est l'énergie massique de changement d'état. Pour fondre la glace, L = 334 J/g : un glaçon de 20 g demande 6 680 J, environ 6 700 J, et deux glaçons le double. Vaporiser l'eau coûte 2 260 J/g, près de sept fois plus. Geler rend les 334 J/g.",
        p: "Frozone crée de la glace d'un geste. Mais geler 1 kg d'eau, c'est lui retirer 334 kJ, et cette chaleur ne disparaît pas : il devrait avoir très chaud. Ton congélateur, lui, la rejette par l'arrière.",
        pastille: "Vers 1761, à Glasgow, Joseph Black montre que la glace qui fond absorbe de la chaleur sans se réchauffer. Il la nomme chaleur « latente », cachée : le thermomètre ne la voit pas.",
        pont: "Fondre un glaçon de 20 g coûte 6 700 J, deux glaçons le double : l'énergie de fusion est proportionnelle à la masse, comme les crêpes aux invités." },
    ],

    circuit: [
      { t: "Ce qui entre ressort", c: "Appliquer la loi des nœuds et la loi des mailles", v: "annonce",
        moule: "brique",
        resume: "Loi des nœuds : à un carrefour, l'intensité qui arrive égale celle qui repart. Loi des mailles : sur une boucle, les tensions se compensent. Rien ne se perd.",
        adresse: "Une multiprise partage le courant entre ses prises selon la loi des nœuds ; trop d'appareils, trop d'intensité dans le fil, le disjoncteur coupe.",
        f: `<path class="e" d="M16 104H132L290 36M132 104L290 172"/>` + F.ronds([[132, 104]], 9, "n") +
          F.fl(30, 88, 100, 88) + T(64, 74, "3 A", "G") + F.fl(165.2, 72.3, 223.7, 47.1) + T(190, 36, "1 A", "G") + F.fl(165.2, 135.7, 223.7, 160.9) + T(190, 190, "2 A", "G") +
          T(262, 110, "3 = 1 + 2", "s"),
        r: "Loi des nœuds : à un carrefour, la somme des intensités qui arrivent égale celle des intensités qui repartent ; 3 A arrivent, 1 A part d'un côté, 2 A de l'autre. Loi des mailles : sur une boucle, la tension du générateur est la somme des tensions des récepteurs. Trois lampes identiques en série sur 4,5 V : 1,5 V chacune.",
        p: "Nœud de circuit cherche parking pour électrons. Aucune place depuis 1845 : tout ce qui entre ressort, 3 A dedans, 1 A + 2 A dehors. Merci de circuler.",
        pastille: "1845 : Kirchhoff, encore étudiant à Königsberg, énonce les deux lois des réseaux de fils : à un nœud, ce qui entre ressort ; le long d'une maille, les tensions s'équilibrent.",
        pont: "Au carrefour du circuit comme au routeur, ce qui entre ressort : la loi des nœuds est une conservation, celle des charges." },

      { t: "La carte d'identité du dipôle", c: "Tracer et lire la caractéristique d'un dipôle", v: "voix",
        moule: "brique",
        resume: "La caractéristique d'un dipôle est la courbe de l'intensité I selon la tension U. Une résistance donne une droite, U = R × I, la loi d'Ohm ; une diode, une courbe.",
        adresse: "Le chargeur d'un téléphone suit la caractéristique de la batterie pour savoir quand ralentir : la courbe change à mesure qu'elle se remplit.",
        formule: "U = R \\times I",
        f: `<path class="e" d="M40 172H304M40 172V14"/>` + `<path class="e" d="M40 172L290 22"/>` + F.trace((t) => [40 + 250 * t, 172 - 130 * t + 50 * t * t], 0, 1, 30) +
          T(24, 26, "I", "s") + T(306, 194, "U", "s") + T(236, 18, "résistance", "s") + T(262, 116, "lampe", "s"),
        r: "La caractéristique d'un dipôle est la courbe de l'intensité I en fonction de la tension U. Résistance : une droite par l'origine, U = R × I, la loi d'Ohm ; 100 Ω sous 5 V laissent passer 0,05 A. Lampe : une courbe qui se couche, son filament chauffe et freine plus. Thermistance : elle suit la température, c'est un capteur.",
        p: "« Je suis la lampe. On veut que je suive la loi d'Ohm, bien droite comme la résistance. Mais plus tu me pousses, plus mon filament chauffe et freine. Je me couche : j'ai le droit d'être fatiguée. »",
        pastille: "1827 : Georg Ohm publie sa loi : le courant est proportionnel à la tension. L'accueil est tiède ; en 1841, la Royal Society de Londres lui remet sa médaille Copley.",
        pont: "La caractéristique d'un dipôle est le portrait d'une machine : on entre une tension, il sort un courant. Pour la résistance, une droite ; pour la lampe, une courbe qui se couche." },
    ],
  });

  // Les espaces fines insécables (U+202F), comme lycee-5.js : un guillemet ne commence pas une ligne. Le pont n'est pas
  // touché : il doit rester, mot pour mot, la phrase de sa route.
  const insecable = (texte) => texte.replace(/« /g, "« ").replace(/ »/g, " »");
  for (const cartes of Object.values(LYCEE_6)) for (const c of cartes) for (const champ of ["r", "p", "pastille"]) c[champ] = insecable(c[champ]);
}

rangerAuLycee(LYCEE_6);
