"""
Les essais des formes. Aucun besoin de Blender : depuis le dossier blender/, taper
    python -m unittest discover -s tests -t .

L'idée principale : le volume d'une forme fermée se calcule à partir de ses faces. S'il sort
négatif, les faces regardent vers le dedans (Blender éclairerait la forme à l'envers).
S'il est loin de la formule du cours, la forme est fausse ou percée.
"""
import math
import unittest

from commun import geometrie as geo


def indices_valides(maillage):
    sommets, faces = maillage
    return all(0 <= i < len(sommets) for face in faces for i in face)


class Fleches(unittest.TestCase):
    def test_repere_droit(self):
        for direction in ((0, 0, 1), (1, 0, 0), (0, 1, 0), (1, 2, 3), (-1, 0.2, -5), (0.95, 0.1, 0)):
            u, v, w = geo.repere(direction)
            for a in (u, v, w):
                self.assertAlmostEqual(geo.norme(a), 1.0, places=12)
            self.assertAlmostEqual(geo.scalaire(u, v), 0.0, places=12)
            self.assertAlmostEqual(geo.scalaire(u, w), 0.0, places=12)
            # u, v, w tournent comme x, y, z : u × v = w.
            self.assertAlmostEqual(geo.distance(geo.vectoriel(u, v), w), 0.0, places=12)

    def test_couleur(self):
        self.assertEqual(geo.couleur("#000000"), (0.0, 0.0, 0.0, 1.0))
        blanc = geo.couleur("#ffffff", 0.5)
        self.assertAlmostEqual(blanc[0], 1.0)
        self.assertEqual(blanc[3], 0.5)
        # Le gris du milieu de l'écran ne porte qu'un cinquième de la lumière.
        self.assertAlmostEqual(geo.couleur("#808080")[0], 0.2158, places=3)
        with self.assertRaises(ValueError):
            geo.couleur("#fff")


class Volumes(unittest.TestCase):
    def proche(self, maillage, attendu, tolerance=0.01):
        self.assertTrue(indices_valides(maillage))
        v = geo.volume(maillage)
        self.assertGreater(v, 0, "les faces regardent vers le dedans")
        self.assertLess(abs(v - attendu) / attendu, tolerance, f"volume {v}, attendu {attendu}")

    def test_sphere(self):
        self.proche(geo.sphere(2.0, (1, -3, 0.5), 64, 32), 4 / 3 * math.pi * 8)

    def test_cylindre(self):
        self.proche(geo.cylindre((0, 0, 0), (0, 0, 3), 1.5, cotes=96), math.pi * 1.5 ** 2 * 3)
        # Dans une direction quelconque, et loin de l'origine.
        self.proche(geo.cylindre((5, 1, 2), (6, 3, 0), 0.7, cotes=96), math.pi * 0.49 * 3)

    def test_tronc_de_cone(self):
        attendu = math.pi * 2 / 3 * (1 + 0.5 + 0.25)
        self.proche(geo.cylindre((0, 0, 0), (0, 0, 2), 1.0, rayon_b=0.5, cotes=96), attendu)

    def test_cone(self):
        self.proche(geo.cone((0, 0, 0), (0, 0, 3), 1.0, cotes=96), math.pi * 3 / 3)
        # Pointe en bas : la forme reste tournée vers le dehors.
        self.proche(geo.cone((0, 0, 3), (0, 0, 0), 1.0, cotes=96), math.pi * 3 / 3)

    def test_pave(self):
        self.proche(geo.pave((4, 5, 6), (1, 2, 3)), 6.0, 1e-12)

    def test_secteur(self):
        # Un quart de gâteau de rayon 2 et de hauteur 1.
        self.proche(geo.secteur(2.0, 0.0, 1.0, 0.3, 0.3 + math.pi / 2, 1.0), math.pi * 4 / 4)

    def test_tube_droit(self):
        points = [(0, 0, k / 10) for k in range(11)]
        self.proche(geo.tube(points, 0.2, cotes=96), math.pi * 0.04 * 1.0)

    def test_tube_ferme(self):
        # Un anneau (un tore) : volume = 2 π² R r².
        cercle = [(3 * math.cos(2 * math.pi * k / 200), 3 * math.sin(2 * math.pi * k / 200), 0)
                  for k in range(200)]
        self.proche(geo.tube(cercle, 0.4, cotes=64, ferme=True), 2 * math.pi ** 2 * 3 * 0.16)
        self.proche(geo.tube(cercle, 0.4, cotes=64, ferme=True, normale=(0, 0, 1)),
                    2 * math.pi ** 2 * 3 * 0.16)

    def test_ressort(self):
        m = geo.ressort((0, 0, 0), (0, 0, 2), 0.3, 8, 0.03)
        self.assertTrue(indices_valides(m))
        self.assertGreater(geo.volume(m), 0)
        # Le fil part de l'axe et y revient.
        ligne = geo.helice((0, 0, 0), (0, 0, 2), 0.3, 8)
        self.assertAlmostEqual(geo.distance(ligne[0], (0, 0, 0)), 0.0)
        self.assertAlmostEqual(geo.distance(ligne[-1], (0, 0, 2)), 0.0)
        # Au milieu, il est bien à 0,3 de l'axe.
        milieu = ligne[len(ligne) // 2]
        self.assertAlmostEqual(math.hypot(milieu[0], milieu[1]), 0.3, places=9)

    def test_tube_sans_torsion(self):
        # Le long d'une hélice serrée, deux ronds voisins ne doivent pas se croiser :
        # chaque quadrilatère garde une aire raisonnable.
        sommets, faces = geo.ressort((0, 0, 0), (1, 1, 1), 0.2, 12, 0.02)
        for face in faces:
            if len(face) == 4:
                a, b, c, d = (sommets[i] for i in face)
                self.assertLess(geo.distance(a, d), 0.12)
                self.assertLess(geo.distance(b, c), 0.12)


class Outils(unittest.TestCase):
    def test_grille(self):
        sommets, faces = geo.grille(4, 3, -2, 2, 0, 3, lambda x, y: x + 10 * y)
        self.assertEqual(len(sommets), 5 * 4)
        self.assertEqual(len(faces), 12)
        self.assertEqual(sommets[2 * 5 + 3], (1.0, 2.0, 21.0))
        # Les faces regardent vers le haut.
        a, b, c = (sommets[i] for i in faces[0][:3])
        plate = geo.grille(2, 2, 0, 1, 0, 1)
        p, q, r = (plate[0][i] for i in plate[1][0][:3])
        self.assertGreater(geo.vectoriel(geo.moins(q, p), geo.moins(r, p))[2], 0)

    def test_fusion_et_deplacements(self):
        a = geo.pave((0, 0, 0), (1, 1, 1))
        b = geo.deplace(geo.grossit(a, 2.0), (10, 0, 0))
        tout = geo.fusion(a, b)
        self.assertTrue(indices_valides(tout))
        self.assertAlmostEqual(geo.volume(tout), 1.0 + 8.0)
        for axe in "xyz":
            self.assertAlmostEqual(geo.volume(geo.tourne(a, axe, 0.7)), 1.0)
        # Un quart de tour autour de z envoie x sur y.
        s, _ = geo.tourne(([(1, 0, 0)], []), "z", math.pi / 2)
        self.assertAlmostEqual(geo.distance(s[0], (0, 1, 0)), 0.0)
        s, _ = geo.tourne(([(0, 1, 0)], []), "x", math.pi / 2)
        self.assertAlmostEqual(geo.distance(s[0], (0, 0, 1)), 0.0)
        s, _ = geo.tourne(([(0, 0, 1)], []), "y", math.pi / 2)
        self.assertAlmostEqual(geo.distance(s[0], (1, 0, 0)), 0.0)


class AnneauOuvert(unittest.TestCase):
    def test_volume_et_sens(self):
        # Trois quarts d'un tube de rayons 1 et 0,9, haut de 2 : ¾ × π (1 − 0,81) × 2.
        forme = geo.anneau_ouvert(1.0, 0.9, 0.0, 2.0, 0.0, 1.5 * math.pi, pas_en_degres=1.0)
        self.assertTrue(indices_valides(forme))
        attendu = 0.75 * math.pi * (1.0 - 0.81) * 2.0
        self.assertAlmostEqual(geo.volume(forme), attendu, delta=attendu * 0.002)


class LeConeQuiSeDeroule(unittest.TestCase):
    def test_ni_l_arc_ni_l_aire_ne_changent(self):
        r, h = 0.6, 1.2
        longueur = math.hypot(r, h)
        def mesures(p):
            sommets, faces = geo.cone_deroule(r, h, p, ns=10, npsi=180)
            bord = sommets[-181:]
            arc = sum(geo.distance(a, b) for a, b in zip(bord, bord[1:]))
            def triangle(i, j, k):
                return geo.norme(geo.vectoriel(geo.moins(sommets[j], sommets[i]), geo.moins(sommets[k], sommets[i]))) / 2
            aire = sum(triangle(f[0], f[1], f[2]) + triangle(f[0], f[2], f[3]) for f in faces)
            return arc, aire
        for p in (0.0, 0.3, 0.7, 1.0):
            arc, aire = mesures(p)
            self.assertAlmostEqual(arc, 2 * math.pi * r, delta=0.002)          # l'arc vaut le tour de la base
            self.assertAlmostEqual(aire, math.pi * r * longueur, delta=0.01)   # l'aire latérale, π r L

    def test_ferme_c_est_le_cone_a_plat_c_est_le_disque(self):
        sommets, _ = geo.cone_deroule(0.6, 1.2, 0.0)
        self.assertAlmostEqual(max(z for _, _, z in sommets), 1.2)
        for x, y, z in sommets[-73:]:
            self.assertAlmostEqual(math.hypot(x, y), 0.6, places=9)
            self.assertAlmostEqual(z, 0.0, places=9)
        sommets, _ = geo.cone_deroule(0.6, 1.2, 1.0)
        for _, _, z in sommets:
            self.assertAlmostEqual(z, 0.0, places=9)


class Projeter(unittest.TestCase):
    """La place des légendes sur l'image (y compté depuis le haut, comme une page web)."""

    def test_la_cible_tombe_au_centre(self):
        for oeil in ((0, -10, 0), (3, -8, 4), (-2, -5, 1)):
            x, y = geo.projeter((0.2, 0.1, 0.3), oeil, (0.2, 0.1, 0.3), 50, 1280, 800)
            self.assertAlmostEqual(x, 0.5)
            self.assertAlmostEqual(y, 0.5)

    def test_droite_haut_et_valeur_exacte(self):
        # Vue de face à 10 m, objectif de 50 mm, capteur de 36 mm : à 10 m, l'image fait
        # 7,2 m de large et 4,5 m de haut. Un point à 1 m à droite tombe à 0,5 + 1/7,2.
        x, y = geo.projeter((1, 0, 0), (0, -10, 0), (0, 0, 0), 50, 1280, 800)
        self.assertAlmostEqual(x, 0.5 + 1 / 7.2)
        self.assertAlmostEqual(y, 0.5)
        x, y = geo.projeter((0, 0, 1), (0, -10, 0), (0, 0, 0), 50, 1280, 800)
        self.assertAlmostEqual(x, 0.5)
        self.assertAlmostEqual(y, 0.5 - 1 / 4.5)

    def test_derriere_la_camera(self):
        self.assertIsNone(geo.projeter((0, -20, 0), (0, -10, 0), (0, 0, 0), 50, 1280, 800))

    def test_vue_d_en_haut(self):
        x, y = geo.projeter((1, 1, 0), (0, 0, 10), (0, 0, 0), 50, 800, 800)
        self.assertGreater(x, 0.5)
        self.assertLess(y, 0.5)                               # +y est vers le haut de l'image


if __name__ == "__main__":
    unittest.main()
