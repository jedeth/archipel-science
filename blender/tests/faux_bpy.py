"""
UN FAUX BLENDER, POUR LES ESSAIS
================================
Blender n'est pas installé sur toutes les machines (et pas sur le serveur). Ce fichier
fabrique un faux module « bpy » qui accepte tous les ordres, retient ce qu'on lui a donné, et
vérifie chaque forme reçue : pas de nombre infini, pas de face qui cite un sommet absent.

Il ne dessine rien. Il permet de faire tourner chaque figure d'un bout à l'autre et de
vérifier que le programme ne se trompe pas en route. Il ne remplace pas un vrai essai
dans Blender : il ne sait pas si l'image est belle, ni si un réglage a changé de nom.
"""
import math
import sys
import types


class Souple:
    """Un objet qui dit oui à tout : on peut lui lire ou lui poser n'importe quel réglage,
    l'appeler, le parcourir. Il retient ce qu'on lui a posé."""

    def __init__(self, nom="?"):
        self.__dict__["_nom"] = nom
        self.__dict__["_cases"] = {}

    def __getattr__(self, cle):
        if cle.startswith("__"):
            raise AttributeError(cle)
        valeur = Souple(f"{self._nom}.{cle}")
        self.__dict__[cle] = valeur
        return valeur

    def __call__(self, *args, **kwargs):
        return Souple(f"{self._nom}()")

    def __iter__(self):
        return iter(())

    def __len__(self):
        return 0

    def __bool__(self):
        return True

    def __getitem__(self, cle):
        return self._cases.setdefault(cle, Souple(f"{self._nom}[{cle!r}]"))

    def __setitem__(self, cle, valeur):
        self._cases[cle] = valeur

    def __contains__(self, cle):
        return cle in self._cases

    def keys(self):
        return list(self._cases)

    def get(self, cle, defaut=None):
        return self[cle]

    def __repr__(self):
        return f"<{self._nom}>"


class FauxMaillage(Souple):
    def __init__(self, nom):
        super().__init__(f"maillage {nom}")
        self.__dict__.update(name=nom, sommets=[], faces=[], users=0, matieres=[], remplissages=0)
        self.__dict__["materials"] = types.SimpleNamespace(append=self.matieres.append)
        self.__dict__["polygons"] = types.SimpleNamespace(foreach_set=self._lisser)
        self.__dict__["vertices"] = types.SimpleNamespace(foreach_set=self._bouger)

    def from_pydata(self, sommets, aretes, faces):
        assert not self.sommets, f"{self._nom} : from_pydata sur un maillage déjà rempli"
        assert sommets and faces, f"{self._nom} : forme vide"
        for p in sommets:
            assert len(p) == 3 and all(isinstance(v, (int, float)) and math.isfinite(v) for v in p), \
                f"{self._nom} : sommet incorrect {p!r}"
            assert max(abs(v) for v in p) < 1e3, f"{self._nom} : sommet très loin {p!r}"
        for f in faces:
            assert len(f) >= 3, f"{self._nom} : face à moins de trois sommets"
            assert len(set(f)) == len(f), f"{self._nom} : face qui cite deux fois un sommet {f!r}"
            assert all(isinstance(i, int) and 0 <= i < len(sommets) for i in f), \
                f"{self._nom} : face qui cite un sommet absent {f!r}"
        self.__dict__["sommets"] = [tuple(p) for p in sommets]
        self.__dict__["faces"] = [tuple(f) for f in faces]
        self.__dict__["remplissages"] += 1

    def clear_geometry(self):
        self.__dict__["sommets"], self.__dict__["faces"] = [], []

    def update(self):
        pass

    def _lisser(self, reglage, valeurs):
        assert reglage == "use_smooth" and len(valeurs) == len(self.faces)

    def _bouger(self, reglage, plat):
        assert reglage == "co" and len(plat) == 3 * len(self.sommets), f"{self._nom} : mauvais compte"
        assert all(math.isfinite(v) and abs(v) < 1e3 for v in plat)
        self.__dict__["sommets"] = [tuple(plat[i:i + 3]) for i in range(0, len(plat), 3)]


class FauxObjet(Souple):
    def __init__(self, nom, donnees):
        super().__init__(f"objet {nom}")
        self.__dict__.update(name=nom, data=donnees, location=(0.0, 0.0, 0.0),
                             rotation_euler=(0.0, 0.0, 0.0), scale=(1.0, 1.0, 1.0),
                             parent=None, hide_render=False, hide_viewport=False)
        if isinstance(donnees, FauxMaillage):
            donnees.__dict__["users"] += 1


class Tiroir:
    """bpy.data.objects, bpy.data.meshes... : une liste avec new() et remove()."""

    def __init__(self, fabrique):
        self.contenu, self.fabrique = [], fabrique

    def new(self, nom, *args, **kwargs):
        chose = self.fabrique(nom, *args)
        self.contenu.append(chose)
        return chose

    def remove(self, chose, do_unlink=False):
        self.contenu.remove(chose)
        donnees = getattr(chose, "data", None)
        if isinstance(donnees, FauxMaillage):
            donnees.__dict__["users"] -= 1

    def __iter__(self):
        return iter(list(self.contenu))

    def __len__(self):
        return len(self.contenu)


class FauxVecteur:
    def __init__(self, v):
        self.v = tuple(v)
        assert len(self.v) == 3 and math.sqrt(sum(c * c for c in self.v)) > 1e-9

    def to_track_quat(self, *args):
        return self

    def to_euler(self):
        return (0.0, 0.0, 0.0)


def installer(en_fenetre=False):
    """Fabrique un faux bpy tout neuf et le met à la place du vrai. Rend le faux module ;
    son attribut « journal » liste les rendus demandés."""
    bpy = types.ModuleType("bpy")
    bpy.journal = []

    scene = Souple("scene")
    scene.__dict__["frame_current"] = 1

    def frame_set(numero):
        assert isinstance(numero, int)
        scene.__dict__["frame_current"] = numero
        for fonction in list(bpy.app.handlers.frame_change_pre):
            fonction(scene)

    scene.__dict__["frame_set"] = frame_set
    scene.__dict__["camera"] = None
    scene.render.__dict__["filepath"] = ""
    scene.render.__dict__["film_transparent"] = False

    bpy.context = types.SimpleNamespace(scene=scene)
    bpy.app = types.SimpleNamespace(
        background=not en_fenetre, version=(0, 0, 0),
        handlers=types.SimpleNamespace(frame_change_pre=[]))
    bpy.data = types.SimpleNamespace(
        filepath="",
        objects=Tiroir(FauxObjet),
        meshes=Tiroir(FauxMaillage),
        materials=Tiroir(lambda nom: Souple(f"matière {nom}")),
        lights=Tiroir(lambda nom, genre: Souple(f"lampe {nom}")),
        cameras=Tiroir(lambda nom: Souple(f"caméra {nom}")),
        worlds=Tiroir(lambda nom: Souple(f"monde {nom}")))
    for tiroir in (bpy.data.materials, bpy.data.lights, bpy.data.cameras, bpy.data.worlds):
        tiroir.remove = lambda chose, do_unlink=False: None

    def photographier():
        """Ce qu'on verrait : la place de chaque objet visible et les sommets de sa forme."""
        etat = []
        for chose in bpy.data.objects:
            if chose.hide_render:
                continue
            sommets = tuple(chose.data.sommets) if isinstance(chose.data, FauxMaillage) else ()
            etat.append((tuple(chose.location), tuple(chose.rotation_euler), sommets))
        return etat

    def render(write_still=False, animation=False):
        assert scene.camera is not None, "rendu demandé sans caméra"
        if animation:
            for numero in range(scene.frame_start, scene.frame_end + 1):
                frame_set(numero)
                bpy.journal.append((scene.render.filepath, numero, photographier()))
        else:
            assert write_still
            bpy.journal.append((scene.render.filepath, scene.frame_current, photographier()))
        return {"FINISHED"}

    bpy.photographier = photographier
    bpy.ops = types.SimpleNamespace(
        render=types.SimpleNamespace(render=render),
        wm=types.SimpleNamespace(save_as_mainfile=lambda filepath: bpy.journal.append((filepath, 0, []))),
        # Le modèle .glb des figures « à tourner » : retenu comme un rendu, avec ce qu'on voit.
        export_scene=types.SimpleNamespace(
            gltf=lambda filepath, **reglages: bpy.journal.append((filepath, scene.frame_current, photographier()))))

    mathutils = types.ModuleType("mathutils")
    mathutils.Vector = FauxVecteur
    sys.modules["bpy"] = bpy
    sys.modules["mathutils"] = mathutils
    # L'atelier a pu être chargé avec un autre faux bpy : on le fait recharger.
    for nom in [n for n in sys.modules if n == "commun.atelier"]:
        del sys.modules[nom]
    if "commun" in sys.modules and hasattr(sys.modules["commun"], "atelier"):
        delattr(sys.modules["commun"], "atelier")
    return bpy
