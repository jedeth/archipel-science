"""
Ligne de la chaleur, épisode F6 : la paroi légère qui « laisse passer l'énergie, pas les billes ».
Essai demandé par LIGNE-CHALEUR.md, section 6.1 (« à essayer avant tout scénario »).

Une boîte plate de 40 x 20 cm, coupée en deux par une paroi verticale mobile (masse M,
retenue au milieu par un ressort raide), contre laquelle les billes rebondissent des deux
côtés sans la traverser. À gauche des billes rapides, à droite des billes lentes. Disques durs,
chocs parfaitement élastiques, pas de temps fixe et petit. On suit l'énergie moyenne d'une
bille de chaque côté.
Lancer : python3 chaleur_paroi.py
"""
import numpy as np

def simuler(n=40, m_g=1.0, m_d=1.0, v_g=2.0, v_d=0.5, M=5.0, k=200.0, r=0.004,
            L=0.40, H=0.20, dt=2e-4, duree=60.0, graine=1):
    rng = np.random.default_rng(graine)
    # positions : n billes à gauche (x < L/2), n à droite
    xg = np.column_stack([rng.uniform(r, L/2 - r - 0.01, n), rng.uniform(r, H - r, n)])
    xd = np.column_stack([rng.uniform(L/2 + r + 0.01, L - r, n), rng.uniform(r, H - r, n)])
    pos = np.vstack([xg, xd])
    ang = rng.uniform(0, 2*np.pi, 2*n)
    vit = np.column_stack([np.cos(ang), np.sin(ang)])
    vit[:n] *= v_g; vit[n:] *= v_d
    masse = np.array([m_g]*n + [m_d]*n)
    cote = np.array([0]*n + [1]*n)          # 0 : gauche, 1 : droite
    X, V = L/2, 0.0                          # la paroi : position, vitesse
    pas = int(duree/dt)
    releves = []
    for i in range(pas):
        pos += vit*dt
        # la paroi : ressort qui la ramène au milieu
        V += -k*(X - L/2)/M*dt
        X += V*dt
        # murs de la boîte
        for d, lim in ((0, L), (1, H)):
            bas = pos[:, d] < r; vit[bas, d] = np.abs(vit[bas, d])
            haut = pos[:, d] > lim - r; vit[haut, d] = -np.abs(vit[haut, d])
        # chocs avec la paroi (élastiques, masses m et M, sur l'axe x)
        g = (cote == 0) & (pos[:, 0] > X - r) & (vit[:, 0] > V)
        d = (cote == 1) & (pos[:, 0] < X + r) & (vit[:, 0] < V)
        for j in np.nonzero(g | d)[0]:
            m = masse[j]; u = vit[j, 0]
            vit[j, 0] = ((m - M)*u + 2*M*V)/(m + M)
            V = ((M - m)*V + 2*m*u)/(m + M)
        # chocs entre billes (même côté), disques durs
        dif = pos[:, None, :] - pos[None, :, :]
        d2 = (dif**2).sum(-1)
        ii, jj = np.nonzero(np.triu(d2 < (2*r)**2, 1))
        for a, b in zip(ii, jj):
            if cote[a] != cote[b]: continue
            nrm = dif[a, b]/np.sqrt(d2[a, b]); dv = vit[a] - vit[b]
            p = dv @ nrm
            if p >= 0: continue
            ma, mb = masse[a], masse[b]
            vit[a] -= 2*mb/(ma + mb)*p*nrm; vit[b] += 2*ma/(ma + mb)*p*nrm
        if i % int(1.0/dt) == 0:
            e = 0.5*masse*(vit**2).sum(1)
            releves.append((i*dt, e[:n].mean(), e[n:].mean(), np.sqrt((vit[:n]**2).sum(1).mean()), np.sqrt((vit[n:]**2).sum(1).mean())))
    return releves

if __name__ == "__main__":
    print("== Mêmes billes, rapides à gauche (2 m/s), lentes à droite (0,5 m/s)")
    for t, eg, ed, vg, vd in simuler()[::5]:
        print(f"t={t:5.1f} s  énergie moyenne gauche {eg*1000:7.3f} mJ  droite {ed*1000:7.3f} mJ  (v {vg:.2f} / {vd:.2f} m/s)")
    print("== Billes lourdes (4 g) à gauche, légères (1 g) à droite, même vitesse au départ")
    for t, eg, ed, vg, vd in simuler(m_g=4.0, v_g=1.0, v_d=1.0, graine=2)[::5]:
        print(f"t={t:5.1f} s  énergie moyenne gauche {eg*1000:7.3f} mJ  droite {ed*1000:7.3f} mJ  (v {vg:.2f} / {vd:.2f} m/s)")
