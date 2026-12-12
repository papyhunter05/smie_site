export const normalize = (s) =>
  s.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().trim()