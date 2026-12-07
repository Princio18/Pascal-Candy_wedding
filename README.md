# Pascal & Candy — Site de mariage

Site web de mariage (React + Vite), mobile-first, interface en français (i18n FR/EN prêt).  
Fonctions : 7 pages publiques, RSVP (Supabase), invitation PDF personnalisée, galerie privée par code, espace admin.

## Prérequis

- Node.js 20+ (testé avec Node 24) et npm
- Un projet [Supabase](https://supabase.com) (gratuit) pour le RSVP / l’admin / la galerie

## Installation

```bash
git clone https://github.com/Princio18/Pascal-Candy_wedding.git
cd Pascal-Candy_wedding
npm install
```

## Configuration (variables d'environnement)

Copiez le fichier d'exemple puis renseignez les valeurs :

```bash
# Windows PowerShell
Copy-Item .env.example .env.local
```

`.env.local` :

```env
VITE_SUPABASE_URL=https://VOTRE_PROJET.supabase.co
VITE_SUPABASE_ANON_KEY=VOTRE_CLE_ANON
VITE_SITE_URL=http://localhost:5173
```

- `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY` : dans Supabase → Project Settings → API.
- `VITE_SITE_URL` : URL publique (utilisée pour le QR code de l’invitation).
- Ne commitez jamais `.env.local` (déjà ignoré).

> Sans Supabase, les pages statiques fonctionnent, mais le RSVP, l’invitation (recherche), l’admin et la galerie affichent un message “non configuré”.

## Base de données (Supabase)

1. Créez un projet Supabase.
2. Dans **SQL Editor**, exécutez dans l’ordre :
   - `supabase/migrations/0001_init.sql` (tables, RLS, fonctions)
   - `supabase/migrations/0002_gallery.sql` (galerie, bucket, stats)
   - `supabase/seed.sql` (données de démo : 5 invités, 2 albums) — optionnel.
3. **Auth** : dans Authentication → Users, créez un utilisateur (email + mot de passe) pour l’admin (pas d’inscription publique dans l’app).

## Edge Functions (galerie)

La galerie privée repose sur 3 Edge Functions (vérification du code, médias signés, ZIP) :

```bash
# nécessite le CLI Supabase et un projet lié
supabase functions deploy verify-gallery-code
supabase functions deploy gallery-media
supabase functions deploy gallery-zip
```

Secret recommandé (sinon la service role key est utilisée pour signer les tokens) :

```bash
supabase secrets set GALLERY_TOKEN_SECRET=une_longue_valeur_aleatoire
```

## Lancer le projet

```bash
npm run dev          # http://localhost:5173
npm run build        # build de production (dist/)
npm run preview      # prévisualiser le build
npm run lint         # lint (oxlint)
npm run format       # formater (Prettier)
```

## Utilisation de l’administration

- Connexion : `/admin/login` (compte créé dans Supabase Auth).
- Invités : ajout/modif/suppression, import CSV (`nom,prenom,foyer,places`), compteur de téléchargements.
- Réponses RSVP : filtre, totaux, export CSV/Excel.
- Galerie : albums, dépôt photos, masquage, code d’accès (haché), ouverture/fermeture, stats.
- Paramètres : date limite RSVP, date événement, lien cagnotte.

Guide détaillé : [`docs/GUIDE_ADMIN.md`](docs/GUIDE_ADMIN.md).

## Personnaliser le contenu

Tout le texte/dates est centralisé dans `src/content/` :

- `event.js` : noms, dates, lieu, hashtag, contact, lien cadeaux, date limite.
- `story.js`, `program.js`, `infos.js`, `faq.js`, `rsvp.js`, `invitation.js`.

Images : `public/images/hero.jpg` (photo d’accueil) et `public/favicon.svg`.  
Thème (couleurs/polices) : `src/index.css` (tokens Tailwind v4).  
Note : les dates sont aussi lues côté serveur (table `settings`) pour la clôture RSVP / galerie — gardez-les cohérentes.

## Déploiement (plus tard)

Build statique (`npm run build` → `dist/`). Hébergeable sur Netlify/Vercel/Cloudflare Pages.  
Pensez à définir les variables `VITE_*` dans la plateforme, à mettre `VITE_SITE_URL` sur l’URL finale, et à autoriser le domaine dans Supabase (Auth → URL Configuration). Le site est `noindex` (meta + robots.txt) tant que vous ne souhaitez pas l’indexer.

## Structure

```
src/
  components/    ui/, layout/, home/
  pages/         pages publiques + admin/
  content/       textes & données (event, story, program, infos, faq, rsvp, invitation)
  lib/           supabase, rsvp, guests, gallery, admin, export, calendar, pdf/, utils
  hooks/         usePageTitle
  i18n/          config i18next (fr par défaut, en prêt)
  locales/       fr.json, en.json
supabase/
  migrations/    0001_init.sql, 0002_gallery.sql
  functions/     verify-gallery-code, gallery-media, gallery-zip
  seed.sql
docs/            GUIDE_ADMIN.md
```
