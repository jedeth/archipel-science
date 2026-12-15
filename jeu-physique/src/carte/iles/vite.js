/*
  ÎLE « VITE OU JAMAIS » — LES LIGNES DE LA CARTE
  L'étape du primaire, puis vite2, du collège, jouable depuis le 14 décembre 2026 : leurs résumés et
  leurs pictogrammes (voir MOULE.md, § 5).
*/
export const RESUMES = {
  // Étape 1, « La course des comprimés »
  vite1: "Deux verres avec autant d'eau : l'une est très froide, l'autre bien chaude. On lâche au même instant, dans chacun, le même comprimé qui pétille. Dans quel verre aura-t-il disparu le premier ? Lance la course.",
  // Étape 2, « Chaud ou froid dans la main »
  vite2: "Tu tiens deux gobelets. Dans le premier, un mélange se met à chauffer ta main. Dans le second, un autre mélange la refroidit. Personne n'a rien chauffé ni sorti de glaçons. D'où vient le chaud, où file-t-il dans l'autre ?",
};

export const PICTOS = {
  // Un comprimé, et les bulles qui s'en échappent.
  vite1: '<ellipse class="p" cx="12" cy="17" rx="8.5" ry="4"/><path class="t" d="M5.5 17h13"/><circle class="c" cx="7.5" cy="9" r="1.8"/><circle class="c" cx="12.5" cy="5.5" r="2.4"/><circle class="c" cx="17" cy="10" r="1.5"/><circle class="c" cx="11.5" cy="11.5" r="1.2"/>',
  // Deux gobelets : au-dessus de l'un, des ondulations ; au-dessus de l'autre, un flocon.
  vite2: '<path class="p" d="M3.2 15h6.6l-.8 7H4z"/><path class="t" d="M2 9l2 13h5l2-13"/><path class="t" d="M13 9l2 13h5l2-13"/><path class="t" d="M5 6.5c-1-1.5 1-2.5 0-4M8 6.5c-1-1.5 1-2.5 0-4"/><path class="t" d="M17.5 2v6M15 3.5l5 3M15 6.5l5-3"/>',
};
