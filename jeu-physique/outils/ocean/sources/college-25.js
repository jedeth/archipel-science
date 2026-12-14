// Les cartes du collège, lot 25 : le dernier manque de l'audit de la 4e (15 décembre 2026), « La balance » 12,
// la notion d'identité. Aucune ref. Les faits : 2 × (x + 3) = 2x + 6 pour tout x (la distributivité) ; x + x = x × x
// seulement pour x = 0 et x = 2 ; pour x = 3, 6 contre 9. La forme : le défi (au collège, la balance a déjà la voix,
// la question, la pique, l'absurde et l'annonce).
const COLLEGE_25 = {};
{
  Object.assign(COLLEGE_25, {
    balance: [
      { t: "Quel que soit le sac", c: "Reconnaître une identité, et réfuter une égalité par un contre-exemple", v: "defi",
        f: P.fond() + P.ombre(160, 186, 110, 5) + P.pave(122, 172, 76, 12, "g", 4) + `<path class="e" d="M160 172V76"/>` +
          `<path class="e" d="M70 62L250 94"/>` + P.boule(160, 78, 6, "g") +
          `<path class="e" d="M70 62L48 104M70 62L92 104"/>` + `<path class="w" d="M38 104H102L94 116H46Z"/>` +
          `<path class="e" d="M250 94L228 136M250 94L272 136"/>` + `<path class="w" d="M218 136H282L274 148H226Z"/>` +
          T(70, 42, "x + x", "G") + T(250, 74, "x × x", "G") + T(70, 140, "6", "G") + T(250, 172, "9", "G") + T(80, 196, "avec x = 3", "s"),
        r: "Une identité est une égalité vraie pour toutes les valeurs de la lettre : 2 × (x + 3) = 2x + 6, la distributivité le prouve. Essayer quelques nombres ne prouve rien ; mais un seul contre-exemple suffit à réfuter : pour x = 3, x + x vaut 6 et x × x vaut 9.",
        p: "Défi : trouve un nombre pour lequel x + x et x × x ne tombent pas d'accord. Évite 0 et 2 : ce sont les deux seuls où ils s'entendent. Les autres, à toi." },
    ],
  });
}

rangerAuCollege(COLLEGE_25);
