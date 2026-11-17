/*
  PARLER À GIAC
  =============
  Giac est le moteur de calcul formel de Xcas (B. Parisse et R. De Graeve, Institut Fourier),
  sous licence GPL3. Il est embarqué dans l'application sous la forme d'un seul gros fichier,
  public/vendor/giac/giacwasm.js (19 Mo), qui contient Giac compilé en WebAssembly.

  JavaScript n'échange avec Giac que du texte : on lui envoie une commande ("12.4_cm-8.2_cm"),
  il rend une réponse ("4.2_(cm)").

  Ce fichier reprend la méthode validée le jour 1 sur le téléphone (essai-jour-1/js/essai.js) :
    - on charge Giac APRÈS le premier affichage, parce que le fichier est gros ;
    - on prépare un objet "Module" que Giac lit en démarrant ;
    - la porte d'entrée de Giac s'appelle "caseval".
*/

// L'adresse du fichier de Giac, relative à la page index.html.
const FICHIER_GIAC = "vendor/giac/giacwasm.js";

// La fonction qui parle à Giac. "null" (rien) tant que Giac n'est pas prêt.
let caseval = null;

// La "promesse" du chargement. Une promesse représente un travail en cours, dont le
// résultat arrivera plus tard. On la garde pour ne charger Giac qu'une seule fois,
// même si plusieurs parties du programme le demandent.
let promesseDeChargement = null;

// Ce qu'on sait du chargement, pour l'afficher discrètement en bas de l'écran.
export const etatDeGiac = {
  pret: false,
  dureeEnMs: null,
  erreur: null
};

// Charge Giac. Rend une promesse, tenue quand Giac est prêt à calculer.
export function chargerGiac() {
  // Si le chargement a déjà été lancé, on rend la même promesse.
  if (promesseDeChargement !== null) {
    return promesseDeChargement;
  }

  promesseDeChargement = new Promise(function (tenir, rompre) {
    const debut = performance.now();

    // Giac, en démarrant, lit un objet nommé "Module" s'il existe déjà :
    // on y dépose nos consignes AVANT de charger le fichier.
    window.Module = {
      // Giac appellera cette fonction quand il sera prêt.
      onRuntimeInitialized: function () {
        // cwrap fabrique une fonction JavaScript ordinaire à partir de la fonction de Giac :
        // on lui donne un texte ("string"), elle rend un texte ("string").
        caseval = window.Module.cwrap("caseval", "string", ["string"]);
        etatDeGiac.pret = true;
        etatDeGiac.dureeEnMs = Math.round(performance.now() - debut);
        tenir();
      },
      // Ce que Giac voudrait écrire dans une console, on l'envoie dans celle du navigateur.
      print: function (texte) { console.log("[giac] " + texte); },
      printErr: function (texte) { console.warn("[giac] " + texte); }
    };

    // On fabrique une balise <script> et on l'ajoute à la page : c'est la façon
    // de charger un fichier JavaScript au moment où on le décide.
    const balise = document.createElement("script");
    balise.src = FICHIER_GIAC;
    balise.onerror = function () {
      etatDeGiac.erreur = "Impossible de charger " + FICHIER_GIAC;
      rompre(new Error(etatDeGiac.erreur));
    };
    document.body.appendChild(balise);
  });

  return promesseDeChargement;
}

// Envoie une commande à Giac et rend sa réponse, telle quelle.
// "async" : cette fonction attend (await) que Giac soit chargé avant de l'appeler.
export async function demanderAGiac(commande) {
  await chargerGiac();
  return caseval(commande);
}

// Découpe une réponse de Giac du type "4.2_(cm)" ou "42_mm" en un nombre et une unité.
// Rend un objet { nombre: 4.2, unite: "cm" }.
// Lève une erreur si la réponse n'a pas cette forme (par exemple un message d'erreur de Giac).
//
// Formes relevées le 17 novembre 2026 avec giac 1.9.0 :
//   "12.4_cm-8.2_cm"  →  "4.2_(cm)"       "124_mm-82_mm"  →  "42_mm"
//   "8.2_cm-12.4_cm"  →  "-4.2_(cm)"      "1_m+1_s"       →  "GIAC_ERROR: Incompatible units…"
export function lireReponseAvecUnite(reponse) {
  const texte = reponse.trim();

  if (texte.startsWith("GIAC_ERROR")) {
    throw new Error("Giac refuse le calcul : " + texte);
  }

  // Le tiret bas sépare le nombre de l'unité. indexOf rend sa position, ou -1 s'il est absent.
  const position = texte.indexOf("_");
  if (position === -1) {
    throw new Error("Réponse de Giac sans unité : " + texte);
  }

  const nombre = Number(texte.slice(0, position));
  let unite = texte.slice(position + 1);

  // Giac entoure parfois l'unité de parenthèses : on les retire.
  if (unite.startsWith("(") && unite.endsWith(")")) {
    unite = unite.slice(1, -1);
  }

  // Number("abc") rend NaN (« pas un nombre ») : on vérifie que la conversion a réussi.
  if (Number.isNaN(nombre) || unite === "") {
    throw new Error("Réponse de Giac illisible : " + texte);
  }

  return { nombre: nombre, unite: unite };
}

// Écrit une valeur comme Giac l'attend : 16.9 cm devient "16.9_cm".
// toFixed fixe le nombre de chiffres après la virgule, pour ne pas envoyer
// à Giac des écritures comme 16.900000000000002.
export function enEcritureGiac(valeur) {
  return valeur.nombre.toFixed(valeur.decimales) + "_" + valeur.unite;
}

// Fait faire à Giac une opération entre deux valeurs qui portent des unités.
//   operateur : "+" ou "-".
// Rend { nombre, unite }. C'est Giac qui vérifie que les unités sont compatibles :
// il refusera d'ajouter des centimètres à des grammes.
export async function calculerAvecUnites(valeurA, operateur, valeurB) {
  const commande = enEcritureGiac(valeurA) + operateur + enEcritureGiac(valeurB);
  const reponse = await demanderAGiac(commande);
  return lireReponseAvecUnite(reponse);
}
