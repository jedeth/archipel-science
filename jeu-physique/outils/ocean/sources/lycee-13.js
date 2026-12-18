// Les cartes de la première, lot 13 : la chimie, mesurer et transformer (18 décembre 2026, PROCHAINE-TRANCHE.md de 14 h 15,
// tranche P4b de PREMIERE.md). Sept cartes, directement au moule de la brique :
//   La douzaine du chimiste 7, 8 et 10 (le tableau d'avancement, le titrage, le volume molaire) ;
//   La rouille et la pile 6 et 7 (oxydant et réducteur, les demi-équations) ; Le chou rouge 8 (le couple acide-base) ;
//   Vite ou jamais 7 (l'énergie de combustion).
// Le résumé, l'adresse, la règle, la formule et la pastille sont ceux de claude.ai, mot pour mot, sauf l'électron des deux
// formules de la rouille, écrit droit (\mathrm{e}) comme un symbole ; la compétence, la forme d'humour et sa phrase, que le
// brief ne donnait pas, sont de Claude Code (journal 2026-12-18-premiere-p4b.md). Aucune ref.
// LES FORMES, différentes de celles déjà prises dans chaque île, autant que possible : La douzaine avait sept formes sur neuf
//   (defi, chiffre, voix, question, pince, absurde, pique) : douzaine7 prend annonce, douzaine8 histoire ; douzaine10 prend
//   defi, déjà pris par douzaine1, mais au collège (l'essai veut des formes toutes différentes à un même niveau). La rouille avait pince, annonce, chiffre, histoire, question : rouille6 voix, rouille7 defi.
//   Le chou rouge n'avait plus qu'annonce de libre : chou8. Vite ou jamais avait pince et defi : vite7 chiffre.
// LE CRAN 3 : deux couleurs, l'encre et celle de l'île ; un mot au plus par étiquette.
const LYCEE_13 = {};
{
  // Un trait fin (séparateur de tableau, graduation).
  const fin = (d) => `<path class="t" d="${d}"/>`;
  // Un électron : une petite boule à la couleur de l'île, « e⁻ » à côté.
  const electron = (x, y) => F.ronds([[x, y]], 6, "f");

  Object.assign(LYCEE_13, {
    douzaine: [
      { t: "Le carnet de bord", c: "Dresser un tableau d'avancement et trouver l'avancement maximal", v: "annonce",
        moule: "brique",
        resume: "Un tableau d'avancement suit une réaction : au départ, en cours (−x, +x), à la fin — quand le réactif limitant est épuisé, tout s'arrête.",
        adresse: "Une usine chimique tient ce carnet pour chaque cuve : il dit combien de produit sortira et combien de matière première ne servira à rien.",
        formule: "n_i = n_{i,0} \\pm \\nu_i\\,x",
        // Le tableau de 2 H₂ + O₂ donne 2 H₂O : départ, en cours, fin ; x max là où le dioxygène tombe à zéro.
        f: T(124, 36, "2 H₂") + T(166, 36, "+") + T(204, 36, "O₂") + F.fl(226, 30, 250, 30, true) + T(282, 36, "2 H₂O") +
          fin("M20 52H310M20 92H310M20 132H310") +
          T(52, 78, "départ", "s") + T(124, 78, "3") + T(204, 78, "1") + T(282, 78, "0") +
          T(52, 118, "cours", "s") + T(124, 118, "3 − 2x") + T(204, 118, "1 − x") + T(282, 118, "2x") +
          T(52, 158, "fin", "s") + T(124, 158, "1") + `<circle class="a" cx="204" cy="151" r="17"/>` + T(204, 158, "0") + T(282, 158, "2") +
          T(204, 190, "x max = 1", "s"),
        r: "Le tableau d'avancement a une colonne par espèce et trois lignes : l'état initial (les quantités de départ), l'état en cours (chaque quantité ± l'avancement x fois son coefficient), l'état final. L'avancement maximal est atteint quand le réactif limitant tombe à zéro ; la réaction s'arrête là.",
        p: "Petite annonce. Mélange de 3 mol de dihydrogène et 1 mol de dioxygène cherche à savoir quand s'arrêter. Réponse en une ligne : à x = 1 mol, plus de dioxygène. Le dihydrogène restant, 1 mol, est à céder.",
        pastille: "Suivre une réaction par un degré d'avancement vient de De Donder, qui fonde la thermodynamique chimique dans les années 1920." },

      { t: "La goutte de trop", c: "Exploiter un titrage pour trouver une concentration", v: "histoire",
        moule: "brique",
        resume: "Pour trouver une concentration inconnue, on verse goutte à goutte un réactif connu jusqu'à l'équivalence — l'instant où les deux réactifs sont en proportions exactes.",
        adresse: "Un laboratoire mesure l'acidité d'un vin ou le chlore d'une piscine par titrage : une burette, et la goutte qui fait virer la couleur.",
        formule: "C_A\\,V_A = C_B\\,V_B",
        // La burette graduée au-dessus du bécher, la goutte, le bécher qui a viré ; le volume versé marqué.
        f: `<rect class="w" x="146" y="12" width="20" height="112" rx="3"/>` + `<rect class="g" x="149" y="62" width="14" height="60"/>` +
          fin("M146 30H156M146 48H156M146 66H156M146 84H156M146 102H156") + `<path class="e" d="M150 124L154 136M162 124L158 136M146 128H166"/>` +
          F.ronds([[156, 146]], 4, "f") + `<path class="e" d="M110 152L114 192H198L202 152"/>` + `<path class="f" d="M114 172H198L196 190H116Z"/>` +
          F.fl(214, 62, 176, 62, true) + T(250, 68, "12 mL", "s") + T(70, 186, "virage", "s"),
        r: "Titrer, c'est verser depuis une burette un réactif de concentration connue dans un volume mesuré de solution inconnue, jusqu'à l'équivalence : le point où les deux ont réagi dans les proportions de l'équation. Un virage de couleur ou un saut de pH le repère ; la relation C·V = C′·V′ donne alors la concentration cherchée.",
        p: "Avant 1830, l'argent des pièces se dosait au four, par coupellation, et deux essayeurs trouvaient rarement le même titre. La méthode à la burette de Gay-Lussac les a mis d'accord, à une goutte près.",
        pastille: "Gay-Lussac met au point le titrage de précision à la burette vers 1824, pour contrôler la pureté de l'argent." },

      { t: "Le volume du paquet", c: "Relier le volume d'un gaz à sa quantité de matière", v: "defi",
        moule: "brique",
        resume: "Une mole de n'importe quel gaz occupe le même volume dans les mêmes conditions : environ 24 L à 25 °C. Compter un gaz, c'est mesurer son volume.",
        adresse: "Un airbag se gonfle par une réaction qui libère en quelques millisecondes assez de moles de gaz pour remplir ses dizaines de litres.",
        formule: "n = \\dfrac{V}{V_m}",
        // Trois ballons de même volume, trois gaz différents : chacun une mole.
        f: [[60, "H₂"], [160, "O₂"], [260, "CO₂"]].map(([x, gaz]) =>
          `<circle class="g" cx="${x}" cy="82" r="42"/>` + `<path class="t" d="M${x} 124V150"/>` + T(x, 90, gaz, "G") + T(x, 176, "1 mol", "s")).join("") +
          T(160, 198, "24 L", "s"),
        r: "À température et pression données, une mole de gaz occupe un volume qui ne dépend pas du gaz : le volume molaire Vm. Dans les conditions ordinaires (25 °C, pression atmosphérique), Vm ≈ 24 L/mol. On compte alors une quantité de gaz par son volume : n = V / Vm.",
        p: "Ce soir, compte les moles d'air de ta chambre : mesure-la en mètres, multiplie longueur, largeur et hauteur, puis par mille pour avoir des litres, et divise par 24. Plus de mille ?",
        pastille: "Avogadro énonce en 1811 que des volumes égaux de gaz, dans les mêmes conditions, contiennent le même nombre de molécules." },
    ],

    rouille: [
      { t: "Le voleur d'électrons", c: "Reconnaître l'oxydant et le réducteur d'une réaction", v: "voix",
        moule: "brique",
        resume: "Dans une oxydoréduction, un réactif cède des électrons — le réducteur — et l'autre les prend — l'oxydant. La rouille, le feu, la pile : le même échange.",
        adresse: "La pile d'une télécommande vit de ce vol d'électrons : un métal les cède, un autre les capte, et le courant passe tant qu'il en reste.",
        formule: "\\mathrm{Red} \\rightleftharpoons \\mathrm{Ox} + n\\,\\mathrm{e}^-",
        // Le zinc cède deux électrons à l'ion cuivre : une flèche de l'un à l'autre, « cède » et « capte ».
        f: `<circle class="f" cx="62" cy="96" r="36"/>` + T(62, 104, "Zn", "G W") + `<circle class="g" cx="258" cy="96" r="36"/>` + T(258, 104, "Cu²⁺", "G") +
          F.fl(108, 96, 212, 96, true) + electron(140, 74) + electron(176, 74) + T(158, 60, "2 e⁻", "s") +
          T(62, 160, "cède", "s") + T(258, 160, "capte", "s"),
        r: "Une oxydoréduction est un transfert d'électrons entre deux espèces. Le réducteur est celui qui les cède (il est oxydé), l'oxydant celui qui les capte (il est réduit). « Oxydant » et « réducteur » sont des rôles : un même élément peut tenir l'un ou l'autre selon le partenaire.",
        p: "« Je suis le cuivre. Devant le zinc, je reçois : on me traite d'oxydant. Devant l'argent, je donne : me voilà réducteur. Je n'ai pas changé, c'est l'entourage. »",
        pastille: "Lavoisier nomme l'oxydation en 1777 ; qu'il s'agisse d'un échange d'électrons ne se comprendra qu'après leur découverte, en 1897." },

      { t: "Les demi-équations", c: "Écrire et combiner deux demi-équations électroniques", v: "defi",
        moule: "brique",
        resume: "On écrit une oxydoréduction en deux demi-équations — le don, la prise —, équilibrées en électrons, puis on les additionne pour que les électrons s'annulent.",
        adresse: "Qui conçoit une batterie écrit ces demi-équations pour savoir combien d'électrons chaque gramme de matière peut rendre, donc son autonomie.",
        formule: "\\mathrm{Ox} + n\\,\\mathrm{e}^- \\rightleftharpoons \\mathrm{Red}",
        // Les deux demi-équations du zinc et du cuivre, leur somme ; les électrons barrés, qui s'annulent.
        f: T(160, 42, "Cu²⁺ + 2 e⁻ → Cu") + T(160, 82, "Zn → Zn²⁺ + 2 e⁻") + `<path class="a" d="M150 46L192 25M216 86L258 65"/>` +
          fin("M40 104H280") + T(160, 146, "Zn + Cu²⁺ → Zn²⁺ + Cu", "s") + T(160, 182, "2 e⁻ = 2 e⁻", "s"),
        r: "Une demi-équation écrit le don ou la prise d'électrons d'un couple : Ox + n e⁻ ⇌ Red. On équilibre les atomes, puis les charges avec les électrons. L'équation complète s'obtient en additionnant les deux demi-équations, multipliées pour que les électrons cédés égalent les électrons captés.",
        p: "Ce soir, écris les demi-équations de l'aluminium (Al³⁺/Al) et du cuivre (Cu²⁺/Cu). L'un donne trois électrons, l'autre en prend deux : par combien multiplier chacune pour que rien ne reste ?",
        pastille: "Nernst relie en 1889 la tension d'un couple à ses concentrations ; les demi-équations en sont l'écriture de base." },
    ],

    chou: [
      { t: "Le couple", c: "Reconnaître un couple acide/base et sa base conjuguée", v: "annonce",
        moule: "brique",
        resume: "Un acide cède un proton H⁺ ; ce qu'il devient est sa base conjuguée. Les deux forment un couple acide/base, comme l'acide acétique et l'ion acétate.",
        adresse: "Le sang garde un pH stable grâce à un couple acide/base — l'acide carbonique et l'hydrogénocarbonate — qui absorbe les protons en trop.",
        formule: "\\mathrm{AH} \\rightleftharpoons \\mathrm{A^-} + \\mathrm{H^+}",
        // L'acide AH cède son proton et devient A⁻ ; la double flèche ; le couple encadré ; l'exemple de l'acide acétique.
        f: `<rect class="d" x="18" y="20" width="284" height="104" rx="14"/>` +
          `<circle class="f" cx="70" cy="72" r="32"/>` + T(70, 80, "AH", "G W") + `<circle class="g" cx="228" cy="72" r="32"/>` + T(228, 80, "A⁻", "G") +
          F.fl(112, 60, 186, 60, true) + F.fl(186, 86, 112, 86, true) + `<circle class="w" cx="276" cy="36" r="12"/>` + T(276, 42, "H⁺", "s") +
          T(84, 160, "CH₃COOH", "s") + T(160, 160, "/") + T(238, 160, "CH₃COO⁻", "s"),
        r: "Un acide est une espèce qui peut céder un proton H⁺ ; une base, une espèce qui peut en capter un. À chaque acide correspond la base qu'il devient en cédant son proton : son couple acide/base, noté AH/A⁻. Une réaction acide-base est un échange de proton entre deux couples.",
        p: "Petite annonce. Acide éthanoïque, sérieux, vit dans le vinaigre, cède volontiers un proton. Devenu ion acétate, il le reprendra si on le lui rend. Couple stable, se sépare et se retrouve sans drame.",
        pastille: "Brønsted et Lowry donnent, chacun de son côté en 1923, cette définition de l'acide comme donneur de proton." },
    ],

    vite: [
      { t: "Le carburant", c: "Calculer l'énergie libérée par une combustion", v: "chiffre",
        moule: "brique",
        resume: "Brûler un carburant libère de l'énergie : chaque kilogramme d'essence, de bois ou d'hydrogène en donne une quantité propre — son énergie de combustion.",
        adresse: "L'étiquette énergie d'un aliment, en kilojoules, est une énergie de combustion : ce que le corps en tire en le « brûlant » lentement.",
        formule: "E = m \\times P_c",
        // Trois barres d'énergie par kilogramme : l'hydrogène (120 MJ), l'essence (45), le bois (15) ; la flamme.
        f: F.barres([130, 49, 16], 56, 80, 44, 168) + fin("M30 168H290") +
          T(78, 30, "120", "s") + T(158, 112, "45", "s") + T(238, 144, "15", "s") +
          T(78, 190, "H₂", "s") + T(158, 190, "essence", "s") + T(238, 190, "bois", "s") +
          `<path class="f" d="M282 28c-12 0-17-9-13-18c3-6 8-9 6-18c9 5 15 13 13 23c4-1 5-5 5-8c5 6 4 21-11 21Z"/>` + T(262, 64, "MJ/kg", "s"),
        r: "Une combustion est une réaction exothermique : elle libère de l'énergie, surtout en chaleur. L'énergie libérée par kilogramme de combustible — son pouvoir calorifique, en kJ/kg ou MJ/kg — dépend du carburant : l'hydrogène en donne plus qu'aucun autre à masse égale, le bois bien moins que l'essence.",
        p: "Un kilogramme d'hydrogène libère environ 120 MJ en brûlant : de quoi faire bouillir près de 360 litres d'eau partis de 20 °C. Il tient pourtant, à la pression de l'air, dans un ballon de plus de dix mètres cubes.",
        pastille: "Lavoisier et Laplace mesurent la chaleur des combustions au calorimètre à glace en 1783, et voient la respiration comme une combustion lente." },
    ],
  });

  // Un nombre et son unité ne se séparent pas en fin de ligne (« 25 / °C » au recto de douzaine10) : une espace insécable
  // (U+00A0) entre les deux, dans les textes de ce lot. Les mots ne changent pas. La règle pour toutes les cartes, dans la
  // fabrique, est proposée à claude.ai (journal 2026-12-18-premiere-p4b.md).
  const unites = (texte) => texte.replace(/(\d) (?=°C|L\/mol|L\b|mL\b|mol\b|MJ\b|kJ\b|kg\b|g\b)/g, "$1 ");
  for (const cartes of Object.values(LYCEE_13)) for (const c of cartes) for (const champ of ["resume", "adresse", "r", "p", "pastille"]) c[champ] = unites(c[champ]);
}

rangerAuLycee(LYCEE_13);
