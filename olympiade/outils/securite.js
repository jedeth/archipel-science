// outils/securite.js — le second facteur : TOTP, codes, signatures de cookie.
//
// Rôle : tout ce que la connexion à deux étapes a besoin de calculer, en
// fonctions pures, sans dépendance (node:crypto seulement) :
//   · base32 (RFC 4648) : la forme sous laquelle les applications
//     d'authentification lisent un secret ;
//   · HOTP (RFC 4226) et TOTP (RFC 6238) : le code à six chiffres qui change
//     toutes les trente secondes, calculé par HMAC-SHA1 du compteur de temps ;
//   · les codes de secours et le code d'autorisation d'un appareil, leur
//     hachage, leur comparaison en temps constant ;
//   · la signature du cookie d'appareil (HMAC-SHA256) et sa relecture ;
//   · un nom lisible d'appareil depuis le User-Agent (« Android · Chrome »).
// Le serveur et outils/compte.js l'importent ; les tests le vérifient sur les
// vecteurs des RFC. À lire avant serveur.js.

import { createHmac, createHash, randomBytes, randomInt, timingSafeEqual } from 'node:crypto';

const ALPHABET_BASE32 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
/** La durée d'un pas TOTP, en secondes, et le nombre de chiffres : les valeurs que toutes les applications attendent. */
const PAS_SECONDES = 30;
const CHIFFRES = 6;
/** Le nom sous lequel l'application d'authentification range le compte. */
const EMETTEUR = 'Algèbre';

// ── Base32 ───────────────────────────────────────────────────────────────────

/**
 * Encode des octets en base32 (RFC 4648), sans le remplissage « = » : les
 * applications n'en veulent pas.
 * Reçoit : un Buffer. Renvoie : une chaîne de A-Z et 2-7.
 * On lit les octets bit à bit : chaque groupe de cinq bits donne un caractère.
 */
export function encoderBase32(octets) {
  let bits = 0;
  let valeur = 0;
  let sortie = '';
  for (const octet of octets) {
    valeur = (valeur << 8) | octet;
    bits += 8;
    while (bits >= 5) {
      sortie += ALPHABET_BASE32[(valeur >>> (bits - 5)) & 31];
      bits -= 5;
    }
  }
  if (bits > 0) sortie += ALPHABET_BASE32[(valeur << (5 - bits)) & 31];
  return sortie;
}

/**
 * Décode une chaîne base32 en octets. Tolère les minuscules, les espaces et
 * le « = » final : ce que l'humain a pu taper ou copier.
 * Reçoit : une chaîne. Renvoie : un Buffer. Lève sur un caractère inconnu.
 */
export function decoderBase32(texte) {
  const propre = String(texte).toUpperCase().replace(/[\s=]/g, '');
  let bits = 0;
  let valeur = 0;
  const sortie = [];
  for (const caractere of propre) {
    const index = ALPHABET_BASE32.indexOf(caractere);
    if (index === -1) throw new Error(`Caractère base32 inconnu : ${caractere}`);
    valeur = (valeur << 5) | index;
    bits += 5;
    if (bits >= 8) {
      sortie.push((valeur >>> (bits - 8)) & 255);
      bits -= 8;
    }
  }
  return Buffer.from(sortie);
}

/** Un secret TOTP neuf : vingt octets aléatoires (la taille de la RFC), en base32. */
export function genererSecret() {
  return encoderBase32(randomBytes(20));
}

// ── HOTP et TOTP ─────────────────────────────────────────────────────────────

/**
 * HOTP (RFC 4226) : le code à six chiffres d'un compteur.
 * Reçoit : le secret (Buffer) et le compteur (entier).
 * Renvoie : une chaîne de six chiffres, avec ses zéros de tête.
 * Le compteur s'écrit sur huit octets, poids fort en premier ; on prend le
 * HMAC-SHA1, puis quatre octets à l'endroit que dit le dernier demi-octet
 * (la « troncature dynamique »), modulo 10⁶.
 */
export function hotp(secret, compteur) {
  const tampon = Buffer.alloc(8);
  tampon.writeBigUInt64BE(BigInt(compteur));
  const empreinte = createHmac('sha1', secret).update(tampon).digest();
  const decalage = empreinte[empreinte.length - 1] & 15;
  const nombre = ((empreinte[decalage] & 127) << 24) | (empreinte[decalage + 1] << 16) | (empreinte[decalage + 2] << 8) | empreinte[decalage + 3];
  return String(nombre % 10 ** CHIFFRES).padStart(CHIFFRES, '0');
}

/** Le pas de temps TOTP d'un instant : le nombre de tranches de trente secondes depuis 1970. */
function pasDe(instantMs) {
  return Math.floor(instantMs / 1000 / PAS_SECONDES);
}

/**
 * TOTP (RFC 6238) : le code de l'instant donné.
 * Reçoit : le secret en base32 et l'instant en millisecondes (Date.now() par défaut).
 * Renvoie : six chiffres.
 */
export function totp(secretBase32, instantMs = Date.now()) {
  return hotp(decoderBase32(secretBase32), pasDe(instantMs));
}

/**
 * Vérifie un code TOTP tapé par l'humain.
 * Reçoit : le secret en base32, le code (chaîne), et
 *   { maintenant (ms), dernierPas (le dernier pas accepté, pour interdire le
 *     rejeu), fenetre (pas acceptés de chaque côté, 1 par défaut : l'horloge
 *     du téléphone peut avoir trente secondes d'écart) }.
 * Renvoie : { ok: true, pas } — le pas accepté, à mémoriser comme dernierPas —
 *           ou { ok: false }.
 * Un pas déjà accepté, ou plus ancien que le dernier accepté, est refusé :
 * un code intercepté ne sert pas deux fois. Comparaison en temps constant.
 */
export function verifierTotp(secretBase32, code, { maintenant = Date.now(), dernierPas = 0, fenetre = 1 } = {}) {
  if (typeof code !== 'string' || !/^\d{6}$/.test(code)) return { ok: false };
  const secret = decoderBase32(secretBase32);
  const centre = pasDe(maintenant);
  for (let pas = centre - fenetre; pas <= centre + fenetre; pas++) {
    if (pas <= dernierPas) continue;
    if (codesEgaux(hotp(secret, pas), code)) return { ok: true, pas };
  }
  return { ok: false };
}

/**
 * Le lien otpauth:// qu'une application d'authentification sait lire (ou
 * qu'on tape à la main : le secret seul suffit).
 * Reçoit : le secret en base32 et l'identifiant du compte. Renvoie : une URL.
 */
export function lienOtpauth(secretBase32, identifiant, emetteur = EMETTEUR) {
  // Le « : » de l'étiquette reste en clair : c'est lui qui sépare l'émetteur du compte.
  const etiquette = `${encodeURIComponent(emetteur)}:${encodeURIComponent(identifiant)}`;
  return `otpauth://totp/${etiquette}?secret=${secretBase32}&issuer=${encodeURIComponent(emetteur)}&algorithm=SHA1&digits=${CHIFFRES}&period=${PAS_SECONDES}`;
}

// ── Codes ────────────────────────────────────────────────────────────────────

const ALPHABET_SECOURS = 'abcdefghjkmnpqrstuvwxyz23456789'; // sans i, l, o, 0, 1 : rien qui se confonde à la lecture

/** Un morceau de code de secours : quatre caractères lisibles, au hasard. */
function morceau() {
  let s = '';
  for (let i = 0; i < 4; i++) s += ALPHABET_SECOURS[randomInt(ALPHABET_SECOURS.length)];
  return s;
}

/**
 * Des codes de secours, à imprimer une fois : « xxxx-xxxx ». Chacun ne sert
 * qu'une fois ; le serveur n'en garde que le hachage bcrypt.
 * Reçoit : le nombre (8 par défaut). Renvoie : une liste de chaînes distinctes.
 */
export function genererCodesSecours(nombre = 8) {
  const codes = new Set();
  while (codes.size < nombre) codes.add(`${morceau()}-${morceau()}`);
  return [...codes];
}

/** Le code d'autorisation d'un nouvel appareil : six chiffres, au hasard. */
export function genererCodeAutorisation() {
  return String(randomInt(10 ** CHIFFRES)).padStart(CHIFFRES, '0');
}

/**
 * Hache un code court avec un poivre (le secret du serveur) : le fichier ne
 * garde pas le code, et sans le poivre un hachage ne se retrouve pas par
 * essais. (Pas bcrypt : l'espace est petit, mais l'expiration et les cinq
 * essais bornent l'attaque, et un parent génère des codes souvent.)
 * Reçoit : le code et le poivre. Renvoie : soixante-quatre caractères hexadécimaux.
 */
export function hacherCode(code, poivre) {
  return createHash('sha256').update(`${poivre}:${code}`).digest('hex');
}

/**
 * Compare deux chaînes en temps constant : le temps de réponse ne dit pas
 * combien de caractères coïncident. Deux longueurs différentes : faux.
 */
export function codesEgaux(a, b) {
  const ta = Buffer.from(String(a));
  const tb = Buffer.from(String(b));
  if (ta.length !== tb.length) return false;
  return timingSafeEqual(ta, tb);
}

// ── Le cookie d'appareil ─────────────────────────────────────────────────────

/** L'identifiant d'un appareil : seize octets aléatoires, en hexadécimal. */
export function genererIdAppareil() {
  return randomBytes(16).toString('hex');
}

/** La clé de signature des cookies d'appareil, dérivée du secret de session : un autre secret pour un autre usage. */
function cleAppareil(secret) {
  return createHash('sha256').update(`appareil:${secret}`).digest();
}

/**
 * La valeur du cookie d'appareil : « id.signature », la signature étant le
 * HMAC-SHA256 de l'id. Sans la clé, on ne fabrique pas un cookie valable.
 * Reçoit : l'id et le secret du serveur. Renvoie : la chaîne à poser.
 */
export function signerAppareil(id, secret) {
  return `${id}.${createHmac('sha256', cleAppareil(secret)).update(id).digest('hex')}`;
}

/**
 * Relit un cookie d'appareil.
 * Reçoit : la valeur du cookie (ou rien) et le secret du serveur.
 * Renvoie : l'id si la signature est juste, null sinon (absent, tronqué,
 *           modifié, signé avec un autre secret).
 */
export function lireCookieAppareil(valeur, secret) {
  if (typeof valeur !== 'string') return null;
  const parties = valeur.split('.');
  if (parties.length !== 2 || !/^[0-9a-f]{32}$/.test(parties[0])) return null;
  return codesEgaux(signerAppareil(parties[0], secret), valeur) ? parties[0] : null;
}

// ── Le nom d'un appareil ─────────────────────────────────────────────────────

/**
 * Un nom lisible pour la page parent, depuis le User-Agent : la famille
 * d'appareil et le navigateur, rien de plus (pas de version, pas d'empreinte).
 * Reçoit : la chaîne User-Agent (ou rien). Renvoie : « Android · Chrome », « Appareil inconnu »…
 */
export function nomAppareil(userAgent) {
  const ua = String(userAgent ?? '');
  if (!ua) return 'Appareil inconnu';
  const systeme = /iPhone/.test(ua) ? 'iPhone' : /iPad/.test(ua) ? 'iPad' : /Android/.test(ua) ? 'Android'
    : /Windows/.test(ua) ? 'Windows' : /Mac OS X/.test(ua) ? 'Mac' : /CrOS/.test(ua) ? 'Chromebook' : /Linux/.test(ua) ? 'Linux' : 'Appareil';
  // L'ordre compte : Chrome et Edge disent aussi « Safari », Edge dit aussi « Chrome ».
  const navigateur = /Edg\//.test(ua) ? 'Edge' : /Firefox\//.test(ua) ? 'Firefox' : /Chrome\//.test(ua) ? 'Chrome' : /Safari\//.test(ua) ? 'Safari' : 'navigateur';
  return `${systeme} · ${navigateur}`;
}
