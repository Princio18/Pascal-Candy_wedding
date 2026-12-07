# Pascal & Candy — Site de mariage

Site web de mariage (React + Vite), interface en français, mobile-first.

## Prérequis

- Node.js 20+ (testé avec Node 24)
- npm

## Installation

```bash
npm install
```

## Configuration (variables d'environnement)

Copie le fichier d'exemple puis renseigne les valeurs :

```bash
cp .env.example .env.local
```

Variables :

- `VITE_SUPABASE_URL` : URL du projet Supabase (obligatoire à partir de la Phase 4)
- `VITE_SUPABASE_ANON_KEY` : clé anon Supabase (obligatoire à partir de la Phase 4)
- `VITE_SITE_URL` : URL publique du site (optionnel, défaut `http://localhost:5173`)

> Tant que Supabase n'est pas configuré, les fonctionnalités RSVP / admin / galerie ne sont pas actives. Les pages statiques fonctionnent sans.

## Commandes

```bash
npm run dev          # serveur de développement (http://localhost:5173)
npm run build        # build de production (dossier dist/)
npm run preview      # prévisualiser le build
npm run lint         # lint (oxlint)
npm run format       # formater le code (Prettier)
npm run format:check # vérifier le formatage
```

## Stack

- React 19 + Vite 8 (JavaScript)
- Tailwind CSS 4 (tokens de thème dans `src/index.css`)
- React Router, Framer Motion
- React Hook Form + Zod
- @react-pdf/renderer (invitation PDF)
- Supabase (base de données, auth, storage) — à configurer

## Structure

```
src/
  components/    ui/, layout/, home/, invitation/, gallery/, admin/
  pages/         (pages publiques + admin/)
  content/       textes et données (event.js, story.js, program.js, faq.js)
  lib/           supabase.js, utils.js, pdf/
  hooks/
  styles/
supabase/
  migrations/    schéma SQL
  functions/     Edge Functions
```

## Contenu à personnaliser

Les textes/dates provisoires sont centralisés dans `src/content/` (notamment `event.js`). Remplacez-les par les informations réelles.
