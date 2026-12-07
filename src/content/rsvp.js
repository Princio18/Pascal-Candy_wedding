// Textes et options du formulaire RSVP (provisoire).
export const rsvpContent = {
  title: 'Confirmer ma présence',
  intro:
    'Votre présence compte beaucoup pour nous. Merci de nous répondre avant le 14 juillet 2027.',
  closedTitle: 'Les confirmations sont closes',
  closedText:
    'La date limite de réponse est dépassée. Pour toute question, contactez-nous directement.',
  successTitle: 'Merci pour votre réponse !',
  successText:
    'Votre confirmation a bien été enregistrée. Nous avons hâte de vous retrouver.',
  submitLabel: 'Envoyer ma réponse',
  submittingLabel: 'Envoi en cours…',
  invitationCta: 'Voir mon invitation',
  demoMode:
    "Mode démo : Supabase n'est pas configuré. Le formulaire s'affichera mais l'envoi échouera tant que les clés ne sont pas renseignées (.env.local).",
  fields: {
    fullName: 'Nom et prénom *',
    fullNamePlaceholder: 'Ex. Marie Dupont',
    contact: 'E-mail ou téléphone *',
    contactPlaceholder: 'vous@email.com ou 06 00 00 00 00',
    attendance: 'Votre présence *',
    eventsLegend: 'À quels événements serez-vous présent(e) ? *',
    companionCount: "Nombre d'accompagnants",
    companionsTitle: 'Prénoms des accompagnants',
    companionLabel: 'Accompagnant',
    companionPlaceholder: 'Prénom et nom',
    menuNotes: 'Préférences de menu (par personne)',
    menuNotesPlaceholder: 'Ex. 1 menu poisson, 1 menu végétarien…',
    allergies: 'Allergies ou régimes alimentaires',
    allergiesPlaceholder: 'Précisez ici les allergies ou régimes à respecter',
    message: 'Un message pour les mariés (optionnel)',
    messagePlaceholder: 'Votre petit mot…',
    required: '* Champs obligatoires',
  },
  errors: {
    fullName: 'Indiquez votre nom et prénom.',
    contactRequired: 'Indiquez un e-mail ou un numéro de téléphone.',
    contactInvalid: 'Entrez un e-mail valide ou un numéro de téléphone.',
    attendance: 'Choisissez une option.',
    events: 'Sélectionnez au moins un événement.',
    max300: '300 caractères maximum.',
    max500: '500 caractères maximum.',
    generic: "Une erreur est survenue.",
  },
  attendanceOptions: [
    { value: 'yes', label: 'Oui, avec joie' },
    { value: 'no', label: 'Non, malheureusement' },
    { value: 'maybe', label: 'Peut-être' },
  ],
  eventOptions: [
    { id: 'dot', label: 'Dot (vendredi 13 août)' },
    { id: 'ceremony', label: 'Mariage civil et religieux (samedi 14 août)' },
    { id: 'brunch', label: 'Brunch (dimanche 15 août)' },
  ],
}
