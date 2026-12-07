# Guide d’administration — Site Pascal & Candy

Ce guide explique comment gérer le site au quotidien. Aucune connaissance technique n’est requise.

## 1. Se connecter

- Ouvrez `https://VOTRE-SITE/admin/login`
- Entrez l’e-mail et le mot de passe qui vous ont été fournis.
- En cas d’oubli du mot de passe : réinitialisation depuis le tableau de bord Supabase (ou demandez au développeur).

## 2. Gérer les invités

Menu **Invités** (page d’accueil de l’admin) :

- **Ajouter** : remplissez prénom, nom, foyer (ex. « Famille Dupont »), nombre de places, puis « Ajouter ».
- **Modifier / Supprimer** : boutons sur chaque ligne.
- **Import CSV** : préparez un fichier avec les colonnes `nom,prenom,foyer,places` (virgule ou point-virgule), puis importez-le. Utile pour charger la liste d’un coup.
- **Téléch. invit.** : compteur de téléchargements de l’invitation par invité.

> C’est cette liste qui permet aux invités de retrouver leur nom sur la page « Mon invitation ».

## 3. Suivre les réponses (RSVP)

Menu **Réponses RSVP** :

- Tableau de toutes les réponses (présence, événements, accompagnants, menu, allergies, message).
- Filtres par présence et par événement.
- Totaux en haut : présents, absents, peut-être, nombre de personnes attendues, menus/allergies.
- **Export CSV / Export Excel** : télécharge la liste filtrée.

## 4. La galerie photo

Menu **Galerie** (admin) :

- **Code d’accès** : définissez un code (≥ 4 caractères) et enregistrez. Le code est stocké de façon sécurisée (haché) ; il ne peut pas être relu, seulement remplacé. Communiquez ce code aux invités.
- **Ouverture** : activez « Galerie ouverte » pour rendre la galerie accessible avec le code. Vous pouvez aussi programmer une date d’ouverture.
- **Albums** : créez des albums (Cérémonie, Cocktail, Soirée, Portraits…), renommez/supprimez.
- **Photos** : « Ajouter des photos » dans un album (plusieurs à la fois). Vous pouvez masquer une photo (elle disparaît côté invités) ou la supprimer.
- **Statistiques** : nombre de photos, visites, téléchargements.

Côté invités (`/galerie`) : ils saisissent le code, puis peuvent voir, sélectionner et télécharger les photos (ZIP par album ou sélection). La galerie se ferme automatiquement 20 mois après le mariage.

## 5. Paramètres

Menu **Paramètres** :

- **Date limite RSVP** : après cette date, le formulaire se ferme automatiquement (les invités voient un message).
- **Date de l’événement** : utilisée pour la fermeture automatique de la galerie.
- **Lien de la cagnotte / liste de cadeaux** : collez l’URL ; le bouton s’affichera sur la page « Infos pratiques ».

> Les textes et dates affichés sur le site (titres, programme, lieu…) se modifient dans les fichiers de contenu du site (`src/content/`). Demandez au développeur pour un changement de texte/date sur les pages.

## 6. Conseils

- Vérifiez le formulaire RSVP avec un test, puis supprimez la réponse de test dans Supabase si besoin.
- Avant d’ouvrir la galerie, testez le code sur `/galerie`.
- Gardez votre mot de passe admin privé. Le site est configuré pour ne pas être indexé par Google (`noindex`).
- En cas de souci (envoi RSVP, code galerie, upload) : vérifiez que la configuration Supabase est bien en place (voir README). 