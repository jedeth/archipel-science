// Les essais du réglage de l'en-tête des cartes (en-tete-des-cartes.js).
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { EN_TETES_DES_CARTES, EN_TETE_PAR_DEFAUT, lireLEnTeteDesCartes, estUnEnTeteDesCartes } from './en-tete-des-cartes.js';

describe("l'en-tête des cartes", () => {
  it('quatre réglages, dans l’ordre de la page ; la classe par défaut', () => {
    assert.deepEqual(EN_TETES_DES_CARTES.map((e) => e.valeur), ['classe', 'cycle', 'les-deux', 'rien']);
    assert.equal(EN_TETE_PAR_DEFAUT, 'classe');
  });

  it('une valeur connue se lit telle quelle ; le reste vaut « classe »', () => {
    for (const { valeur } of EN_TETES_DES_CARTES) assert.equal(lireLEnTeteDesCartes(valeur), valeur);
    for (const abime of [undefined, null, '', 'Classe', 4, {}, ['rien']]) assert.equal(lireLEnTeteDesCartes(abime), 'classe');
  });

  it('le serveur ne reçoit que les quatre valeurs', () => {
    assert.equal(estUnEnTeteDesCartes('les-deux'), true);
    assert.equal(estUnEnTeteDesCartes('tout'), false);
    assert.equal(estUnEnTeteDesCartes(undefined), false);
  });
});
