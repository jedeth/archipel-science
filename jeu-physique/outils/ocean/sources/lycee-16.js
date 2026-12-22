// Les cartes de l'océan des notions appliquées, lot 16 : l'île « Le courant qui tourne » (22 décembre 2026,
// OCEAN-APPLIQUE-COURANT.md, île 1). Cinq cartes, directement au moule de la brique, une par étape :
//   alternatif1 la grandeur sinusoïdale ; alternatif2 la valeur efficace ; alternatif3 les trois puissances ;
//   alternatif4 le vecteur de Fresnel ; alternatif5 deux sinusoïdes font une sinusoïde.
// Les textes sont de Claude Code, à partir de l'idée, de l'histoire et des références du brief.
// LES PASTILLES, RECOUPÉES (la règle du brief : rien dans une carte avant re-vérification des sources) :
//   - Chicago, 1893 : l'éclairage de l'Exposition colombienne emporté par Westinghouse en alternatif pour 399 000 $, contre
//     554 000 $ pour le continu de General Electric (energy.gov, « The War of the Currents » ; Tesla Science Center). Le nombre
//     de lampes du brief (100 000) n'est PAS repris : les sources disent 100 000, 160 000 ou 200 000 ;
//   - 1983 : la norme CEI 38 (IEC 60038, sixième édition) fixe 230/400 V ; les réseaux à 220 et 240 V devaient s'y ranger, la
//     transition s'achevant en 2003 (IEC 60038:1983 et son amendement de 1994, Wikipedia « IEC 60038 », Schneider Electric) ;
//   - 1888 : Oliver Shallenberger, électricien de Westinghouse, et son compteur pour l'alternatif (brevets US 388 003 et 388 004
//     du 14 août 1888 ; The Henry Ford, « le premier compteur d'ampères-heures pour l'alternatif qui ait réussi ») ;
//   - 1818 : la note de Fresnel du 15 janvier 1818, où deux vibrations de même fréquence se composent comme deux forces (Wikipedia
//     « Fresnel's physical optics » ; Bibnum, le mémoire sur la diffraction). C'est l'origine du « vecteur de Fresnel » ;
//   - 1893 : Steinmetz, « Complex Quantities and Their Use in Electrical Engineering », Congrès international d'électricité de
//     Chicago (Wikipedia « Charles Proteus Steinmetz » ; la préface de sa « Theory and Calculation of Alternating Current
//     Phenomena »). Le brief le plaçait sur Fresnel ; il est ici sur la somme, qu'il rend calculable.
// LES FORMES : l'île n'avait rien. alternatif1 question (avec la ref « The Current War », la seule de l'île : une carte sur trois
//   au plus), alternatif2 chiffre, alternatif3 pince (l'humour métier : « ça tire »), alternatif4 voix, alternatif5 annonce.
// LE CRAN 3 : deux couleurs, l'encre et celle de l'île ; la mesure en pointillé violet (classe m).
const LYCEE_16 = {};
{
  // Une sinusoïde tracée point par point : de x0 à x1, autour de y0, de crête h, une période sur « per », décalée de « phi ».
  const sinus = (x0, x1, y0, h, per, phi = 0) => {
    const pts = [];
    for (let x = x0; x <= x1 + 0.01; x += 5) pts.push(Math.round(x) + " " + Math.round((y0 - h * Math.sin(((x - x0) / per) * 2 * Math.PI + phi)) * 10) / 10);
    return "M" + pts.join("L");
  };
  Object.assign(LYCEE_16, {
    alternatif: [
      { t: "La prise qui respire", c: "Décrire une tension sinusoïdale : amplitude, période, fréquence, phase", v: "question",
        moule: "brique", ref: "The Current War (2017)",
        resume: "La tension du secteur monte, descend, s'inverse et recommence : une sinusoïde. Sa crête est l'amplitude, la durée d'un motif la période.",
        adresse: "Le réseau européen bat à 50 Hz, l'Amérique du Nord à 60 Hz : toutes les centrales d'un continent tournent au même rythme.",
        formule: "u(t) = \\hat{U}\\,\\sin(\\omega t + \\varphi), \\quad f = \\dfrac{1}{T}",
        // Deux périodes sur leurs axes ; la crête Û et la période T mesurées en violet.
        f: `<path class="t" d="M30 100H300M30 26V174"/>` + `<path class="a" d="${sinus(30, 290, 100, 62, 130)}"/>` +
          `<path class="m" d="M30 184H160M62 100V40"/>` + T(96, 198, "T = 20 ms", "s") + T(80, 70, "Û", "s") + T(240, 186, "50 Hz", "s"),
        r: "Une tension sinusoïdale s'écrit u(t) = Û sin(ωt + φ). Û est l'amplitude, la crête ; T la période, la durée d'un motif ; f = 1/T la fréquence, en hertz ; ω = 2πf la pulsation ; φ la phase, le point de départ. La prise française : Û ≈ 325 V, f = 50 Hz, T = 20 ms.",
        p: "Edison jurait que le courant alternatif était trop dangereux pour entrer dans les maisons. Pourquoi est-ce lui qui sort aujourd'hui de toutes les prises ?",
        pastille: "1893 : à la foire de Chicago, Westinghouse emporte l'éclairage en alternatif pour 399 000 $, contre 554 000 $ pour le continu de General Electric, héritière d'Edison." },
      { t: "230, ce n'est pas la crête", c: "Relier la valeur efficace d'une tension sinusoïdale à sa crête", v: "chiffre",
        moule: "brique",
        resume: "Les 230 V de la prise ne sont pas sa crête, 325 V : c'est la tension continue qui chaufferait autant. Pour une sinusoïde, la crête divisée par √2.",
        adresse: "Un multimètre affiche des valeurs efficaces ; un isolant ou un condensateur, lui, doit tenir la crête de 325 V.",
        formule: "U = \\dfrac{\\hat{U}}{\\sqrt{2}}",
        // Une période de la prise ; la crête et la ligne pointillée des 230 V efficaces.
        f: `<path class="t" d="M30 100H300M30 26V174"/>` + `<path class="a" d="${sinus(30, 290, 100, 70, 260)}"/>` +
          `<path class="d" d="M30 50.5H300"/><path class="m" d="M95 100V30"/>` + T(230, 44, "230 V", "s") + T(122, 24, "325 V", "s"),
        r: "La valeur efficace U d'une tension variable est la tension continue qui dissiperait la même puissance dans une résistance. Pour une sinusoïde, la moyenne de u² vaut Û²/2, donc U = Û/√2 ≈ 0,707 Û. Les 230 V du secteur sont efficaces : la crête vaut 230 × √2 ≈ 325 V.",
        p: "325 volts : c'est la tension que ta prise atteint vraiment, cent fois par seconde, cinquante fois dans chaque sens. Les 230 de l'étiquette sont la tension qui chauffe autant.",
        pastille: "1983 : la norme internationale CEI 38 fixe 230 V, entre les 220 V du continent et les 240 V britanniques. Les réseaux avaient jusqu'en 2003 pour s'y ranger." },
      { t: "Ce que paie l'usine", c: "Distinguer puissances active, réactive et apparente ; lire un facteur de puissance", v: "pince",
        moule: "brique",
        resume: "Quand courant et tension sont décalés, seule une part de U × I travaille : la puissance active. Le reste fait l'aller-retour.",
        adresse: "Un abonnement électrique se souscrit en kVA, la puissance apparente ; une usine paie son énergie réactive au-delà d'un seuil.",
        formule: "P = UI\\cos\\varphi",
        // Le triangle des puissances : P à plat, Q debout, S en diagonale, et l'angle φ.
        f: `<path class="e" d="M60 160H236"/>` + `<path class="a" d="M236 160V58"/>` + `<path class="e" d="M60 160L236 58"/>` +
          `<path class="m" d="M112 160A52 52 0 0 0 105 134"/>` + T(130, 148, "φ", "s") + T(148, 186, "P (W)", "s") + T(276, 114, "Q (var)", "s") + T(122, 96, "S (VA)", "s"),
        r: "En alternatif, la puissance active P = UI cos φ, en watts, est celle qui travaille ; la réactive Q = UI sin φ, en var, fait l'aller-retour entre le réseau et les bobines ; l'apparente S = UI, en VA, est celle que portent câbles et transformateurs. S² = P² + Q² ; cos φ est le facteur de puissance.",
        p: "« Ça tire », dit l'électricien devant le moteur. Une partie de ce qu'il tire ne fait pourtant que l'aller-retour, et c'est le câble qui chauffe pour rien.",
        pastille: "1888 : Oliver Shallenberger, chez Westinghouse, met au point le premier compteur fiable pour l'alternatif. Pour vendre le courant, il fallait d'abord le compter." },
      { t: "La flèche qui tourne", c: "Représenter une sinusoïde par un vecteur tournant, et lire un déphasage", v: "voix",
        moule: "brique",
        resume: "Une sinusoïde est la hauteur d'une flèche qui tourne. La flèche garde la crête et la phase ; deux tensions décalées, deux flèches qui tournent ensemble.",
        adresse: "Le diagramme de Fresnel est l'outil de tous les jours de l'électrotechnicien, et le nombre complexe de la STI2D et de la prépa.",
        formule: "\\underline{U} = \\hat{U}\\,e^{\\,j\\varphi}",
        // La roue, la flèche qui tourne (levée de 40°, pour que l'angle φ ait la place de son nom), et sa hauteur reportée sur la sinusoïde.
        f: `<circle class="t" cx="80" cy="100" r="56"/><path class="t" d="M16 100H300"/>` + F.fl(80, 100, 122.9, 64, true) +
          `<path class="a" d="${sinus(160, 296, 100, 56, 136, (2 * Math.PI) / 9)}"/>` + `<path class="m" d="M122.9 64H160"/>` +
          `<path class="m" d="M110 100A30 30 0 0 0 103 80.7"/>` + T(124, 96, "φ", "s") + T(96, 178, "Û", "s"),
        r: "On représente u(t) = Û sin(ωt + φ) par un vecteur de longueur Û qui tourne à la vitesse angulaire ω et fait, à t = 0, l'angle φ avec l'axe : sa projection redonne la tension. Deux grandeurs de même fréquence tournent ensemble ; l'angle entre leurs vecteurs est leur déphasage.",
        p: "Je suis une flèche immobile, dessinée sur une feuille. Je dis pourtant tout d'une tension qui change de sens cent fois par seconde : il suffit de me faire tourner.",
        pastille: "1818 : Augustin Fresnel montre que deux vibrations lumineuses de même fréquence se composent comme deux forces : une flèche par vibration, la somme sur la diagonale." },
      { t: "Deux vagues font une vague", c: "Combiner deux sinusoïdes de même fréquence en une seule", v: "annonce",
        moule: "brique",
        resume: "a cos ωt + b sin ωt est encore une sinusoïde : sa crête, √(a² + b²), est la diagonale de deux flèches à angle droit.",
        adresse: "Entre deux phases du réseau, deux fois 230 V décalés de 120° donnent 400 V : la tension des moteurs d'usine.",
        formule: "a\\cos\\omega t + b\\sin\\omega t = A\\cos(\\omega t - \\theta)",
        // Deux flèches à angle droit, 4 et 3, le rectangle en pointillé, et la diagonale 5 en couleur.
        f: `<path class="d" d="M260 160V70H100"/>` + F.fl(100, 160, 260, 160, true) + F.fl(100, 160, 100, 70, true) + F.fl(100, 160, 260, 70) +
          T(180, 186, "4", "s") + T(80, 120, "3", "s") + T(170, 100, "5", "G") + `<path class="m" d="M140 160A40 40 0 0 0 135 141"/>` + T(154, 152, "θ", "s"),
        r: "Deux sinusoïdes de même fréquence font une sinusoïde de même fréquence : a cos ωt + b sin ωt = A cos(ωt − θ), avec A = √(a² + b²) et tan θ = b/a. On n'ajoute pas les crêtes, mais les vecteurs de Fresnel.",
        p: "Cherche 7 V de crête en ajoutant 3 cos ωt et 4 sin ωt. N'en trouve que 5. Pythagore soupçonné.",
        pastille: "1893 : à Chicago, Charles Proteus Steinmetz montre que les nombres complexes calculent l'alternatif : ajouter deux tensions décalées devient une addition de nombres." },
    ],
  });
}

rangerAuLycee(LYCEE_16);
