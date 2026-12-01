// Les cartes « dès le primaire », lot 4 : l'inconnue, le hasard, les suites.
{
  const fill = (k) => ` style="fill:${k}"`;
  // Un générateur de hasard à graine : la courbe des mille lancers est la même à chaque ouverture de la page
  const alea = (g) => () => { g = g + 0x6D2B79F5 | 0; let t = Math.imul(g ^ g >>> 15, 1 | g); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  // Mille lancers d'un dé : la part des 6 après chaque lancer, sur un axe qui serre les grands nombres
  const lancers = (() => { const h = alea(70); let six = 0, dernier = -9, d = "";
    for (let n = 1; n <= 1000; n++) { if (Math.floor(h() * 6) === 5) six++;
      const x = 50 + 80 * Math.log10(n); if (x - dernier < 1.2 && n < 1000) continue;
      dernier = x; d += `${d ? "L" : "M"}${r1(x)} ${r1(160 - Math.min(six / n, .5) * 240)}`; }
    return d; })();
  const robot = (cx, cy) => P.pave(cx - 13, cy - 13, 26, 26, "w", 7) + `<circle class="n" cx="${cx - 5}" cy="${cy - 3}" r="2.5"/><circle class="n" cx="${cx + 5}" cy="${cy - 3}" r="2.5"/><path class="t" d="M${cx - 5} ${cy + 6}H${cx + 5}"/>`;
  const ordre = (y, n, t) => P.pave(14, y, 170, 38, "w", 8) + `<circle class="o" style="stroke-width:3" cx="36" cy="${y + 19}" r="12"/>` + T(36, y + 25, n, "s") + P.tg(56, y + 25, t, "s");
  const boite = (x, n) => P.pave(x, 72, 84, 70, "w", 6, fill("#d9a866")) + `<path class="e" d="M${x} 72l-10 -14M${x + 84} 72l10 -14"/>` + `<rect class="w" x="${x + 10}" y="114" width="64" height="22" rx="4"/>` + T(x + 42, 131, "score", "s") + T(x + 42, 108, n, "X");
  const U = 20, X0 = 30, Y0 = 20;
  const fib = (x, y, c, k) => `<rect class="w"${fill(k)} x="${X0 + U * x}" y="${Y0 + U * y}" width="${U * c}" height="${U * c}"/>`;
  const quart = (x1, y1, x2, y2, r) => `M${X0 + U * x1} ${Y0 + U * y1}A${U * r} ${U * r} 0 0 0 ${X0 + U * x2} ${Y0 + U * y2}`;

  Object.assign(PRIMAIRE, {
    balance: [
      { t: "Le sac mystère", c: "Trouver un nombre caché", v: "histoire",
        f: P.fond() + P.ombre(160, 160, 70, 5) + P.pave(110, 150, 100, 9, "g", 3) + `<path class="n" d="M160 120L142 152H178Z"/><path class="e" d="M70 102V120M250 102V120"/>` + P.pave(62, 114, 196, 10, "f", 5) + P.pave(26, 96, 88, 8, "g", 3) + P.pave(206, 96, 88, 8, "g", 3) +
          `<path class="w"${fill("#d9a866")} d="M34 96q-10 -22 4 -34h20q14 12 4 34z"/><path class="e" style="stroke-width:3" d="M36 62H60M38 62l-4 -9M58 62l4 -9"/>` + T(48, 90, "?") +
          [[82, 88], [98, 88], [90, 74]].map(([x, y]) => P.boule(x, y, 8)).join("") + [[218, 88], [234, 88], [250, 88], [266, 88], [282, 88], [234, 74], [250, 74], [266, 74]].map(([x, y]) => P.boule(x, y, 8)).join("") +
          T(160, 36, "la balance est droite", "s") + T(160, 188, "sac + 3 = 8", "G"),
        r: "Chercher un nombre inconnu, c'est défaire ce qu'on lui a fait. Le sac et 3 billes pèsent autant que 8 billes : on retire 3 billes de chaque côté. Le sac en contient 5.",
        p: "Vers 820, à Bagdad, le savant al-Khwarizmi écrit un livre sur cette façon de faire. Un mot de son titre, « al-jabr », est devenu « algèbre ». Son nom, lui, a donné « algorithme »." },
    ],
    robot: [
      { t: "La tartine", c: "Écrire des ordres sans trou", v: "absurde",
        f: P.fond() + ordre(20, "1", "prends le pain") + ordre(68, "2", "prends le pot") + ordre(116, "3", "pose-le dessus") + P.ombre(250, 170, 56, 6) +
          `<rect class="w"${fill("#e9c98b")} x="198" y="142" width="104" height="24" rx="10"/><path d="M204 148H296" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".6"/>` +
          P.pave(226, 78, 48, 64, "w", 6, fill("#d1495b")) + `<rect class="w" x="232" y="98" width="36" height="26" rx="3"/>` + P.pave(222, 66, 56, 14, "g", 4) + T(250, 46, "pot fermé", "s") + T(250, 190, "c'est fait", "s"),
        r: "Un algorithme est une suite d'ordres, dans l'ordre, sans trou. Le robot ne devine rien : ce qui n'est pas écrit n'est pas fait.",
        p: "« Mets la confiture sur le pain. » Le robot pose le pot fermé sur la tranche et attend la suite. Il a fait exactement ce qui était écrit." },
      { t: "Encore, encore, encore", c: "Faire répéter le robot", v: "pique",
        f: P.fond() + `<rect class="d" x="44" y="56" width="88" height="88"/>` + F.fl(52, 56, 126, 56) + F.fl(132, 64, 132, 138) + F.fl(124, 144, 50, 144) + F.fl(44, 136, 44, 62) + robot(44, 144) +
          P.pave(166, 50, 140, 100, "w", 8) + P.tg(178, 78, "répète 4 fois :", "s") + `<path class="a" style="stroke-width:5" d="M186 90V136"/>` + P.tg(198, 108, "avance", "s") + P.tg(198, 132, "tourne", "s") + T(160, 182, "deux ordres au lieu de huit", "s"),
        r: "Une boucle fait répéter les mêmes ordres. Quatre fois « avance, tourne » : le robot trace un carré avec deux ordres au lieu de huit.",
        p: "Copier cent fois la même ligne, c'est une punition. Écrire « répète 100 fois », c'est de la programmation. La différence : c'est la machine qui est punie." },
      { t: "Si le mur, alors tourne", c: "Faire choisir le robot", v: "voix",
        f: P.fond() + `<path class="e" d="M106 58H60V100M214 58H260V100"/>` + F.fl(60, 96, 60, 124, true) + F.fl(260, 96, 260, 124, true) + `<path class="o" d="M160 26L214 58L160 90L106 58Z"/>` + T(160, 65, "mur ?") +
          P.pave(16, 126, 88, 38, "f", 8) + T(60, 152, "tourne", "W") + P.pave(216, 126, 88, 38, "f", 8) + T(260, 152, "avance", "W") + T(82, 48, "oui", "s") + T(238, 48, "non", "s") +
          robot(150, 144) + `<rect class="w"${fill("#c0584a")} x="170" y="118" width="12" height="52"/><path class="t" d="M170 131H182M170 144H182M170 157H182"/>` + T(160, 190, "et on recommence", "s"),
        r: "Une condition fait choisir le robot : si quelque chose est vrai, il fait ceci, sinon il fait cela. Il teste d'abord, il agit ensuite.",
        p: "Je suis un aspirateur robot. Je ne vois pas la pièce. J'avance. Si je touche un mur, alors je tourne. Pour la chaussette, personne ne m'avait rien écrit." },
      { t: "La boîte à étiquette", c: "Ranger une valeur dans une variable", v: "question",
        f: P.fond() + P.ombre(82, 146, 50, 5) + P.ombre(238, 146, 50, 5) + boite(40, "3") + boite(196, "4") + F.fl(136, 108, 184, 108, true) + T(160, 92, "+ 1") + T(160, 36, "une boîte, une étiquette", "s") + T(160, 178, "le 4 a pris la place du 3", "s"),
        r: "Une variable est une boîte avec une étiquette. On y range une valeur, on la relit, on la remplace. Elle n'en garde qu'une à la fois.",
        p: "La boîte « score » contenait 3. On y range 4. Où est passé le 3 ?" },
    ],
    des: [
      { t: "Possible, probable, certain", c: "Dire si une chose peut arriver", v: "pince",
        f: P.fond() + `<path class="e" style="stroke-width:6" d="M40 110H280"/><path class="t" d="M80 103L92 64M280 103L270 64"/>` + [40, 80, 160, 280].map((x) => P.boule(x, 110, 8, "o")).join("") +
          T(44, 88, "faire 7", "s") + T(100, 58, "faire 6", "s") + T(160, 88, "pile ou face", "s") + T(262, 58, "moins de 7", "s") +
          T(40, 142, "0") + T(80, 140, "1/6", "s") + T(160, 140, "1/2", "s") + T(280, 142, "1") + T(56, 168, "impossible", "s") + T(160, 168, "possible", "s") + T(272, 168, "certain", "s"),
        r: "Un événement impossible n'arrive jamais, un événement certain arrive toujours. Entre les deux, il est possible, et plus ou moins probable.",
        p: "« Certain » veut dire à tous les coups, sans exception. « Je suis certain d'avoir rangé ma chambre » n'entre pas dans cette catégorie." },
      { t: "Le dé honnête", c: "Donner la chance de chaque face", v: "absurde",
        f: P.fond() + [1, 2, 3, 4, 5, 6].map((n, i) => P.ombre(37 + 50 * i, 98, 20, 4) + P.de(17 + 50 * i, 54, 40, n) + P.frac(37 + 50 * i, 126, 1, 6)).join("") + T(160, 32, "six faces, la même chance", "s") + T(160, 184, "une chance sur six chacune", "s"),
        r: "Un dé équilibré a six faces qui ont toutes la même chance de sortir : une chance sur six chacune. On dit qu'elles sont équiprobables.",
        p: "Le dé n'a pas de mémoire. Trois 6 de suite ? Le quatrième lancer a toujours une chance sur six. Le dé ne sait pas qu'il « doit » changer, et personne n'ira le lui dire." },
      { t: "Mille lancers", c: "Voir le hasard se calmer", v: "chiffre",
        f: P.fond() + `<path class="t" d="M50 40V160H296"/><path class="d" d="M50 120H296"/>` + [0, 1, 2, 3].map((i) => `<path class="t" d="M${50 + 80 * i} 160v6"/>` + T(50 + 80 * i, 184, ["1", "10", "100", "1 000"][i], "s")).join("") +
          `<path class="a" style="stroke-width:4;stroke-linejoin:round" d="${lancers}"/>` + T(30, 126, "1/6", "s") + T(30, 46, "1/2", "s") + T(180, 30, "la part des 6, lancer après lancer", "s"),
        r: "Sur quelques lancers, tout peut arriver. Sur beaucoup, la part de chaque face se rapproche de sa chance : un sixième pour chaque face du dé.",
        p: "Vers 1900, le mathématicien Karl Pearson a lancé une pièce 24 000 fois. Résultat : 12 012 fois face. À douze lancers près, la moitié exacte." },
    ],
    sondage: [
      { t: "Le sondage de la cantine", c: "Compter et ranger des réponses", v: "pique",
        f: P.fond() + `<path class="e" d="M40 150H280"/>` + [["frites", 12, "#f2b705"], ["pâtes", 9, "#e08a1a"], ["épinards", 3, "#4f9a55"]].map(([nom, n, k], i) =>
            P.pave(62 + 74 * i, 150 - 7 * n, 50, 7 * n, "w", 3, fill(k)) + T(87 + 74 * i, 143 - 7 * n, n) + T(87 + 74 * i, 174, nom, "s")).join("") + T(160, 28, "24 élèves, une question", "s"),
        r: "Pour savoir ce que pense un groupe, on pose la même question à chacun, on compte les réponses, puis on les range dans un tableau ou un diagramme.",
        p: "Demande « Qui veut des épinards ? », puis « Qui veut bien goûter les épinards du chef ? ». Mêmes élèves, autre résultat. Un sondage mesure aussi la question." },
      { t: "Le partage équitable", c: "Calculer une moyenne", v: "voix",
        f: P.fond() + `<path class="e" d="M20 168H120M190 168H290"/>` + [[40, 2], [70, 9], [100, 4], [210, 5], [240, 5], [270, 5]].map(([x, n], k) => Array.from({ length: n }, (_, i) => P.boule(x, 160 - 15 * i, 7, k < 3 ? "o" : "f")).join("") + T(x, 190, n, "s")).join("") +
          F.fl(128, 110, 182, 110, true) + T(240, 60, "15 ÷ 3 = 5") + T(240, 30, "tout en commun :", "s"),
        r: "La moyenne, c'est le partage équitable : on met tout en commun, puis on partage en parts égales. 2, 9 et 4 font 15. À trois, cela fait 5 chacun.",
        p: "Je suis la moyenne. Je prends à celui qui a neuf bonbons, je donne à celui qui en a deux, et tout le monde repart avec cinq. On m'aime plus ou moins selon la pile qu'on avait." },
      { t: "Celui du milieu", c: "Trouver la médiane", v: "defi",
        f: P.fond() + `<path class="e" d="M20 160H300"/>` + [[40, 40, 7], [100, 54, 9], [160, 66, 11], [220, 80, 14], [280, 100, 40]].map(([x, h, age], i) => P.bonhomme(x, 160, h, i === 2 ? "f" : "w") + T(x, 184, age + " ans", "s")).join("") +
          F.fl(160, 44, 160, 84, true) + T(140, 30, "la médiane : 11 ans", "s"),
        r: "On range les valeurs de la plus petite à la plus grande. La médiane est celle du milieu : il y en a autant avant qu'après.",
        p: "Range ta famille par âge, du plus jeune au plus vieux. Qui est au milieu ? Calcule aussi la moyenne des âges : ressemble-t-elle à quelqu'un de la famille ?" },
    ],
    escaliers: [
      { t: "La suite logique", c: "Trouver la règle d'une suite", v: "pique",
        f: P.fond() + [2, 5, 8, 11, "?"].map((n, i) => P.pave(20 + 58 * i, 90, 48, 48, i === 4 ? "o" : "w", 8) + T(44 + 58 * i, 127, n, "X")).join("") +
          [0, 1, 2, 3].map((i) => P.arc(48 + 58 * i, 84, 98 + 58 * i, 84, -30) + T(73 + 58 * i, 52, "+ 3", "s")).join("") + T(160, 176, "la règle : ajouter 3", "s"),
        r: "Trouver la règle d'une suite, c'est chercher comment on passe d'un nombre au suivant. Ici, on ajoute 3 à chaque fois : après 11 vient 14.",
        p: "1, 2, 4… et ensuite ? 8 si l'on double. 7 si l'on ajoute 1, puis 2, puis 3. Celui qui répond sans dire sa règle n'a pas répondu." },
      { t: "Toujours la même marche", c: "Reconnaître une suite arithmétique", v: "absurde",
        f: P.fond() + `<path class="e" d="M30 172H290"/>` + [3, 5, 7, 9, 11].map((n, i) => P.pave(40 + 48 * i, 172 - 11 * n, 48, 11 * n, "f", 2) + T(64 + 48 * i, 166 - 11 * n, n) +
            (i ? `<path class="e" style="stroke-width:3" d="M${34 + 48 * i} ${172 - 11 * n}V${194 - 11 * n}M${29 + 48 * i} ${172 - 11 * n}h10M${29 + 48 * i} ${194 - 11 * n}h10"/>` : "")).join("") + P.tg(20, 40, "chaque marche : + 2", "s"),
        r: "Dans une suite arithmétique, on ajoute toujours le même nombre. En partant de 3 et en montant de 2 : 3, 5, 7, 9, 11. La dixième marche vaut 3 + 9 × 2 = 21.",
        p: "Tes jambes calculent des suites arithmétiques à chaque escalier, sans jamais se tromper. C'est quand on leur demande de l'écrire qu'elles font semblant de ne pas savoir." },
      { t: "Les lapins", c: "Construire la suite de Fibonacci", v: "defi",
        f: P.fond() + fib(0, 0, 8, "#f7dfa0") + fib(8, 0, 5, "#f4c26b") + fib(10, 5, 3, "#eaa14a") + fib(8, 6, 2, "#dd8344") + fib(8, 5, 1, "#c9653c") + fib(9, 5, 1, "#c9653c") +
          `<path d="${quart(10, 6, 9, 5, 1)}${quart(9, 5, 8, 6, 1)}${quart(8, 6, 10, 8, 2)}${quart(10, 8, 13, 5, 3)}${quart(13, 5, 8, 0, 5)}${quart(8, 0, 0, 8, 8)}" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/>` +
          `<path d="${quart(10, 6, 9, 5, 1)}${quart(9, 5, 8, 6, 1)}${quart(8, 6, 10, 8, 2)}${quart(10, 8, 13, 5, 3)}${quart(13, 5, 8, 0, 5)}${quart(8, 0, 0, 8, 8)}" fill="none" stroke="#141210" stroke-width="2.5" stroke-linecap="round"/>` +
          T(130, 124, "8", "X") + T(226, 104, "5", "X") + T(249, 150, "3", "G") + T(217, 163, "2", "s") ,
        r: "Chaque nombre est la somme des deux précédents : 1, 1, 2, 3, 5, 8, 13, 21… C'est la suite de Fibonacci, née en 1202 d'un problème de lapins qui se multiplient.",
        p: "Prends une pomme de pin et compte ses spirales, dans un sens puis dans l'autre. Tu trouveras presque toujours 8 et 13. Vérifie sur un ananas." },
    ],
    boule: [
      { t: "La rumeur", c: "Voir un nombre doubler, et doubler encore", v: "pince",
        f: P.fond() + (() => { const y = [26, 62, 98, 134, 170], x = (k, i) => r1(22 + 256 * (i + .5) / 2 ** k); let traits = "", ronds = "";
            for (let k = 0; k < 5; k++) for (let i = 0; i < 2 ** k; i++) { if (k < 4) traits += `M${x(k, i)} ${y[k]}L${x(k + 1, 2 * i)} ${y[k + 1]}M${x(k, i)} ${y[k]}L${x(k + 1, 2 * i + 1)} ${y[k + 1]}`;
              ronds += P.boule(x(k, i), y[k], 10 - k * 1.2, k ? "f" : "o", ' style="stroke-width:2.5"'); }
            return `<path class="t" d="${traits}"/>` + ronds + y.map((v, k) => T(302, v + 6, 2 ** k, "s")).join(""); })(),
        r: "Si chacun répète le secret à deux personnes, le nombre de nouveaux initiés double à chaque tour : 1, 2, 4, 8, 16… En quinze tours, plus de 30 000 personnes.",
        p: "Un secret confié le lundi à une seule amie, « mais tu ne le dis à personne ». En doublant chaque jour, toute la classe est au courant vendredi. Le secret a parfaitement circulé." },
    ],
  });
}
