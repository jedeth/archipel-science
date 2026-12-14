// Les cartes du collège, lot 24 : les deux derniers manques du parcours de 6e en physique-chimie (15 décembre 2026,
// au matin) : « Le chaud et le froid » 16 (les ressources en énergie, renouvelables ou non), « Le tambour » 8 (des
// signaux pour transmettre une information). Aucune ref. Les faits : le Soleil brillera encore environ cinq milliards
// d'années ; le 24 mai 1844, Samuel Morse envoie de Washington à Baltimore, à environ 60 km, le premier message
// télégraphique officiel, « What hath God wrought » ; SOS en morse : trois courts, trois longs, trois courts. Les
// formes : la petite annonce au chaud (libre au collège), l'anecdote au tambour (ses sept cartes ont déjà sept formes,
// toutes différentes). Comme les deux autres cartes du collège du tambour, une pastille datée, pas de pont : le code
// montré par Morse et Vail en 1838 ; SOS choisi à la conférence radiotélégraphique de Berlin, en 1906.
const COLLEGE_24 = {};
{
  Object.assign(COLLEGE_24, {
    chaud: [
      { t: "Ce qui ne s'épuise pas", c: "Distinguer les ressources en énergie renouvelables de celles qui s'épuisent", v: "annonce",
        f: P.fond() + P.ombre(160, 180, 140, 5) + P.boule(52, 52, 26, "o") +
          `<path class="e" d="M156 176V84"/>` + `<path class="w" d="M156 84L151 34H161Z"/>` + `<path class="w" d="M156 84L114 108L119 116Z"/>` + `<path class="w" d="M156 84L198 108L193 116Z"/>` + P.boule(156, 84, 7, "g") +
          P.pave(236, 94, 52, 70, "g", 8) + `<path class="e" d="M236 117H288M236 141H288"/>` +
          T(62, 146, "Soleil, vent :", "s") + T(62, 166, "ça revient", "s") + T(262, 84, "pétrole :", "s") + T(262, 186, "ça s'épuise", "s"),
        r: "Une ressource en énergie est renouvelable si la nature la refait à l'échelle d'une vie : le Soleil, le vent, l'eau, le bois qu'on replante. Le pétrole, le charbon, le gaz et l'uranium sont des stocks qui s'épuisent. Brûler du charbon, du pétrole ou du gaz rejette du dioxyde de carbone, qui réchauffe la Terre.",
        p: "Cherche fournisseur d'énergie. Livre chaque matin, sans frais, ne s'épuise pas avant cinq milliards d'années. Absent la nuit, peu fiable par temps couvert. Écrire au Soleil, qui transmettra au vent." },
    ],
    tambour: [
      { t: "Trois courts, trois longs", c: "Identifier des signaux qui transmettent une information", v: "histoire",
        f: P.fond() + P.pave(12, 84, 38, 36, "g", 5) + `<path class="w" d="M50 90L68 80V124L50 114Z"/>` +
          `<path class="e" d="M76 90l10 -6M78 102h12M76 114l10 6"/>` +
          F.ronds([[110, 104], [126, 104], [142, 104]], 6, "n") +
          `<rect class="n" x="160" y="98" width="20" height="12" rx="6"/><rect class="n" x="186" y="98" width="20" height="12" rx="6"/><rect class="n" x="212" y="98" width="20" height="12" rx="6"/>` +
          F.ronds([[250, 104], [266, 104], [282, 104]], 6, "n") +
          T(126, 76, "S", "G") + T(196, 76, "O", "G") + T(266, 76, "S", "G") + T(196, 150, "trois courts, trois longs,", "s") + T(196, 170, "trois courts", "s"),
        r: "Un signal transporte une information : lumineux (un feu, un voyant), sonore (une sonnerie, une alarme), électrique (le courant dans un fil). En morse, chaque lettre est une suite de signaux courts et longs : SOS, trois courts, trois longs, trois courts, se dit en lumière, en son ou en courant.",
        p: "Le 24 mai 1844, Samuel Morse envoie de Washington à Baltimore, à environ 60 km, le premier message officiel par fil : quatre mots en points et en traits, arrivés presque à l'instant.",
        pastille: "1838 : Samuel Morse et Alfred Vail montrent leur code de points et de traits. 1906 : à Berlin, une conférence internationale choisit SOS pour appeler au secours par radio." },
    ],
  });
}

rangerAuCollege(COLLEGE_24);
