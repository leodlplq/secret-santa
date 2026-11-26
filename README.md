# Secret Santa

Petite application web pour organiser un Secret Santa en famille : tirage au sort
côté organisateur, puis un **lien personnel** par participant qui révèle à qui il
doit offrir un cadeau.

- Next.js 15 (App Router) + TypeScript
- Tailwind CSS + composants shadcn/ui (thème Noël, clair uniquement)
- Polices auto-hébergées : Geist et Fraunces (fichiers et licences OFL dans `src/app/fonts`)
- SQLite (aucun service externe) + Drizzle ORM
- Déploiement prévu sur une instance Coolify self-hosted

## Fonctionnement

1. L'organisateur se connecte à `/admin` avec un mot de passe unique.
2. Il crée un Secret Santa (nom, date optionnelle, règles optionnelles) et ajoute
   les participants.
3. Il clique sur **Valider et tirer au sort** : les participants sont verrouillés
   et chaque personne reçoit une affectation définitive.
4. Il copie chaque lien personnel depuis `/admin/santas/<id>/liens` et l'envoie
   en privé (WhatsApp, SMS…).
5. Chaque participant ouvre son lien, appuie sur **Voir à qui j'offre** et
   découvre le nom, avec un peu de confetti de Noël.

Les liens sont des tokens aléatoires de 160 bits : impossible de les deviner ou
de les énumérer. Un lien peut être régénéré à tout moment (l'ancien cesse alors
de fonctionner).

## Démarrage local

Prérequis : Node 22+ et pnpm 10 (via Corepack, version épinglée dans `packageManager`).

```bash
corepack enable
pnpm install
cp .env.example .env.local
pnpm hash-password "mon-mot-de-passe"   # génère ADMIN_PASSWORD_HASH + SESSION_SECRET
# colle les valeurs dans .env.local
pnpm dev
```

Ouvrir http://localhost:3000.

> **Piège des fichiers `.env`** : Next.js interprète les `$` (dotenv-expand). Dans
> `.env` / `.env.local`, le hash bcrypt doit être écrit avec des `$` échappés :
> `\$2b\$12\$...`. Dans Coolify (ou toute variable d'environnement système), colle
> la version brute, sans échappement. `pnpm hash-password` affiche les deux.

Les migrations SQL sont appliquées automatiquement au démarrage du serveur
(`src/instrumentation.ts`). Après une modification du schéma :

```bash
pnpm db:generate
```

## Scripts

| Commande | Rôle |
|---|---|
| `pnpm dev` | Serveur de développement |
| `pnpm build` / `pnpm start` | Build et serveur de production |
| `pnpm typecheck` | Vérification TypeScript |
| `pnpm test` | Tests du moteur de tirage (Vitest) |
| `pnpm db:generate` | Génère une migration Drizzle |
| `pnpm hash-password` | Génère le hash admin + un secret de session |

## Variables d'environnement

| Variable | Obligatoire | Description |
|---|---|---|
| `ADMIN_PASSWORD_HASH` | oui | Hash bcrypt du mot de passe admin |
| `SESSION_SECRET` | oui en prod | Secret de signature du cookie (16+ caractères) |
| `BASE_URL` | oui | URL publique, ex. `https://santa.leodelplanque.fr` |
| `DATABASE_PATH` | non | Chemin SQLite, défaut `./data/app.db` (prod : `/data/app.db`) |
| `DRAW_STRATEGY` | non | Stratégie de tirage, défaut `random` |

## Déploiement sur Coolify

1. **Application** : nouvelle ressource depuis le dépôt Git, type *Dockerfile*.
2. **Port** : `3000`.
3. **Variables d'environnement** (onglet *Environment Variables*) :
   - `BASE_URL=https://santa.leodelplanque.fr`
   - `ADMIN_PASSWORD_HASH=<hash brut>`
   - `SESSION_SECRET=<secret>`
   - `DATABASE_PATH=/data/app.db`
4. **Stockage persistant** : volume monté sur `/data` (indispensable, sinon la
   base est perdue à chaque redéploiement).
5. **Réplicas** : `1` (SQLite ne supporte pas plusieurs instances en écriture).
6. **Domaine** : `santa.leodelplanque.fr`, certificat Let's Encrypt géré par
   Coolify/Traefik.
7. **Healthcheck** : `/api/health` (déjà dans le Dockerfile et exposé par l'app).

Le conteneur applique les migrations au démarrage et tourne en utilisateur non
root. L'image est basée sur Debian slim (et non Alpine) car `better-sqlite3` est
un module natif.

### Sauvegardes

Deux filets de sécurité :

- sauvegarde planifiée du volume `/data` dans Coolify (le plus simple) ;
- copie du fichier `/data/app.db` (ou des trois fichiers `app.db`,
  `app.db-wal`, `app.db-shm`) après un arrêt propre du conteneur.

Pour restaurer : déposer le fichier `app.db` dans le volume `/data` et redémarrer.

## Sécurité

- Liens à 160 bits, non énumérables ; page en `Cache-Control: no-store`,
  `Referrer-Policy: no-referrer` et `X-Robots-Tag: noindex` ; `robots.txt`
  bloque tout le site.
- Cookie de session `httpOnly`, `secure` en production, `sameSite=lax`, 7 jours.
- Rate limiting du login : 5 tentatives / 15 min / IP (en mémoire, adapté à une
  instance unique).
- Aucune donnée sensible stockée : pas d'email, pas de téléphone.
- Les tokens apparaissent dans les logs du reverse proxy : acceptable ici, et
  un bouton permet de régénérer un lien compromis.

## Ajouter une stratégie de tirage

Le moteur est isolé dans `src/lib/draw` :

```
types.ts     → types DrawStrategy / DrawContext / DrawResult
random.ts    → stratégie par défaut (sans point fixe)
validate.ts  → garde-fou exécuté après chaque tirage
index.ts     → registre + point d'entrée drawAssignments()
```

Pour changer d'algorithme (par exemple interdire certains binômes) :

1. créer un fichier exportant un `DrawStrategy` ;
2. l'ajouter au registre dans `index.ts` ;
3. l'activer avec `DRAW_STRATEGY=<nom>`.

Le contexte (`DrawContext.exclusions`) est déjà prévu et validé, sans impact sur
le reste de l'application.

## Structure

```
src/
├── app/
│   ├── page.tsx                 accueil public
│   ├── s/[token]/page.tsx       révélation personnelle
│   ├── admin/login/             connexion
│   ├── admin/(protected)/       espace organisateur (protégé)
│   └── api/health/              healthcheck
├── components/
│   ├── ui/                      composants shadcn/ui
│   ├── reveal-card.tsx          carte + flip 3D
│   ├── christmas-confetti.tsx   confetti canvas
│   └── admin/                   écrans du backoffice
└── lib/
    ├── db/                      schéma Drizzle + connexion + migrations
    ├── auth/                    session, mot de passe, rate limit
    ├── draw/                    moteur de tirage
    ├── actions/                 server actions
    └── queries.ts               lectures SQL
```
