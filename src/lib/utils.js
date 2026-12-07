// Petites fonctions utilitaires partagées.

// Formatage de date en français (ex. "samedi 14 août 2027").
export function formatDateFr(dateString) {
  const date = new Date(dateString)
  return new Intl.DateTimeFormat('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date)
}

// Normalise une chaîne pour la recherche (sans accents, minuscules).
export function normalize(str) {
  return str
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .trim()
}

// Assemble des classes en ignorant les valeurs falsy (petit helper maison).
export function cn(...classes) {
  return classes.filter(Boolean).join(' ')
}
