// Source unique des informations de l'événement.
// Modifie ces valeurs pour mettre à jour tout le site.

export const event = {
  couple: {
    bride: 'Candy',
    groom: 'Pascal',
    displayName: 'Pascal & Candy',
    monogram: 'P ∞ C',
    hashtag: '#PascalEtCandy',
  },
  // Signature manuscrite affichée sous le titre (police Great Vibes)
  tagline: 'célèbrent leur union',
  intro:
    'Nous sommes honorés de partager ce moment unique avec vous. (texte provisoire)',
  rsvpDeadline: '2027-07-14',
  rsvpDeadlineLabel: '14 juillet 2027',
  // Date/heure utilisée pour le compte à rebours (mariage civil et religieux)
  countdownTarget: '2027-08-14T15:00:00+01:00',
  venue: {
    name: 'Domaine de la Roseraie',
    address: 'Adresse à compléter',
    city: 'Ville à compléter',
    // Requête utilisée pour la carte et les liens d'itinéraire.
    mapQuery: 'Domaine de la Roseraie',
    mapUrl: 'https://www.google.com/maps/search/?api=1&query=Domaine+de+la+Roseraie',
    wazeUrl: 'https://waze.com/ul?q=Domaine%20de%20la%20Roseraie&navigate=yes',
  },
  events: [
    {
      id: 'dot',
      label: 'Dot',
      date: '2027-08-13',
      dateLabel: 'Vendredi 13 août 2027',
      time: '15:00',
      timeLabel: '15h00',
      description: 'Cérémonie traditionnelle de la dot. (texte provisoire)',
    },
    {
      id: 'ceremony',
      label: 'Mariage civil et religieux',
      date: '2027-08-14',
      dateLabel: 'Samedi 14 août 2027',
      time: '15:00',
      timeLabel: '15h00',
      description: 'Célébration civile et religieuse de notre union. (texte provisoire)',
    },
    {
      id: 'brunch',
      label: 'Brunch',
      date: '2027-08-15',
      dateLabel: 'Dimanche 15 août 2027',
      time: '11:00',
      timeLabel: '11h00',
      description: 'Brunch de clôture en toute convivialité. (texte provisoire)',
    },
  ],
  // Lien externe (cagnotte / liste de cadeaux) — à renseigner plus tard
  giftUrl: '',
  gallery: {
    // La galerie se ferme 20 mois après l'événement (avril 2029)
    availableUntil: '2029-04-14',
    note: 'Galerie disponible pendant 20 mois après l’événement.',
  },
  contact: {
    email: 'contact@pascaletcandy.fr',
    phone: '+33 0 00 00 00 00',
  },
}
