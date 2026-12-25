// Przeróbki szalonych projektów i niespodzianki w danych dla fizyki (woła policz w dane.js). Bez importów.
export function przerobSpec(s, z) {
  const e = z.e; s.krzywa = s.krzywa.map(([o, n]) => [o, n * e.moc]); s.masa += e.masa; s.hCG = Math.max(.25, s.hCG + e.hCG); s.mu *= e.mu; s.hamulec *= 1 + e.masa / 2000;
  if (z.id === 'limuzyna') { s.L *= 1.55; s.wb *= 1.6; s.fo = (s.L - s.wb) / 2; s.zaw = { ...s.zaw, k: s.zaw.k * 1.3 }; }
  if (z.id === 'poduszkowiec') { s.hCG = .4; s.abs = true; s.krzywa = s.krzywa.map(([o, n]) => [o, n * .25]); }
  if (e.masa > 100) s.zaw = { ...s.zaw, k: s.zaw.k * (1 + e.masa / 900), c: s.zaw.c * (1 + e.masa / 1100) };
}
