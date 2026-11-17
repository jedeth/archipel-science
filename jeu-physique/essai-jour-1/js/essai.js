/*
  COMPORTEMENT DE L'ÉCRAN D'ESSAI
  ===============================
  Ce fichier est écrit en JavaScript simple, sans aucune bibliothèque d'aide.
  Il fait cinq choses, dans l'ordre des blocs de la page :
    A. charger Giac et dire quand il est prêt ;
    B. envoyer un calcul à Giac et dessiner la réponse avec KaTeX ;
    C. essayer trois calculs avec des unités ;
    D. rendre touchables les symboles d'une formule ;
    E. afficher les durées mesurées.

  Vocabulaire utile pour lire ce fichier :
    - une VARIABLE est une boîte nommée qui contient une valeur
      ("const" : la boîte ne changera pas de contenu ; "let" : elle pourra en changer) ;
    - une FONCTION est une suite d'instructions à laquelle on donne un nom,
      pour pouvoir la lancer plus tard, autant de fois qu'on veut ;
    - "document" représente la page affichée ; document.getElementById("nom")
      rend l'élément de la page dont l'attribut id vaut "nom".

  ÉTAT DE CE FICHIER (17 novembre 2026) : la partie qui charge Giac suit l'esquisse
  de la consigne. Elle n'a PAS encore été confrontée aux vrais fichiers de Giac
  (voir la fonction chargerGiac). Tout ce qui est incertain est signalé par "À VÉRIFIER".
*/

// "use strict" demande au navigateur d'être sévère : il signalera par exemple
// une variable utilisée sans avoir été déclarée, au lieu de se taire.
"use strict";

// ---------------------------------------------------------------------------
// RÉGLAGES
// ---------------------------------------------------------------------------

// L'adresse du fichier JavaScript de Giac, relative à index.html.
// À VÉRIFIER : le nom exact sera confirmé en lisant l'archive officielle.
const FICHIER_GIAC = "vendor/giac/giacwasm.js";

// Les deux noms possibles de la porte d'entrée de Giac.
// Les exemples récents utilisent "caseval" ; d'anciens exemples utilisent le nom
// interne, illisible, que le compilateur C++ fabrique pour la même fonction.
// À VÉRIFIER : lequel des deux cette version propose.
const NOMS_POSSIBLES_DE_CASEVAL = ["caseval", "_ZN4giac7casevalEPKc"];

// Les options données à KaTeX chaque fois qu'on lui fait dessiner une formule.
const OPTIONS_KATEX = {
  trust: true,         // autorise les commandes \html..., refusées par défaut par sécurité
  strict: false,       // accepte ces commandes, qui ne font pas partie du LaTeX standard
  throwOnError: false  // en cas d'erreur, affiche le texte en rouge au lieu d'arrêter le programme
};

// ---------------------------------------------------------------------------
// MÉMOIRE DU PROGRAMME
// ---------------------------------------------------------------------------

// La fonction qui parle à Giac. Elle vaut "null" (rien) tant que Giac n'est pas prêt.
let caseval = null;

// Les durées mesurées, en millisecondes. "null" veut dire "pas encore mesuré".
const mesures = {
  chargementGiac: null,   // du début du chargement jusqu'à "Giac prêt"
  nomDeCaseval: null,     // lequel des deux noms a été trouvé
  premierCalcul: null,    // durée du tout premier appel à Giac
  deuxiemeCalcul: null    // durée du deuxième appel
};

// Le nombre d'appels déjà faits à Giac (pour reconnaître le premier et le deuxième).
let nombreDAppels = 0;

// L'instant où l'on a commencé à charger Giac.
let instantDebutChargement = 0;

// ---------------------------------------------------------------------------
// PETITS OUTILS
// ---------------------------------------------------------------------------

// Écrit un message dans un élément de la page, avec une couleur éventuelle.
//   idElement : le nom (id) de l'élément ;
//   texte     : le message à afficher ;
//   classe    : "ok" (vert), "erreur" (rouge) ou "" (couleur normale).
function ecrire(idElement, texte, classe) {
  const element = document.getElementById(idElement);
  element.textContent = texte;
  element.className = classe;
}

// Arrondit une durée en millisecondes à l'unité, et ajoute " ms".
// Si la durée n'a pas encore été mesurée, rend un tiret.
function enMillisecondes(duree) {
  if (duree === null) { return "—"; }
  return Math.round(duree) + " ms";
}

// Giac rend parfois le LaTeX entouré de guillemets : "\frac{1}{2}".
// Cette fonction les retire s'ils sont présents, et rend le texte nettoyé.
function retirerLesGuillemets(texte) {
  if (texte.length >= 2 && texte.startsWith('"') && texte.endsWith('"')) {
    return texte.slice(1, -1);   // du 2e caractère à l'avant-dernier
  }
  return texte;
}

// ---------------------------------------------------------------------------
// BLOC E : AFFICHER LES MESURES
// ---------------------------------------------------------------------------

// Réécrit le bloc E avec les valeurs actuelles de la boîte "mesures".
// On l'appelle chaque fois qu'une mesure change.
function afficherLesMesures() {
  const lignes = [
    "Chargement de Giac : " + enMillisecondes(mesures.chargementGiac),
    "Porte d'entrée     : " + (mesures.nomDeCaseval === null ? "—" : mesures.nomDeCaseval),
    "Premier calcul     : " + enMillisecondes(mesures.premierCalcul),
    "Deuxième calcul    : " + enMillisecondes(mesures.deuxiemeCalcul)
  ];
  // join("\n") colle les lignes en un seul texte, séparées par des retours à la ligne.
  document.getElementById("mesures").textContent = lignes.join("\n");
}

// ---------------------------------------------------------------------------
// APPELER GIAC EN CHRONOMÉTRANT
// ---------------------------------------------------------------------------

// Envoie une commande (un texte) à Giac et rend sa réponse (un texte).
// Au passage, mesure la durée des deux premiers appels.
// Si Giac plante, on rend un texte qui commence par "ERREUR JavaScript".
function demanderAGiac(commande) {
  // performance.now() donne l'heure en millisecondes, avec une grande précision.
  const debut = performance.now();
  let reponse;
  // "try ... catch" : on ESSAIE les instructions du premier bloc ; si l'une d'elles
  // échoue, on passe au second bloc au lieu d'arrêter tout le programme.
  try {
    reponse = caseval(commande);
  } catch (erreur) {
    reponse = "ERREUR JavaScript : " + erreur;
  }
  const duree = performance.now() - debut;

  nombreDAppels = nombreDAppels + 1;
  if (nombreDAppels === 1) { mesures.premierCalcul = duree; }
  if (nombreDAppels === 2) { mesures.deuxiemeCalcul = duree; }
  afficherLesMesures();

  return reponse;
}

// ---------------------------------------------------------------------------
// BLOC A : CHARGER GIAC
// ---------------------------------------------------------------------------

// Appelée quand Giac annonce qu'il est prêt à calculer.
function giacEstPret() {
  mesures.chargementGiac = performance.now() - instantDebutChargement;

  // On cherche la porte d'entrée de Giac sous ses deux noms possibles.
  // Emscripten (l'outil qui a transformé Giac en WebAssembly) range chaque fonction
  // exportée dans l'objet Module, sous son nom précédé d'un tiret bas : Module._caseval.
  for (const nom of NOMS_POSSIBLES_DE_CASEVAL) {
    if (typeof window.Module["_" + nom] === "function") {
      // cwrap fabrique une fonction JavaScript ordinaire à partir de la fonction de Giac :
      // on lui donne un texte ("string"), elle rend un texte ("string").
      caseval = window.Module.cwrap(nom, "string", ["string"]);
      mesures.nomDeCaseval = nom;
      break;   // on a trouvé : inutile d'essayer le nom suivant
    }
  }

  if (caseval === null) {
    ecrire("etat-giac", "Giac : chargé, mais la fonction caseval est introuvable", "erreur");
    afficherLesMesures();
    return;   // on s'arrête là : les boutons restent grisés
  }

  ecrire("etat-giac", "Giac prêt en " + enMillisecondes(mesures.chargementGiac), "ok");
  afficherLesMesures();

  // On dégrise tous les boutons qui avaient besoin de Giac.
  // querySelectorAll rend la liste de tous les éléments de classe "besoin-giac".
  for (const bouton of document.querySelectorAll(".besoin-giac")) {
    bouton.disabled = false;
  }
}

// Lance le chargement de Giac.
function chargerGiac() {
  ecrire("etat-giac", "Giac : chargement…", "");
  instantDebutChargement = performance.now();

  // Le fichier de Giac, en démarrant, lit un objet nommé "Module" s'il existe déjà.
  // On y dépose nos consignes AVANT de charger le fichier.
  window.Module = {
    // Giac appellera cette fonction quand il sera prêt.
    onRuntimeInitialized: giacEstPret,
    // Ce que Giac voudrait écrire dans une console, on l'envoie dans celle du navigateur
    // (visible depuis l'ordinateur avec chrome://inspect).
    print: function (texte) { console.log("[giac] " + texte); },
    printErr: function (texte) { console.warn("[giac] " + texte); }
  };

  // On fabrique une balise <script> et on l'ajoute à la page : c'est la façon
  // de charger un fichier JavaScript "plus tard", au moment où on le décide.
  const balise = document.createElement("script");
  balise.src = FICHIER_GIAC;

  // Si le fichier est introuvable ou illisible, on le dit clairement.
  balise.onerror = function () {
    ecrire("etat-giac", "Giac : ÉCHEC, impossible de charger " + FICHIER_GIAC, "erreur");
  };

  document.body.appendChild(balise);
}

// Si une erreur survient n'importe où dans la page (par exemple pendant le démarrage
// de Giac), on l'affiche dans le bloc A au lieu de la laisser passer inaperçue.
window.addEventListener("error", function (evenement) {
  if (caseval === null) {
    ecrire("etat-giac", "Giac : ÉCHEC — " + evenement.message, "erreur");
  }
});

// ---------------------------------------------------------------------------
// BLOC B : UN CALCUL
// ---------------------------------------------------------------------------

function calculer() {
  // .value est le texte actuellement écrit dans le champ ; trim() retire les espaces autour.
  const commande = document.getElementById("champ-calcul").value.trim();

  // 1. La réponse brute, telle que Giac l'écrit.
  const brut = demanderAGiac(commande);
  document.getElementById("calcul-brut").textContent = brut;

  // 2. La même commande, enveloppée dans latex( ) : Giac rend alors du code LaTeX.
  const latex = retirerLesGuillemets(demanderAGiac("latex(" + commande + ")"));
  document.getElementById("calcul-latex").textContent = latex;

  // 3. KaTeX dessine ce code LaTeX dans la boîte prévue.
  katex.render(latex, document.getElementById("calcul-katex"), OPTIONS_KATEX);
}

document.getElementById("bouton-calculer").addEventListener("click", calculer);

// ---------------------------------------------------------------------------
// BLOC C : LES UNITÉS
// ---------------------------------------------------------------------------

// Les réponses déjà obtenues, pour les afficher l'une sous l'autre.
const reponsesUnites = [];

// Appelée quand on touche l'un des trois boutons d'unités.
function essayerUneUnite(evenement) {
  // evenement.currentTarget est le bouton sur lequel on a appuyé ;
  // .dataset.commande lit son attribut data-commande.
  const commande = evenement.currentTarget.dataset.commande;
  const reponse = demanderAGiac(commande);
  // On note la commande et la réponse EXACTE, sans la retoucher.
  reponsesUnites.push(commande + "  →  " + reponse);
  document.getElementById("unites-reponses").textContent = reponsesUnites.join("\n");
}

for (const bouton of document.querySelectorAll(".bouton-unite")) {
  bouton.addEventListener("click", essayerUneUnite);
}

// ---------------------------------------------------------------------------
// BLOC D : TOUCHER UN SYMBOLE
// ---------------------------------------------------------------------------

function preparerLaFormuleTouchable() {
  // Le texte LaTeX à afficher. Chaque symbole est enveloppé dans \htmlData{noeud=...}{...} :
  // KaTeX fabriquera pour lui une balise <span data-noeud="..."> que l'on retrouvera au toucher.
  // Attention : dans une chaîne JavaScript, la barre oblique inverse s'écrit en double (\\).
  const formule = "\\htmlData{noeud=F}{F} = \\htmlData{noeud=k}{k}\\,\\htmlData{noeud=x}{x}";

  // On récupère dans la page la boîte où la formule doit apparaître.
  const boite = document.getElementById("formule");

  // On demande à KaTeX de dessiner la formule dans cette boîte.
  katex.render(formule, boite, OPTIONS_KATEX);

  // On écoute les touchers (ou les clics) n'importe où dans la boîte.
  boite.addEventListener("click", function (evenement) {
    // On remonte depuis l'élément touché jusqu'au premier parent qui porte l'étiquette data-noeud.
    const morceau = evenement.target.closest("[data-noeud]");
    // Si le doigt est tombé à côté d'un symbole étiqueté, on ne fait rien.
    if (morceau === null) { return; }

    // On retire la mise en évidence du symbole touché précédemment, puis on marque le nouveau.
    for (const ancien of boite.querySelectorAll(".choisi")) {
      ancien.classList.remove("choisi");
    }
    morceau.classList.add("choisi");

    // On mesure la zone sensible du symbole, en pixels de la page,
    // pour juger si elle est assez grande pour un doigt (repère d'Android : 48 sur 48).
    const zone = morceau.getBoundingClientRect();
    const taille = Math.round(zone.width) + " × " + Math.round(zone.height) + " px";

    // On affiche le nom du nœud touché, lu dans l'étiquette.
    document.getElementById("touche").textContent =
      "Tu as touché : " + morceau.dataset.noeud + "   (zone sensible : " + taille + ")";
  });
}

// ---------------------------------------------------------------------------
// DÉMARRAGE
// ---------------------------------------------------------------------------

// KaTeX a-t-il bien été chargé par la balise <script> de index.html ?
if (typeof katex === "undefined") {
  ecrire("etat-katex", "KaTeX : ÉCHEC, katex.min.js n'a pas été chargé", "erreur");
} else {
  ecrire("etat-katex", "KaTeX prêt (version " + katex.version + ")", "ok");
  preparerLaFormuleTouchable();
}

afficherLesMesures();

// On charge Giac APRÈS le premier affichage, pour que l'écran ne reste pas blanc.
// requestAnimationFrame demande au navigateur : "préviens-moi juste avant ton prochain dessin".
// On attend deux dessins de suite : après le premier, la page est réellement à l'écran.
requestAnimationFrame(function () {
  requestAnimationFrame(chargerGiac);
});
