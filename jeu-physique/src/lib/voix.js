/*
  LA VOIX : LIRE UNE CONSIGNE À VOIX HAUTE
  ========================================
  V2-J (21 décembre 2026, PROCHAINE-TRANCHE.md, journal/2026-12-21-lecture-a-voix-haute.md). Pour un
  enfant qui lit encore lentement (Lélio), un 🔊 près d'une consigne la lui lit (BoutonLire.svelte),
  quand le parent l'a demandé (hote.lectureAVoixHaute).

  LA VOIX DU SYSTÈME, JAMAIS LE RÉSEAU. Le navigateur sait faire parler l'appareil
  (SpeechSynthesis, la synthèse vocale du système) : rien n'est envoyé, rien n'est chargé, et la
  lecture marche hors ligne. Certaines voix d'un navigateur passent pourtant par Internet (celles
  qui disent localService === false, comme « Google français » sur un ordinateur) : on ne les prend
  jamais. Sans voix sur l'appareil, il n'y a pas de bouton.

  Ce module a deux parties :
    - texteALire(enonce) : l'énoncé tel qu'on le dit, les formules entre « $ » mises en mots
      (« $\frac{3}{4}$ » se dit « 3 sur 4 ») ; une formule qu'on ne sait pas dire est sautée,
      jamais lue lettre à lettre en code LaTeX. Logique pure ;
    - creerLaVoix(environnement) : le lecteur, branché sur la synthèse vocale qu'on lui donne
      (celle de la fenêtre dans le jeu, une fausse dans voix.test.js). Une voix à la fois.
  Les fonctions lire, arreter, disponible et surveillerLesVoix, en bas, sont celles du jeu.
*/

// La vitesse de la voix : 1 est la vitesse normale. Un peu plus lent convient à un lecteur débutant.
export const VITESSE = 0.9;

// ── Les formules en mots ─────────────────────────────────────────────────────

// Les commandes LaTeX qui se disent d'un mot (ou de rien : les espaces, les parenthèses ajustées).
const MOTS_DES_COMMANDES = {
  times: "fois", cdot: "fois", div: "divisé par",
  geq: "supérieur ou égal à", ge: "supérieur ou égal à", leq: "inférieur ou égal à", le: "inférieur ou égal à",
  neq: "différent de", approx: "environ égal à",
  ldots: "combien", dots: "combien", cdots: "combien",   // « 10^{\ldots} » : l'exposant qu'on cherche
  pi: "pi", infty: "l'infini", "%": "pour cent",
  left: "", right: "", ",": "", ";": "", ":": "", " ": "", "!": "", quad: "", qquad: "",
};

// Les signes qui se disent d'un mot, dans une formule et dans le texte.
const MOTS_DES_SIGNES = { "+": "plus", "-": "moins", "−": "moins", "×": "fois", "÷": "divisé par", "=": "égale", "<": "inférieur à", ">": "supérieur à" };

/*
  Une formule LaTeX, dite en mots.
  Reçoit : le LaTeX d'une formule (ce qu'il y a entre deux « $ » d'un énoncé).
  Renvoie : le texte à dire (« 3 sur 4 », « x au carré plus 1 »), ou null si la formule contient une
            commande qu'on ne sait pas dire : on la saute plutôt que de lire du code.
  Ce qu'on sait dire : les nombres, les lettres (les majuscules épelées : « A B » pour le vecteur AB),
  + − × ÷ = < >, les fractions, les puissances (« au carré », « au cube », « puissance n »), les
  racines, les vecteurs, les indices, \text{…} et les commandes de MOTS_DES_COMMANDES.
*/
export function formuleEnMots(latex) {
  // « 3{,}5 » est la virgule décimale du français, en LaTeX : on la remet dans le nombre.
  const s = String(latex).replace(/\{,\}/g, ",");
  let i = 0;

  // Lit jusqu'à « fin » (ou jusqu'au bout) et rend les mots, dans l'ordre.
  function lireJusqua(fin) {
    const mots = [];
    while (i < s.length && s[i] !== fin) mots.push(lireUnMorceau());
    if (fin !== null) {
      if (s[i] !== fin) throw new Error("accolade non fermée");
      i += 1;
    }
    return mots.filter((m) => m !== "").join(" ");
  }

  // L'argument d'une commande : un groupe entre accolades, ou un seul morceau.
  function lireUnArgument() {
    while (s[i] === " ") i += 1;
    if (s[i] === "{") { i += 1; return lireJusqua("}"); }
    if (i >= s.length) throw new Error("argument manquant");
    return lireUnMorceau();
  }

  function lireUnMorceau() {
    const c = s[i];
    if (/\s/.test(c)) { i += 1; return ""; }
    if (c === "{") { i += 1; return lireJusqua("}"); }
    if (c === "}") throw new Error("accolade en trop");
    if (c === "\\") {
      i += 1;
      // Le nom de la commande : des lettres, ou un seul signe (« \, », « \% »).
      const lettres = /^[a-zA-Z]+/.exec(s.slice(i));
      const nom = lettres ? lettres[0] : s[i] ?? "";
      i += nom.length || 1;
      if (nom === "frac" || nom === "dfrac" || nom === "tfrac") {
        const haut = lireUnArgument();
        return `${haut} sur ${lireUnArgument()}`;
      }
      if (nom === "sqrt") return `racine de ${lireUnArgument()}`;
      if (nom === "vec" || nom === "overrightarrow") return `vecteur ${lireUnArgument()}`;
      if (nom === "text" || nom === "mathrm" || nom === "textrm" || nom === "mathbf") return lireUnArgument();
      if (Object.hasOwn(MOTS_DES_COMMANDES, nom)) return MOTS_DES_COMMANDES[nom];
      throw new Error(`commande inconnue : ${nom}`);
    }
    if (c === "^") {
      i += 1;
      const exposant = lireUnArgument();
      if (exposant === "2") return "au carré";
      if (exposant === "3") return "au cube";
      return `puissance ${exposant}`;
    }
    if (c === "_") { i += 1; return lireUnArgument(); }
    if (Object.hasOwn(MOTS_DES_SIGNES, c)) { i += 1; return MOTS_DES_SIGNES[c]; }
    // Un nombre, d'un seul tenant (« 12 », « 3,5 »).
    const nombre = /^\d+(?:[.,]\d+)?/.exec(s.slice(i));
    if (nombre) { i += nombre[0].length; return nombre[0]; }
    // Des majuscules collées (« ABC », un triangle ; « AB », un segment) : épelées.
    const majuscules = /^[A-Z]+/.exec(s.slice(i));
    if (majuscules) { i += majuscules[0].length; return majuscules[0].split("").join(" "); }
    // Le reste (une lettre, une parenthèse, un point-virgule) se dit tel quel.
    i += 1;
    return c;
  }

  try {
    return lireJusqua(null).replace(/\s+/g, " ").trim();
  } catch {
    return null;
  }
}

/*
  L'énoncé tel qu'on le dit.
  Reçoit : un énoncé, du texte avec des formules LaTeX entre « $ » (comme dans la séance).
  Renvoie : le texte à lire à voix haute : les formules en mots, les signes du texte en mots
            (« 34 − 12 » se dit « 34 moins 12 »), une formule qu'on ne sait pas dire sautée.
*/
export function texteALire(enonce) {
  if (typeof enonce !== "string") return "";
  return enonce
    .split("$")
    .map((morceau, rang) => {
      if (rang % 2 === 1) return formuleEnMots(morceau) ?? "";
      return morceau.replace(/[×÷−=]/g, (signe) => ` ${MOTS_DES_SIGNES[signe]} `);
    })
    .join(" ")
    .replace(/\s+/g, " ")
    .replace(/\s+([.,])/g, "$1")   // pas d'espace avant un point ou une virgule (on la garde avant « ? »)
    .trim();
}

// ── Le lecteur ───────────────────────────────────────────────────────────────

/*
  Les voix de l'appareil qu'on accepte : toutes, sauf celles qui passent par le réseau.
  Reçoit : la synthèse vocale (ou rien). Renvoie : une liste de voix, peut-être vide.
*/
function voixDeLAppareil(synthese) {
  let toutes;
  try {
    toutes = synthese?.getVoices?.() ?? [];
  } catch {
    return [];
  }
  return Array.from(toutes).filter((v) => v && v.localService !== false);
}

/*
  La voix française de l'appareil, s'il en a une.
  Reçoit : une liste de voix. Renvoie : celle en « fr-FR », sinon la première en « fr-… »
  (« fr-CA », « fr_BE » sur certains Android), sinon null (le système choisit, avec lang = fr-FR).
*/
export function choisirLaVoix(voix) {
  const langue = (v) => String(v.lang ?? "").replace("_", "-").toLowerCase();
  return voix.find((v) => langue(v) === "fr-fr") ?? voix.find((v) => langue(v).startsWith("fr")) ?? null;
}

/*
  Fabrique un lecteur.
  Reçoit : l'environnement où trouver speechSynthesis et SpeechSynthesisUtterance (la fenêtre, ou un
           faux dans les essais).
  Renvoie : { lire, arreter, disponible, surveillerLesVoix } :
    disponible()           vrai si l'appareil sait parler et a au moins une voix (sans réseau) ;
    lire(texte, aLaFin)    arrête la lecture en cours, puis lit le texte. aLaFin est appelée une fois,
                           quand la lecture se termine, échoue ou est arrêtée (pour remettre le 🔊).
                           Renvoie true si la lecture a commencé ;
    arreter()              coupe la lecture en cours (s'il y en a une) ;
    surveillerLesVoix(f)   appelle f quand la liste des voix change : elles arrivent parfois après
                           l'ouverture de la page. Renvoie la fonction qui arrête d'écouter.
*/
export function creerLaVoix(environnement) {
  const synthese = environnement?.speechSynthesis ?? null;
  const Enonce = environnement?.SpeechSynthesisUtterance ?? null;
  // La lecture en cours : sa fonction de fin, ou null. Une seule à la fois.
  let enCours = null;

  function disponible() {
    return synthese !== null && typeof Enonce === "function" && voixDeLAppareil(synthese).length > 0;
  }

  function arreter() {
    const fin = enCours;
    enCours = null;
    // Chrome perd parfois une lecture lancée juste après un cancel() à vide : on ne coupe que s'il parle.
    try {
      if (synthese && (synthese.speaking || synthese.pending)) synthese.cancel();
    } catch {
      // Rien à couper.
    }
    // Le navigateur ne dit pas toujours qu'une lecture coupée est finie : on le dit nous-mêmes.
    fin?.();
  }

  function lire(texte, aLaFin = () => {}) {
    if (typeof texte !== "string" || texte.trim() === "" || !disponible()) return false;
    arreter();
    const enonce = new Enonce(texte);
    const voix = choisirLaVoix(voixDeLAppareil(synthese));
    enonce.lang = voix?.lang ?? "fr-FR";
    if (voix) enonce.voice = voix;
    enonce.rate = VITESSE;
    // La fin, une seule fois, quelle qu'en soit la cause (fin, erreur, arrêt).
    let finie = false;
    const fin = () => {
      if (finie) return;
      finie = true;
      if (enCours === fin) enCours = null;
      aLaFin();
    };
    enonce.onend = fin;
    enonce.onerror = fin;
    enCours = fin;
    try {
      synthese.speak(enonce);
    } catch {
      fin();
      return false;
    }
    return true;
  }

  function surveillerLesVoix(rappel) {
    if (!synthese?.addEventListener) return () => {};
    const ecouter = () => rappel();
    synthese.addEventListener("voiceschanged", ecouter);
    return () => synthese.removeEventListener("voiceschanged", ecouter);
  }

  return { lire, arreter, disponible, surveillerLesVoix };
}

// Le lecteur du jeu, branché sur la fenêtre (rien hors d'un navigateur : il n'est alors jamais disponible).
const lecteur = creerLaVoix(typeof window === "undefined" ? null : window);
export const { lire, arreter, disponible, surveillerLesVoix } = lecteur;
