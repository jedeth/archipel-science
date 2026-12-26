"""
Les essais des lois du mouvement. Aucun besoin de Blender : depuis le dossier blender/, taper
    python -m unittest discover -s tests -t .
Chaque essai confronte le code à un résultat connu du cours ou à une loi de conservation.
"""
import math
import unittest

from commun import physique


class Ressort(unittest.TestCase):
    def test_episode_1(self):
        # 4,9 cm d'allongement par masse de 100 g : la raideur vaut 20 N/m.
        self.assertAlmostEqual(physique.allongement(0.1, 20.0), 0.04905, places=5)
        t1 = physique.periode_ressort(0.1, 20.0)
        t4 = physique.periode_ressort(0.4, 20.0)
        self.assertAlmostEqual(t1, 0.4443, places=4)
        self.assertAlmostEqual(t4 / t1, 2.0, places=12)       # quatre fois la masse : deux fois le temps

    def test_hydrogene_lourd(self):
        # Épisode 7 : même ressort, masses réduites différentes.
        h, d, cl = 1.00783, 2.01410, 34.96885
        mu_h, mu_d = physique.masse_reduite(h, cl), physique.masse_reduite(d, cl)
        self.assertAlmostEqual(mu_h, 0.9796, places=4)
        self.assertAlmostEqual(math.sqrt(mu_d / mu_h), 1.394, places=3)
        self.assertLess(abs(math.sqrt(mu_d / mu_h) - 7 / 5), 0.01)   # la boucle 7 pour 5


class LePendule(unittest.TestCase):
    def test_petits_angles(self):
        self.assertAlmostEqual(physique.periode_pendule(1.0), 2 * math.pi / math.sqrt(9.81), places=12)
        self.assertAlmostEqual(physique.periode_pendule(0.2485, 9.81), 1.0, places=3)

    def test_grande_amplitude(self):
        # À 90°, la période dépasse de 18,03 % celle des petits angles (valeur des tables).
        rapport = physique.periode_pendule(1.0, 9.81, math.pi / 2) / physique.periode_pendule(1.0)
        self.assertAlmostEqual(rapport, 1.18034, places=5)

    def test_mouvement(self):
        for degres in (5, 20, 60, 120):
            p = physique.Pendule(0.8, 9.81, math.radians(degres))
            a = p.amplitude
            self.assertAlmostEqual(p.angle(0), a, places=9)
            self.assertAlmostEqual(p.angle(p.periode / 2), -a, places=6)
            self.assertAlmostEqual(p.angle(p.periode / 4), 0.0, places=6)
            self.assertAlmostEqual(p.angle(3 * p.periode / 4), 0.0, places=6)
            self.assertAlmostEqual(p.angle(p.periode * 0.999999), a, places=6)   # la boucle se referme
            self.assertAlmostEqual(p.angle(7.3 * p.periode), p.angle(0.3 * p.periode), places=9)

    def test_petit_angle_en_cosinus(self):
        p = physique.Pendule(1.0, 9.81, math.radians(2))
        for s in (0.1, 0.37, 0.8):
            attendu = p.amplitude * math.cos(2 * math.pi * s)
            self.assertAlmostEqual(p.angle(s * p.periode), attendu, places=5)

    def test_energie(self):
        # L'énergie ne varie pas : ½ (L θ')² + g L (1 − cos θ) reste constant.
        p = physique.Pendule(1.0, 9.81, math.radians(70))
        dt = p.periode / 4000
        reference = 9.81 * (1 - math.cos(p.amplitude))
        for s in (0.1, 0.2, 0.33, 0.6, 0.9):
            t = s * p.periode
            vitesse = (p.angle(t + dt) - p.angle(t - dt)) / (2 * dt)
            energie = 0.5 * vitesse ** 2 + 9.81 * (1 - math.cos(p.angle(t)))
            self.assertLess(abs(energie - reference) / reference, 1e-3)

    def test_vague(self):
        longueurs = physique.longueurs_de_la_vague(12, 30.0, 24)
        self.assertEqual(len(longueurs), 12)
        self.assertTrue(all(a > b for a, b in zip(longueurs, longueurs[1:])))
        for n, longueur in enumerate(longueurs):
            self.assertAlmostEqual(30.0 / physique.periode_pendule(longueur), 24 + n, places=9)
        # Avec une amplitude franche, la correction garde des nombres entiers d'allers-retours.
        a = math.radians(25)
        for n, longueur in enumerate(physique.longueurs_de_la_vague(5, 20.0, 15, amplitude=a)):
            self.assertAlmostEqual(20.0 / physique.periode_pendule(longueur, 9.81, a), 15 + n, places=9)


class LeClou(unittest.TestCase):
    def setUp(self):
        self.p = physique.PenduleAuClou(1.0, 0.5, math.radians(40))

    def test_meme_hauteur(self):
        self.assertAlmostEqual(math.degrees(self.p.angle_droit), 57.9, places=1)
        x0, z0, clou0 = self.p.etat(0.0)
        self.assertFalse(clou0)
        self.assertLess(x0, 0)
        # Le point le plus haut à droite : au quart long plus un quart court.
        t = self.p._long.periode / 4 + self.p._court.periode / 4
        x1, z1, clou1 = self.p.etat(t)
        self.assertTrue(clou1)
        self.assertGreater(x1, 0)
        self.assertAlmostEqual(z0, z1, places=6)               # Galilée : même hauteur

    def test_continu(self):
        # La bille ne saute jamais : entre deux instants voisins elle bouge très peu.
        n = 2000
        avant = self.p.etat(0.0)
        for i in range(1, n + 1):
            maintenant = self.p.etat(self.p.periode * i / n)
            self.assertLess(math.hypot(maintenant[0] - avant[0], maintenant[1] - avant[1]), 0.01)
            avant = maintenant

    def test_fil_tendu(self):
        for i in range(200):
            x, z, au_clou = self.p.etat(self.p.periode * i / 200)
            if au_clou:
                self.assertAlmostEqual(math.hypot(x, z + 0.5), 0.5, places=9)
            else:
                self.assertAlmostEqual(math.hypot(x, z), 1.0, places=9)

    def test_trop_haut(self):
        with self.assertRaises(ValueError):
            physique.PenduleAuClou(1.0, 0.8, math.radians(60))


class LaChute(unittest.TestCase):
    def test_lune(self):
        self.assertAlmostEqual(physique.duree_de_chute(1.6, physique.G_LUNE), 1.405, places=3)
        self.assertAlmostEqual(physique.chute_libre(1.6, physique.G_LUNE, 0.0), 1.6)
        self.assertAlmostEqual(physique.chute_libre(1.6, physique.G_LUNE, 1.4055), 0.0, places=3)
        self.assertEqual(physique.chute_libre(1.6, physique.G_LUNE, 9.0), 0.0)

    def test_plume(self):
        # Au tout début, l'air ne compte pas encore : la plume suit la chute libre.
        libre = physique.chute_libre(1.6, 9.81, 0.01)
        freinee = physique.chute_freinee(1.6, 9.81, 0.8, 0.01)
        self.assertAlmostEqual(libre, freinee, places=4)
        # Bien plus tard, elle descend à vitesse constante.
        v = (physique.chute_freinee(50, 9.81, 0.8, 2.0) - physique.chute_freinee(50, 9.81, 0.8, 3.0))
        self.assertAlmostEqual(v, 0.8, places=6)


class LePlanIncline(unittest.TestCase):
    def test_un_quatre_neuf_seize(self):
        a = 0.8
        d = [physique.distance_roulee(a, 0.5 * k) for k in range(5)]
        self.assertEqual(d[0], 0.0)
        for k in range(1, 5):
            self.assertAlmostEqual(d[k] / d[1], k * k)          # 1, 4, 9, 16
        ecarts = [d[k + 1] - d[k] for k in range(4)]
        for k, e in enumerate(ecarts):
            self.assertAlmostEqual(e / ecarts[0], 2 * k + 1)    # 1, 3, 5, 7

    def test_la_pente_de_la_figure(self):
        # 10 cm dans la première demi-seconde : a = 0,8 m/s², une pente de 6,56°.
        angle = physique.angle_pour_acceleration(0.8)
        self.assertAlmostEqual(math.degrees(angle), 6.556, places=3)
        self.assertAlmostEqual(physique.acceleration_de_la_bille(angle), 0.8, places=12)
        # Une bille qui roule va moins vite qu'un objet qui glisserait sans frotter : 5/7.
        self.assertAlmostEqual(physique.acceleration_de_la_bille(angle) / (9.81 * math.sin(angle)), 5 / 7)


class LesOndes(unittest.TestCase):
    def test_superposition(self):
        s1, s2 = (-1.0, 0.0, 0.0), (1.0, 0.0, 0.0)
        for (x, y) in ((0.3, 2.0), (-1.7, 0.4), (2.5, -3.0)):
            for phase in (0.0, 1.0, 4.0):
                ensemble = physique.hauteur_de_l_eau(x, y, phase, [s1, s2], 0.8, 0.05)
                separes = (physique.hauteur_de_l_eau(x, y, phase, [s1], 0.8, 0.05)
                           + physique.hauteur_de_l_eau(x, y, phase, [s2], 0.8, 0.05))
                self.assertAlmostEqual(ensemble, separes, places=12)

    def test_ligne_calme(self):
        # Sources en opposition : sur la médiatrice, l'eau ne bouge jamais.
        sources = [(-1.0, 0.0, 0.0), (1.0, 0.0, math.pi)]
        for y in (0.5, 1.3, 4.0):
            for phase in (0.0, 0.9, 2.2):
                self.assertAlmostEqual(physique.hauteur_de_l_eau(0.0, y, phase, sources, 0.8, 0.05), 0.0)

    def test_boucle(self):
        sources = [(-1.0, 0.0, 0.0), (1.0, 0.0, 0.0)]
        a = physique.hauteur_de_l_eau(0.4, 1.1, 0.0, sources, 0.8, 0.05)
        b = physique.hauteur_de_l_eau(0.4, 1.1, 2 * math.pi, sources, 0.8, 0.05)
        self.assertAlmostEqual(a, b, places=12)


class LeCone(unittest.TestCase):
    C, Z0, H = 0.75, 1.0, 2.5

    def verifier(self, pente):
        morceaux = physique.section_du_cone(self.C, self.Z0, pente, self.H, 360)
        self.assertTrue(morceaux)
        for points, _ in morceaux:
            for x, y, z in points:
                self.assertAlmostEqual(math.hypot(x, y), self.C * abs(z), places=9)      # sur le cône
                self.assertAlmostEqual(z, self.Z0 + pente * (x + self.C * self.Z0), places=9)  # sur le plan
                self.assertLessEqual(abs(z), self.H + 1e-9)
        return morceaux

    def test_cercle(self):
        morceaux = self.verifier(0.0)
        self.assertEqual(len(morceaux), 1)
        self.assertTrue(morceaux[0][1])
        self.assertTrue(all(abs(z - self.Z0) < 1e-12 for _, _, z in morceaux[0][0]))

    def test_ellipse(self):
        morceaux = self.verifier(0.5)
        self.assertEqual(len(morceaux), 1)
        self.assertTrue(morceaux[0][1])

    def test_parabole(self):
        morceaux = self.verifier(1 / self.C)
        self.assertEqual(len(morceaux), 1)
        self.assertFalse(morceaux[0][1])
        self.assertTrue(all(z > 0 for _, _, z in morceaux[0][0]))

    def test_hyperbole(self):
        # Le sommet de la branche du bas est à la hauteur −z0 (1 + e) / (e − 1), avec
        # e = pente × evasement. Pour e = 4,5 : −1,57. Elle tient dans la hauteur 2,5.
        morceaux = self.verifier(6.0)
        self.assertEqual(len(morceaux), 2)                     # une branche sur chaque nappe
        bas = [p for points, _ in morceaux for p in points if p[2] < 0]
        self.assertAlmostEqual(max(p[2] for p in bas), -5.5 / 3.5, places=9)
        # Plan moins penché (e = 2,25) : le sommet du bas serait à −2,6, hors de la hauteur
        # demandée. Il ne reste que la branche du haut.
        self.assertEqual(len(self.verifier(3.0)), 1)
        signes = sorted(1 if m[0][0][2] > 0 else -1 for m in morceaux)
        self.assertEqual(signes, [-1, 1])
        for points, ferme in morceaux:
            self.assertFalse(ferme)
            self.assertTrue(all((p[2] > 0) == (points[0][2] > 0) for p in points))

    def test_pivot(self):
        # Quelle que soit la pente, la courbe passe par le même point du cône.
        for pente in (0.0, 0.5, 1 / self.C, 3.0, 6.0):
            morceaux = physique.section_du_cone(self.C, self.Z0, pente, self.H, 360)
            tous = [p for points, _ in morceaux for p in points]
            plus_pres = min(math.dist(p, (-self.C * self.Z0, 0.0, self.Z0)) for p in tous)
            self.assertLess(plus_pres, 1e-9)

    def test_niveau(self):
        self.assertAlmostEqual(physique.niveau_dans_le_cone(0.5), 0.7937, places=4)
        self.assertEqual(physique.niveau_dans_le_cone(1.0), 1.0)
        self.assertEqual(physique.niveau_dans_le_cone(0.0), 0.0)
        self.assertEqual(physique.niveau_dans_le_cone(-0.1), 0.0)


class Outils(unittest.TestCase):
    def test_va_et_vient(self):
        # Entre les murs, la vitesse reste la même ; la bille ne sort jamais.
        for t in [k * 0.013 for k in range(400)]:
            x = physique.va_et_vient(0.2, 1.7, t, -1.0, 1.0)
            self.assertTrue(-1.0 <= x <= 1.0)
        self.assertAlmostEqual(physique.va_et_vient(0.2, 1.7, 0.0, -1.0, 1.0), 0.2)
        self.assertAlmostEqual(physique.va_et_vient(0.2, 1.7, 0.1, -1.0, 1.0), 0.37)
        # Vitesse négative : elle part vers le mur du bas.
        self.assertAlmostEqual(physique.va_et_vient(0.2, -1.0, 0.1, -1.0, 1.0), 0.1)
        self.assertAlmostEqual(physique.va_et_vient(0.2, -1.0, 1.5, -1.0, 1.0), -0.7)
        # Un aller-retour complet ramène au départ.
        self.assertAlmostEqual(physique.va_et_vient(0.2, 2.0, 2.0, -1.0, 1.0), 0.2)

    def test_douceur(self):
        self.assertEqual(physique.douceur(-1), 0.0)
        self.assertAlmostEqual(physique.douceur(0.5), 0.5)
        self.assertEqual(physique.douceur(2), 1.0)


class LePrisme(unittest.TestCase):
    SOMMETS = [(-0.5, 0.0), (0.5, 0.0), (0.0, math.sqrt(3) / 2)]     # équilatéral, sens direct

    def test_l_indice(self):
        self.assertAlmostEqual(physique.indice_du_verre(589), 1.517, places=3)
        self.assertGreater(physique.indice_du_verre(410), physique.indice_du_verre(700))

    def test_snell_descartes(self):
        i = math.radians(40)
        d = physique.refracter((math.sin(i), -math.cos(i)), (0.0, 1.0), 1.0, 1.5)
        self.assertAlmostEqual(math.sin(i), 1.5 * d[0])          # n1 sin i = n2 sin r
        self.assertIsNone(physique.refracter((math.sin(math.radians(60)), -0.5), (0.0, 1.0), 1.5, 1.0))

    def test_la_deviation_minimale(self):
        # Au minimum de déviation, le rayon traverse parallèle à la base : D = 2 asin(n sin A/2) − A.
        n, A = 1.517, math.radians(60)
        i = math.asin(n * math.sin(A / 2))
        # Le rayon arrive sur la face de gauche (normale à 150°), avec l'incidence i.
        normale = math.radians(150)
        direction = (math.cos(normale + math.pi + i), math.sin(normale + math.pi + i))
        depart = (-0.25 - 2 * direction[0], 0.43 - 2 * direction[1])
        entree, sortie, dehors = physique.traverser_le_prisme(depart, direction, self.SOMMETS, n)
        self.assertAlmostEqual(entree[1], sortie[1], places=9)    # parallèle à la base
        deviation = math.atan2(direction[1], direction[0]) - math.atan2(dehors[1], dehors[0])
        self.assertAlmostEqual(deviation, 2 * math.asin(n * math.sin(A / 2)) - A, places=9)

    def test_le_violet_plus_devie_que_le_rouge(self):
        i, normale = math.radians(49), math.radians(150)
        direction = (math.cos(normale + math.pi + i), math.sin(normale + math.pi + i))
        depart = (-0.25 - 2 * direction[0], 0.43 - 2 * direction[1])
        angles = {}
        for nm in (410, 700):
            _, _, dehors = physique.traverser_le_prisme(depart, direction, self.SOMMETS, physique.indice_du_verre(nm))
            angles[nm] = math.atan2(dehors[1], dehors[0])
        self.assertLess(angles[410], angles[700])                 # plus tourné vers la base


class LeCanonDeNewton(unittest.TestCase):
    def test_a_la_bonne_vitesse_il_fait_le_tour_sans_monter_ni_descendre(self):
        h = 1.1
        tir = physique.tir_du_canon(h, physique.vitesse_en_orbite(h))
        for _, x, z in tir[::50]:
            self.assertAlmostEqual(math.hypot(x, z), h, places=6)
        t_fin = tir[-1][0]
        self.assertAlmostEqual(t_fin, 2 * math.pi * h ** 1.5, delta=0.01)    # la période d'une orbite circulaire

    def test_trop_lent_il_retombe_et_l_energie_se_conserve(self):
        h = 1.1
        tir = physique.tir_du_canon(h, 0.6 * physique.vitesse_en_orbite(h))
        _, x, z = tir[-1]
        self.assertAlmostEqual(math.hypot(x, z), 1.0, delta=0.005)          # il a touché le sol
        self.assertGreater(x, 0)                                            # devant le canon
        # L'énergie (cinétique + potentielle) ne change pas le long du vol.
        def energie(i):
            t0, x0, z0 = tir[i]
            t1, x1, z1 = tir[i + 1]
            v2 = ((x1 - x0) ** 2 + (z1 - z0) ** 2) / (t1 - t0) ** 2
            return v2 / 2 - 1.0 / math.hypot((x0 + x1) / 2, (z0 + z1) / 2)
        self.assertAlmostEqual(energie(0), energie(len(tir) - 3), places=4)

    def test_plus_vite_plus_loin(self):
        h = 1.1
        portees = [math.atan2(*physique.tir_du_canon(h, k * physique.vitesse_en_orbite(h))[-1][1:]) for k in (0.5, 0.7, 0.85)]
        self.assertEqual(portees, sorted(portees))


class LaFibreOptique(unittest.TestCase):
    def test_l_angle_limite_du_verre(self):
        self.assertAlmostEqual(math.degrees(physique.angle_limite(1.5)), 41.81, places=2)

    def test_dans_le_coude_chaque_rebond_reste_au_dessus_de_l_angle_limite(self):
        # La fibre de la figure 45 : 2 tout droit, un quart de cercle de rayon 1,2, 1 tout droit.
        r, w = 1.2, 0.085
        ligne = ([(-2.0 + 2.0 * i / 20, 0.0) for i in range(20)]
                 + [(r * math.cos(a), r + r * math.sin(a)) for a in [-math.pi / 2 + math.pi / 2 * k / 40 for k in range(41)]]
                 + [(r, r + 1.0 * i / 10) for i in range(1, 11)])
        parois, _, _ = physique.parois_d_une_fibre(ligne, w)
        points, angles = physique.rebonds_dans_une_fibre(parois, (-2.0, -0.02), (math.cos(math.radians(22)), math.sin(math.radians(22))))
        self.assertGreaterEqual(len(angles), 10)
        self.assertGreater(min(angles), physique.angle_limite(1.5))
        self.assertGreater(points[-1][1], r)                    # il ressort par le bout, en haut

    def test_une_reflexion_garde_l_angle(self):
        parois = [((0.0, 1.0), (10.0, 1.0)), ((0.0, -1.0), (10.0, -1.0))]
        _, angles = physique.rebonds_dans_une_fibre(parois, (0.0, 0.0), (1.0, 0.5), longueur_max=8)
        for a in angles:
            self.assertAlmostEqual(a, angles[0])


class LesPoulies(unittest.TestCase):
    def test_la_longueur_de_la_corde_ne_change_pas(self):
        # Poulie mobile : la corde va du plafond (z = 3) à la poulie mobile (deux brins), puis de
        # la poulie fixe (z = 3) à la main. Longueur = 2 (3 − z_mobile) + (3 − z_main).
        z_mobile, z_main = 1.9, 1.8
        avant = 2 * (3 - z_mobile) + (3 - z_main)
        tire = 1.0
        apres = 2 * (3 - (z_mobile + physique.montee_de_la_charge(tire, 2))) + (3 - (z_main - tire))
        self.assertAlmostEqual(avant, apres)
        # Poulie fixe seule : un brin, la charge monte autant qu'on tire.
        self.assertEqual(physique.montee_de_la_charge(1.0, 1), 1.0)

    def test_le_travail_se_conserve(self):
        poids, tire = 100.0, 1.0
        force = poids / 2                                          # deux brins portent la charge
        self.assertAlmostEqual(force * tire, poids * physique.montee_de_la_charge(tire, 2))


class LAimantQuiVaEtVient(unittest.TestCase):
    def test_la_vitesse_est_la_derivee(self):
        for t in (0.0, 0.3, 0.77, 1.5):
            x1, v = physique.va_et_vient_sinus(0.9, 2.0, t)
            x2, _ = physique.va_et_vient_sinus(0.9, 2.0, t + 1e-6)
            self.assertAlmostEqual((x2 - x1) / 1e-6, v, places=4)

    def test_la_lampe_suit_la_vitesse_pas_la_place(self):
        vmax = 0.9 * 2 * math.pi / 2.0
        _, v_milieu = physique.va_et_vient_sinus(0.9, 2.0, 0.0)          # au milieu : x = 0
        _, v_bout = physique.va_et_vient_sinus(0.9, 2.0, 0.5)            # au bout : x = A
        self.assertAlmostEqual(physique.eclat_de_la_lampe(v_milieu, vmax), 1.0)
        self.assertAlmostEqual(physique.eclat_de_la_lampe(v_bout, vmax), 0.0)
        self.assertAlmostEqual(physique.eclat_de_la_lampe(-v_milieu, vmax), 1.0)   # à l'aller comme au retour


class LeChampDUnAimant(unittest.TestCase):
    POLES = [((0.85, 0.0, 0.0), 1), ((-0.85, 0.0, 0.0), -1)]      # nord à droite, sud à gauche

    def test_le_champ_sort_du_nord_et_rentre_au_sud(self):
        b = physique.champ_des_poles((1.2, 0.0, 0.0), self.POLES)
        self.assertGreater(b[0], 0)                                # au-delà du nord : vers +x
        b = physique.champ_des_poles((-1.2, 0.0, 0.0), self.POLES)
        self.assertGreater(b[0], 0)                                # au-delà du sud : il rentre (vers +x)
        b = physique.champ_des_poles((0.0, 0.0, 1.0), self.POLES)
        self.assertLess(b[0], 0)                                   # au-dessus du milieu : du nord vers le sud
        self.assertAlmostEqual(b[2], 0.0)

    def test_une_ligne_va_du_nord_au_sud(self):
        depart = (0.85 + 0.1 * math.cos(math.radians(60)), 0.0, 0.1 * math.sin(math.radians(60)))
        ligne = physique.ligne_de_champ(depart, self.POLES)
        self.assertLess(math.dist(ligne[-1], (-0.85, 0.0, 0.0)), 0.1 + 1e-9)
        # Par symétrie, elle passe au-dessus du milieu à angle droit, et redescend en miroir.
        haut = max(ligne, key=lambda p: p[2])
        self.assertAlmostEqual(haut[0], 0.0, delta=0.03)
        # Le long de la ligne, chaque pas suit le champ.
        for a, b in zip(ligne[10:200:10], ligne[11:201:10]):
            champ = physique.champ_des_poles(a, self.POLES)
            n = math.sqrt(sum(c * c for c in champ))
            pas = [b[i] - a[i] for i in range(3)]
            self.assertGreater(sum(pas[i] * champ[i] for i in range(3)) / n / 0.02, 0.99)


if __name__ == "__main__":
    unittest.main()
