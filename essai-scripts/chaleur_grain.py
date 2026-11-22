"""
Ligne de la chaleur, épisode F8 : le grain qui danse. Une grosse bille (rayon 2 cm, masse 25 g)
parmi N petites (1 g, vitesse 1 m/s), dans une boîte de 1 m de côté. Chocs élastiques entre
la grosse et les petites (les petites ne se cognent pas entre elles : elles gardent leurs
vitesses tirées au hasard, ce qui suffit pour la grosse). On pointe la grosse toutes les
0,5 s et on calcule le carré moyen de son écart au départ, sur plusieurs essais.
Lancer : python3 chaleur_grain.py
"""
import numpy as np

def essai(n=500, R=0.02, M=25.0, m=1.0, v=1.0, L=1.0, dt=1e-3, duree=20.0, graine=0):
    rng = np.random.default_rng(graine)
    p = rng.uniform(0, L, (n, 2)); a = rng.uniform(0, 2*np.pi, n)
    u = v*np.column_stack([np.cos(a), np.sin(a)])
    P = np.array([L/2, L/2]); U = np.zeros(2)
    pointes = [P.copy()]
    for i in range(int(duree/dt)):
        p += u*dt; P += U*dt
        for d in (0, 1):
            b = p[:, d] < 0; u[b, d] = np.abs(u[b, d]); b = p[:, d] > L; u[b, d] = -np.abs(u[b, d])
            if P[d] < R: U[d] = abs(U[d])
            if P[d] > L - R: U[d] = -abs(U[d])
        dif = p - P; d2 = (dif**2).sum(1)
        for j in np.nonzero(d2 < R*R)[0]:
            nrm = dif[j]/np.sqrt(d2[j]); w = (u[j] - U) @ nrm
            if w >= 0: continue
            u[j] -= 2*M/(m + M)*w*nrm; U += 2*m/(m + M)*w*nrm
        if (i + 1) % int(0.5/dt) == 0: pointes.append(P.copy())
    return np.array(pointes)

if __name__ == "__main__":
    traj = [essai(graine=g) for g in range(12)]
    carre = np.array([((t - t[0])**2).sum(1) for t in traj]).mean(0)
    for k in (1, 2, 4, 8, 16, 24, 32, 40):
        print(f"  t = {k*0.5:4.1f} s : écart quadratique moyen {np.sqrt(carre[k])*100:5.1f} cm ; carré / t = {carre[k]/(k*0.5)*1e4:6.1f} cm²/s")
    print("  une trajectoire, pointée toutes les 2 s (cm) :", [(round(x*100), round(y*100)) for x, y in traj[0][::4]])
