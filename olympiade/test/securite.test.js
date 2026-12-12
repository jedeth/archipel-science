// test/securite.test.js — base32, HOTP/TOTP (RFC 6238), codes, signatures de cookie, nom d'appareil.
//
// Ce que ce test protège : le second facteur repose sur quelques fonctions
// pures ; une erreur d'octet dans le TOTP enfermerait Jérôme dehors. Les
// vecteurs de la RFC 6238 (annexe B, SHA-1) sont la référence.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  encoderBase32, decoderBase32, genererSecret, hotp, totp, verifierTotp, lienOtpauth,
  genererCodesSecours, genererCodeAutorisation, hacherCode, codesEgaux,
  genererIdAppareil, signerAppareil, lireCookieAppareil, nomAppareil,
} from '../outils/securite.js';

const SECRET_RFC = Buffer.from('12345678901234567890', 'ascii');
const SECRET_RFC_B32 = encoderBase32(SECRET_RFC);

test('base32 : aller-retour, sans « = », insensible à la casse et aux espaces', () => {
  assert.equal(encoderBase32(Buffer.from('foobar')), 'MZXW6YTBOI');
  assert.equal(decoderBase32('MZXW6YTBOI').toString(), 'foobar');
  assert.equal(decoderBase32('mzxw 6ytb oi').toString(), 'foobar');
  assert.equal(decoderBase32(encoderBase32(SECRET_RFC)).equals(SECRET_RFC), true);
  const secret = genererSecret();
  assert.match(secret, /^[A-Z2-7]{32}$/, 'vingt octets font trente-deux caractères');
  assert.equal(decoderBase32(secret).length, 20);
  assert.notEqual(genererSecret(), secret);
});

test('HOTP et TOTP : les vecteurs de la RFC 6238 (SHA-1, six derniers chiffres)', () => {
  const vecteurs = [[59, '287082'], [1111111109, '081804'], [1111111111, '050471'], [1234567890, '005924'], [2000000000, '279037'], [20000000000, '353130']];
  for (const [secondes, attendu] of vecteurs) {
    assert.equal(totp(SECRET_RFC_B32, secondes * 1000), attendu, `T = ${secondes}`);
    assert.equal(hotp(SECRET_RFC, Math.floor(secondes / 30)), attendu);
  }
});

test('verifierTotp : juste, ± un pas, ± deux pas refusé, rejeu refusé par dernierPas', () => {
  const maintenant = 1111111111 * 1000; // pas 37037037
  const pas = Math.floor(1111111111 / 30);
  assert.deepEqual(verifierTotp(SECRET_RFC_B32, '050471', { maintenant, dernierPas: 0 }), { ok: true, pas });
  assert.deepEqual(verifierTotp(SECRET_RFC_B32, hotp(SECRET_RFC, pas - 1), { maintenant, dernierPas: 0 }), { ok: true, pas: pas - 1 });
  assert.deepEqual(verifierTotp(SECRET_RFC_B32, hotp(SECRET_RFC, pas + 1), { maintenant, dernierPas: 0 }), { ok: true, pas: pas + 1 });
  assert.equal(verifierTotp(SECRET_RFC_B32, hotp(SECRET_RFC, pas + 2), { maintenant, dernierPas: 0 }).ok, false);
  assert.equal(verifierTotp(SECRET_RFC_B32, hotp(SECRET_RFC, pas - 2), { maintenant, dernierPas: 0 }).ok, false);
  assert.equal(verifierTotp(SECRET_RFC_B32, '050471', { maintenant, dernierPas: pas }).ok, false, 'déjà consommé');
  assert.equal(verifierTotp(SECRET_RFC_B32, hotp(SECRET_RFC, pas - 1), { maintenant, dernierPas: pas }).ok, false, 'un pas plus ancien que le dernier consommé');
  assert.equal(verifierTotp(SECRET_RFC_B32, '000000', { maintenant, dernierPas: 0 }).ok, false);
  assert.equal(verifierTotp(SECRET_RFC_B32, '50471', { maintenant, dernierPas: 0 }).ok, false, 'cinq chiffres');
  assert.equal(verifierTotp(SECRET_RFC_B32, 50471, { maintenant, dernierPas: 0 }).ok, false, 'pas une chaîne');
});

test('lienOtpauth : le lien que les applications savent lire', () => {
  assert.equal(lienOtpauth('ABCD', 'jerome'), 'otpauth://totp/Alg%C3%A8bre:jerome?secret=ABCD&issuer=Alg%C3%A8bre&algorithm=SHA1&digits=6&period=30');
});

test('codes de secours et code d’autorisation : forme, hachage, comparaison en temps constant', () => {
  const codes = genererCodesSecours();
  assert.equal(codes.length, 8);
  for (const c of codes) assert.match(c, /^[a-z0-9]{4}-[a-z0-9]{4}$/);
  assert.equal(new Set(codes).size, 8);
  const code = genererCodeAutorisation();
  assert.match(code, /^\d{6}$/);
  assert.equal(hacherCode('123456', 'poivre'), hacherCode('123456', 'poivre'));
  assert.notEqual(hacherCode('123456', 'poivre'), hacherCode('123456', 'sel'));
  assert.match(hacherCode('123456', 'poivre'), /^[0-9a-f]{64}$/);
  assert.equal(codesEgaux(hacherCode('1', 'p'), hacherCode('1', 'p')), true);
  assert.equal(codesEgaux(hacherCode('1', 'p'), hacherCode('2', 'p')), false);
  assert.equal(codesEgaux('abc', 'abcd'), false, 'longueurs différentes : faux, sans lever');
});

test('cookie d’appareil : signé, relu ; tronqué, modifié, autre secret, forme bizarre → null', () => {
  const id = genererIdAppareil();
  assert.match(id, /^[0-9a-f]{32}$/);
  const cookie = signerAppareil(id, 'secret');
  assert.match(cookie, /^[0-9a-f]{32}\.[0-9a-f]{64}$/);
  assert.equal(lireCookieAppareil(cookie, 'secret'), id);
  assert.equal(lireCookieAppareil(cookie.slice(0, -1), 'secret'), null);
  assert.equal(lireCookieAppareil(`${id}.${'0'.repeat(64)}`, 'secret'), null);
  assert.equal(lireCookieAppareil(cookie, 'autre'), null);
  assert.equal(lireCookieAppareil(undefined, 'secret'), null);
  assert.equal(lireCookieAppareil('', 'secret'), null);
  assert.equal(lireCookieAppareil('pas.un.cookie', 'secret'), null);
});

test('nomAppareil : une famille d’OS et un navigateur, lisibles, rien de plus', () => {
  assert.equal(nomAppareil('Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36'), 'Android · Chrome');
  assert.equal(nomAppareil('Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1'), 'iPhone · Safari');
  assert.equal(nomAppareil('Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:131.0) Gecko/20100101 Firefox/131.0'), 'Windows · Firefox');
  assert.equal(nomAppareil(''), 'Appareil inconnu');
  assert.equal(nomAppareil(undefined), 'Appareil inconnu');
});
