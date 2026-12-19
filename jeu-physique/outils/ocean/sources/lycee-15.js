// Les cartes de la première, lot 15 : la fin de P5 et l'île « Les charges » (19 décembre 2026, PROCHAINE-TRANCHE.md du
// 19/12). Trois cartes, directement au moule de la brique :
//   Le chaud et le froid 9 (le travail devient chaleur) ; Le circuit 11 (le pont diviseur et les capteurs) ;
//   Les charges 1 (le champ électrique), la première carte de l'île neuve.
// Le résumé, l'adresse, la règle, la formule, la phrase et la pastille sont ceux de claude.ai, mot pour mot, sauf :
//   - trois textes raccourcis au plus juste pour tenir dans le moule : les résumés de circuit11 (178 signes, « le cœur des
//     capteurs » retiré) et de charges1 (170, « en chaque point » retiré), la règle de charges1 (336 : « placée là »,
//     « dessine ») ;
//   - les marques « [à vérifier] » des pastilles, retirées après recoupement (voir plus bas) ;
//   - la pastille de circuit11, corrigée : les premiers posemètres (années 1930) avaient une cellule au sélénium ; la
//     photorésistance au sulfure de cadmium ne les a remplacés que vers 1960 (journal 2026-12-19-charges-et-p5.md) ;
//   - les pastilles commencent par leur date, pour que le pied de la brique l'écrive (dateDeLaPastille, brique.js).
// La compétence et la forme sont celles du brief ; les deux formes que le brief laissait libres sont de Claude Code.
// LES FORMES : Le chaud et le froid n'avait que pique au lycée (chaud9 : question) ; Le circuit avait annonce, voix,
//   question (circuit11 : pince) ; Les charges n'avait rien (charges1 : question, comme le brief le dit).
// LES PASTILLES RECOUPÉES : Joule, « On the mechanical equivalent of heat », la roue à palettes, de 1845 (premier
//   compte rendu, British Association, Cambridge) à 1850 (Philosophical Transactions) : « vers 1845 » tient. Coulomb,
//   premier mémoire sur l'électricité et le magnétisme, lu à l'Académie des sciences en 1785, la balance de torsion et la
//   loi en 1 ÷ r². Les posemètres au CdS se répandent au début des années 1960.
// LE CRAN 3 : deux couleurs, l'encre et celle de l'île ; la mesure en pointillé violet (classe m) ; un mot au plus par étiquette.
const LYCEE_15 = {};
{
  Object.assign(LYCEE_15, {
    chaud: [
      { t: "Le fouet qui chauffe l'eau", c: "Comprendre que travail et chaleur transfèrent la même énergie", v: "question",
        moule: "brique",
        resume: "Remuer, frotter, comprimer : un travail mécanique réchauffe un corps autant qu'une flamme. Chaleur et travail sont deux façons de transférer la même énergie.",
        adresse: "Une perceuse qui force fait fumer le bois, un frein de vélo chauffe dans la descente : le mouvement s'use en chaleur.",
        formule: "\\Delta U = W + Q",
        // Le bol isolé et ses palettes ; la corde sur la poulie ; le poids qui descend, sa hauteur de chute mesurée.
        f: `<rect class="w" x="40" y="96" width="112" height="84" rx="4"/>` + `<path class="g" d="M46 120H146V174H46Z"/>` +
          `<path class="e" d="M96 64V160M74 148H118M80 166L112 130"/>` + `<circle class="e" style="fill:none" cx="96" cy="56" r="9"/>` +
          `<path class="t" d="M105 56H226"/>` + `<circle class="e" style="fill:none" cx="234" cy="56" r="8"/>` + `<path class="t" d="M242 56V122"/>` +
          `<rect class="f" x="226" y="122" width="32" height="30"/>` + `<path class="m" d="M276 70V160"/>` + T(292, 120, "h", "s") +
          T(96, 196, "ΔT", "s"),
        r: "Le travail et la chaleur sont deux transferts d'énergie. Un travail mécanique — frotter, remuer, comprimer — peut élever la température d'un corps, exactement comme un apport de chaleur. L'énergie interne varie de ce que le système reçoit : ΔU = W + Q. Rien ne se crée : le mouvement perdu se retrouve en chaleur.",
        p: "Bats de l'eau au fouet pendant une heure : elle tiédit, sans la moindre flamme. D'où lui vient cette chaleur ?",
        pastille: "Vers 1845, James Joule mesure de combien un poids qui descend, en faisant tourner des palettes dans l'eau, la réchauffe : travail et chaleur se comptent dès lors dans la même monnaie." },
    ],

    circuit: [
      { t: "Le capteur", c: "Lire une grandeur physique comme une tension, par un pont diviseur", v: "pince",
        moule: "brique",
        resume: "Deux résistances en série se partagent la tension. Si l'une varie avec la lumière ou la chaleur, la tension lue devient une mesure : c'est le pont diviseur.",
        adresse: "Le capteur de luminosité d'un téléphone, la sonde d'un four : une résistance qui change, lue comme une tension.",
        formule: "U_2 = U\\,\\dfrac{R_2}{R_1 + R_2}",
        // Le pont diviseur : la pile, R₁ en haut, la photorésistance en bas sous deux rayons de lumière, le voltmètre à ses bornes.
        f: `<path class="e" d="M70 30H170V50M170 90V110M170 150V170H70V114M70 86V30"/>` + `<path class="e" d="M56 90H84M62 110H78"/>` +
          `<rect class="w" x="156" y="50" width="28" height="40"/>` + `<rect class="f" x="156" y="110" width="28" height="40"/>` +
          F.fl(236, 78, 196, 110, true) + F.fl(252, 98, 206, 128, true) +
          `<path class="t" d="M170 104H230M170 158H230"/>` + `<circle class="w" cx="244" cy="131" r="18"/>` + `<path class="t" d="M230 104V117M230 158V145"/>` +
          T(244, 138, "V", "s") + T(134, 76, "R₁", "s") + T(134, 136, "R₂", "s") + T(40, 106, "U", "s") + T(244, 186, "U₂", "s"),
        r: "Dans un pont diviseur, deux dipôles en série se partagent la tension au prorata de leur résistance : U₂ = U × R₂ / (R₁ + R₂). Si R₂ dépend d'une grandeur — une photorésistance pour la lumière, une thermistance pour la température — la tension mesurée en dépend aussi : le capteur traduit cette grandeur en tension.",
        p: "Une résistance qui sent la nuit tomber, et la lampe du jardin s'allume seule. Qui lui a soufflé qu'il faisait sombre ?",
        pastille: "Vers 1960, les posemètres des photographes passent de la cellule au sélénium à la photorésistance au sulfure de cadmium, plus sensible : sa résistance baisse quand la lumière augmente." },
    ],

    charges: [
      { t: "Les lignes invisibles", c: "Décrire le champ électrique autour d'une charge, et entre deux plaques", v: "question",
        moule: "brique",
        resume: "Une charge modifie l'espace autour d'elle : une autre charge y sentirait une force. Ce champ se dessine par des lignes, sorties du +, rentrant dans le −.",
        adresse: "Un filtre à fumée, une photocopieuse, un vieil écran cathodique : partout des charges guidées par un champ électrique qu'on ne voit pas.",
        formule: "\\vec{E} = \\dfrac{\\vec{F}}{q}",
        // Une charge + et une charge −, les lignes du champ qui vont de l'une à l'autre, fléchées.
        f: `<path class="e" d="M128 100H192"/>` + `<path class="e" d="M126 88Q160 48 194 88M126 112Q160 152 194 112"/>` +
          `<path class="e" d="M120 82Q160 4 200 82M120 118Q160 196 200 118"/>` +
          `<path class="n" d="M154 94L166 100L154 106ZM154 62L166 68L154 74ZM154 126L166 132L154 138ZM154 37L166 43L154 49ZM154 151L166 157L154 163Z"/>` +
          `<circle class="f" cx="106" cy="100" r="20"/>` + `<circle class="w" cx="214" cy="100" r="20"/>` + T(106, 108, "+", "G W") + T(214, 108, "−", "G") +
          T(268, 60, "E", "s"),
        r: "Autour d'une charge règne un champ électrique : une charge q placée là subit une force F = qE. Le champ E ne dépend pas de q, mais du lieu ; on le dessine par des lignes, sorties des charges positives, entrant dans les négatives. Entre deux plaques parallèles chargées, il est uniforme : des lignes parallèles, également serrées.",
        p: "Frotte une règle, approche-la de confettis : ils sautent sans qu'elle les touche. Qu'y a-t-il entre eux, dans le vide ?",
        pastille: "1785 : Charles-Augustin de Coulomb mesure la force entre deux charges avec une balance de torsion. Elle décroît comme le carré de la distance, à l'image de la gravitation de Newton." },
    ],
  });
}

rangerAuLycee(LYCEE_15);
