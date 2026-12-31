/*
  L'ÉTABLI DES MODÈLES : ÉCRIRE LES NOMBRES
  =========================================
  Les façons d'écrire un nombre que les trois établis partagent. Elles viennent des trois pages
  prototypes de claude.ai (31/12/2026), où chacune avait sa copie.

  UNE GRANDEUR SANS UNITÉ, CE N'EST PAS DE LA PHYSIQUE (règle de Jérôme) : toute fonction d'ici
  qui écrit une grandeur écrit aussi son unité. « fr » seule n'écrit qu'un nombre : qui s'en sert
  ajoute l'unité dans la même phrase.

  Module pur : il n'importe rien.
*/

/**
  Un nombre à la française.
  Reçoit : le nombre, et le nombre de chiffres après la virgule (0 par défaut).
  Renvoie : « 42 356,7 ».
*/
export const fr = (x, n = 0) => x.toLocaleString("fr-FR", { minimumFractionDigits: n, maximumFractionDigits: n });

/**
  Une longueur, en kilomètres.
  Reçoit : des mètres.
  Renvoie : « 42,4 km » sous 100 km, « 961 km » au-delà.
*/
export const enKm = (m) => { const k = m / 1000; return fr(k, k < 100 ? 1 : 0) + " km"; };

/**
  Une durée, dans l'unité qui se lit le mieux.
  Reçoit : des secondes.
  Renvoie : « 42,4 s », « 4 min 46 s » ou « 1 h 33 min ».
*/
export function enDuree(s) {
  if (s < 120) return fr(s, 1) + " s";
  if (s < 3600) return Math.floor(s / 60) + " min " + fr(Math.floor(s % 60)) + " s";
  return Math.floor(s / 3600) + " h " + Math.floor((s % 3600) / 60) + " min";
}

const EXPOSANTS = { "-": "⁻", 0: "⁰", 1: "¹", 2: "²", 3: "³", 4: "⁴", 5: "⁵", 6: "⁶", 7: "⁷", 8: "⁸", 9: "⁹" };

/**
  Un nombre très grand ou très petit.
  Reçoit : le nombre, et le nombre de chiffres après la virgule (2 par défaut).
  Renvoie : « 5,19 × 10¹⁰ ». Zéro s'écrit « 0 ».
*/
export function puissance(x, n = 2) {
  if (x === 0) return "0";
  const e = Math.floor(Math.log10(Math.abs(x)));
  return fr(x / Math.pow(10, e), n) + " × 10" + String(e).split("").map((c) => EXPOSANTS[c]).join("");
}

/**
  Un écart relatif minuscule, dit en mots.
  Reçoit : l'écart (un rapport, sans unité), et les chiffres à garder s'il faut l'écrire.
  Renvoie : « moins d'un milliardième », « moins d'un millionième », ou le nombre.
*/
export const petitEcart = (x, n = 2) => x < 1e-9 ? "moins d'un milliardième" : x < 1e-6 ? "moins d'un millionième" : puissance(x, n);

/**
  Un rapport, en pour cent.
  Reçoit : le rapport (0,0076 pour 0,76 %), et le nombre de chiffres après la virgule ;
           sans ce nombre : deux chiffres sous 10 %, aucun au-delà.
  Renvoie : « 0,76 % », avec une espace insécable avant le signe.
*/
export const pourCent = (x, n = null) => fr(100 * x, n === null ? (x < 0.1 ? 2 : 0) : n) + "\u00a0%";

/**
  Une grandeur avec son unité, pour les lectures.
  Reçoit : la valeur et son unité.
  Renvoie : { valeur, unite }. L'essai des unités refuse tout nombre qui n'est pas rangé ainsi.
*/
export const grandeur = (valeur, unite) => ({ valeur, unite });
