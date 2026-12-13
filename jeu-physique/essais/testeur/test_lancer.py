# -*- coding: utf-8 -*-
# =============================================================================
# LES ESSAIS DU LANCEUR (lancer.py) ET DE LA DÉFINITION DE L'AGENT (testeur-eleve.md)
# =============================================================================
# Ce qu'on vérifie, sans rien lancer : la séance du testeur part de son dossier, sans les réglages
# de root, sans MCP, avec la mémoire coupée, en refusant sans question tout ce qui n'est pas
# permis ; ce qui est permis (le banc, lire son dossier, écrire ses carnets et rapports) ; ce qui
# est interdit (les commandes du banc réservées au bâtisseur) ; la garde posée ; la demande faite
# au testeur ; et la définition de l'agent, lue telle que « --agents » la veut.
#
# Pour les lancer, depuis jeu-physique/essais/testeur :
#     python3 -m unittest test_lancer
# =============================================================================

import json
import sys
import unittest
from pathlib import Path

ICI = Path(__file__).resolve().parent
sys.path.insert(0, str(ICI))
import banc  # noqa: E402
import lancer  # noqa: E402

D = "/home/molina/testeur-eleve"


class LaDemande(unittest.TestCase):
    def test_le_nom_de_fichier_d_une_ile(self):
        self.assertEqual(lancer.nom_de_fichier("La boîte noire"), "la-boite-noire")
        self.assertEqual(lancer.nom_de_fichier("  L'Étincelle : 2e partie ! "), "l-etincelle-2e-partie")

    def test_la_demande_dit_l_ile_l_eleve_le_profil_et_les_fichiers(self):
        texte = lancer.demande("La boîte noire", "distrait", "fin-de-3e", "2026-12-14")
        self.assertIn("« La boîte noire »", texte)
        self.assertIn("le distrait", texte)
        self.assertIn("sac-fin-de-3e.json", texte)
        self.assertIn(D + "/carnets/2026-12-14-la-boite-noire-distrait.md", texte)
        self.assertIn(D + "/rapports/2026-12-14-la-boite-noire-distrait.md", texte)


class LaSeance(unittest.TestCase):
    def setUp(self):
        self.commande = lancer.commande("Joue.", chemin_de_la_definition=ICI / "testeur-eleve.md")

    def valeur(self, option):
        return self.commande[self.commande.index(option) + 1]

    def test_une_seance_a_part_qui_refuse_sans_question(self):
        self.assertEqual(self.commande[:3], ["claude", "-p", "Joue."])
        self.assertEqual(self.valeur("--agent"), "testeur-eleve")
        self.assertEqual(self.valeur("--permission-mode"), "dontAsk")
        self.assertEqual(self.valeur("--tools"), "Bash,Read,Write,Edit")
        self.assertEqual(self.valeur("--setting-sources"), "project,local")      # pas « user » : rien de root
        self.assertIn("--strict-mcp-config", self.commande)
        self.assertNotIn("--mcp-config", self.commande)
        self.assertEqual(self.valeur("--output-format"), "json")

    def test_les_reglages(self):
        r = json.loads(self.valeur("--settings"))
        self.assertIs(r["autoMemoryEnabled"], False)
        permis, interdit = r["permissions"]["allow"], r["permissions"]["deny"]
        self.assertIn(f"Bash(python3 {D}/banc.py *)", permis)
        self.assertIn(f"Read(/{D}/**)", permis)
        self.assertEqual(sorted(p for p in permis if p.startswith("Edit")),
                         [f"Edit(/{D}/carnets/**)", f"Edit(/{D}/rapports/**)"])
        for c in banc.COMMANDES_DU_BATISSEUR:
            self.assertIn(f"Bash(python3 {D}/banc.py {c}*)", interdit)
            self.assertIn(f"Bash(python3 banc.py {c}*)", interdit)
        self.assertEqual(set(lancer.COMMANDES_DU_BATISSEUR), set(banc.COMMANDES_DU_BATISSEUR))
        garde = r["hooks"]["PreToolUse"][0]
        self.assertEqual(garde["matcher"], "*")
        self.assertEqual(garde["hooks"][0]["command"], f"python3 /root/.claude/testeur-eleve/controler.py --garde {D}")


class LaDefinition(unittest.TestCase):
    def test_lue_pour_agents(self):
        d = lancer.definition(ICI / "testeur-eleve.md")
        self.assertEqual(list(d), ["testeur-eleve"])
        agent = d["testeur-eleve"]
        self.assertEqual(agent["tools"], ["Bash", "Read", "Write", "Edit"])
        self.assertTrue(agent["prompt"].startswith("Tu es un élève de 15 ans"))
        self.assertIn("lancer.py", agent["description"])

    def test_l_en_tete_pour_un_sous_agent(self):
        # Si on la lance un jour comme sous-agent : sans CLAUDE.md, et avec la même garde.
        entete = (ICI / "testeur-eleve.md").read_text(encoding="utf-8").split("---\n")[1]
        self.assertIn("omitClaudeMd: true", entete)
        self.assertIn(f'command: "python3 /root/.claude/testeur-eleve/controler.py --garde {D}"', entete)

    def test_ce_que_la_definition_promet(self):
        texte = (ICI / "testeur-eleve.md").read_text(encoding="utf-8")
        for phrase in ["puis-je la faire avec seulement mon sac, mon carnet et ce que la page me montre ?",
                       "Tu ne corriges rien et tu ne valides rien", "MODELE-DE-RAPPORT.md", "qu'il invente",
                       "Oui, c'est le mien"]:
            self.assertIn(phrase, texte)
        for verdict in ["✅ jouable", "🟠 il manque une notion", "🟠 un mot jamais défini", "🟠 consigne ambiguë", "🔴 bloqué"]:
            self.assertIn(verdict, texte)
        # Elle ne dit rien du jeu que le testeur doit découvrir : ni dépôt, ni code, ni île.
        for mot in ["archipel-science/", "jeu-physique", "olympiade", "boîte noire", "jedeth"]:
            self.assertNotIn(mot, texte.lower())


if __name__ == "__main__":
    unittest.main()
