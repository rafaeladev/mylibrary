# Bibliela

Bibliela est ma bibliothèque personnelle en ligne. Chaque livre, BD, comic ou manga y a sa couverture, sa note sur cinq étoiles, mon avis, et un statut qui indique s'il est sur l'étagère ou prêté.

## Fonctionnalités

- Étagère de livres avec pagination, adaptée au mobile, à la tablette et à l'ordinateur.
- Filtres par auteur ou autrice, type et catégorie, ou pour n'afficher que les coups de cœur ou les livres présents.
- Fiche détaillée de chaque livre.
- Ajout, modification et suppression d'un livre, réservés à son propriétaire une fois connecté.
- Recherche automatique de la couverture à partir du titre, via Google Books puis Open Library en secours.
- Connexion avec un compte GitHub ou Google.
- Page « À propos » animée avec GSAP.

## Stack technique

- [Next.js 15](https://nextjs.org/) et React 19 (App Router pour les pages, Pages Router pour les routes d'API), TypeScript
- [Prisma](https://www.prisma.io/) sur PostgreSQL (Neon, via Vercel)
- [NextAuth](https://next-auth.js.org/) pour l'authentification OAuth
- Tailwind CSS, composants [shadcn/ui](https://ui.shadcn.com/) et Radix
- react-hook-form et Zod pour le formulaire
- GSAP pour les animations
- Vitest pour les tests

## Installation

Il faut Node.js et une base PostgreSQL.

```bash
git clone https://github.com/rafaeladev/mylibrary.git
cd mylibrary
npm install
```

`npm install` lance aussi `prisma generate`, qui crée le client Prisma.

Copiez ensuite le modèle de configuration et remplissez les valeurs :

```bash
cp .env.example .env
```

Appliquez les migrations à votre base, puis démarrez le serveur de développement :

```bash
npx prisma migrate deploy
npm run dev
```

Le site est alors disponible sur http://localhost:3000.

## Variables d'environnement

Toutes sont listées dans [.env.example](.env.example).

| Variable | Rôle |
| --- | --- |
| `POSTGRES_PRISMA_URL` | Connexion PostgreSQL poolée, utilisée par l'application |
| `POSTGRES_URL_NON_POOLING` | Connexion directe, utilisée par les migrations Prisma |
| `NEXTAUTH_URL` | URL du site (http://localhost:3000 en local) |
| `NEXTAUTH_SECRET` | Secret des sessions ; obligatoire en production |
| `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET` | Application OAuth GitHub |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Application OAuth Google |
| `GOOGLE_BOOKS_API_KEY` | Facultative ; sans elle, la recherche de couverture passe par le quota anonyme de Google puis par Open Library |

Le fichier `.env` n'est jamais commité.

## Scripts

| Commande | Effet |
| --- | --- |
| `npm run dev` | Serveur de développement |
| `npm run build` | Build de production |
| `npm start` | Lance le build de production |
| `npm run lint` | ESLint |
| `npm test` | Tests Vitest |
| `npm run test:watch` | Tests en mode surveillance |

## Tests

Les tests couvrent la logique sortie des composants : validation et préparation des données du formulaire (`src/lib/bookForm.ts`), enregistrement d'un livre (`src/lib/saveBook.ts`) et recherche de couverture (`src/lib/findCover.ts`). Ils tournent sans base de données ni accès réseau.

## Organisation du code

```
prisma/              schéma et migrations
src/app/             pages (accueil, à propos, fiche, ajout, modification)
src/pages/api/       routes d'API (livres, auteurs, catégories, types, couverture, auth)
src/components/      composants d'interface
src/components/form/ formulaire d'ajout et de modification
src/lib/             logique partagée et testée, client Prisma, NextAuth
src/models/          requêtes Prisma réutilisées par les routes
```

## Historique

La version du site écrite avant le travail assisté par IA est conservée sous le tag `v1-avant-ia` et sur la branche `archive/avant-ia`.
