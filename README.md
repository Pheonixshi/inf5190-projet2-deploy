# Application de Gestion de Pizzeria - INF5190 (Projet 2 - Backend & BD)

Bienvenue dans le dépôt de l'**Application de Gestion de Pizzeria** (**Projet 2 : Backend & BD**), développé dans le cadre du cours **INF5190** à l'UQAM à partir du travail réalisé en **Projet 1**. L'application repose sur une architecture **Single Page Application (SPA)** avec un frontend **React + Vite**, un backend **Node.js / Express**, une base de données **PostgreSQL** ainsi qu'un mécanisme d'**authentification et d'autorisation** (sessions + hachage `bcrypt`).

---

## Table des matières

- [Application de Gestion de Pizzeria - INF5190 (Projet 2 - Backend \& BD)](#application-de-gestion-de-pizzeria---inf5190-projet-2---backend--bd)
  - [Table des matières](#table-des-matières)
  - [Aperçu du Projet](#aperçu-du-projet)
  - [Fonctionnalités et Architecture](#fonctionnalités-et-architecture)
  - [Installation et Configuration](#installation-et-configuration)
    - [Variables d'environnement](#variables-denvironnement)
    - [Initialisation de la base de données PostgreSQL](#initialisation-de-la-base-de-données-postgresql)
  - [Exécution en Local](#exécution-en-local)
    - [Mode unifié (recommandé pour tester / + `/api` + sessions)](#mode-unifié-recommandé-pour-tester---api--sessions)
    - [Mode développement avec proxy Vite](#mode-développement-avec-proxy-vite)
  - [Tests Postman](#tests-postman)
  - [Déploiement et Sécurité](#déploiement-et-sécurité)
    - [Déploiement en production (Render)](#déploiement-en-production-render)
    - [Initialisation de la base distante et création de l'administrateur](#initialisation-de-la-base-distante-et-création-de-ladministrateur)
    - [Vérification en ligne](#vérification-en-ligne)
  - [API REST et démonstration locale](#api-rest-et-démonstration-locale)
    - [Tests Postman](#tests-postman-1)
  - [Membres de l'Équipe](#membres-de-léquipe)

---

## Aperçu du Projet

Cette deuxième étape ajoute au frontend de la pizzeria :
- Une **API REST** côté serveur pour gérer les garnitures (viandes et légumes), les formats/prix et les commandes.
- Le **chargement dynamique** des garnitures, formats, tarifs et commandes depuis le serveur via des requêtes HTTP asynchrones (`fetch`).
- La **persistance des données** dans **PostgreSQL** (suppression du stockage métier uniquement en mémoire).
- L'**authentification** via `/api/login` (vérification du mot de passe haché avec `bcrypt` et gestion de session `express-session`) et l'**autorisation** de la section administration `/api/gestion` (ajout de garniture légume et protection des opérations d'écriture sur `/api/garnitures`).

---

## Fonctionnalités et Architecture

- **Frontend SPA (React + Vite)** :
  - `src/components/Header.jsx` : entête principale de la pizzeria.
  - `src/components/PriceList.jsx` : affichage du menu et des tarifs chargés dynamiquement depuis `/api/formats`.
  - `src/components/PizzaForm.jsx` : sélection des garnitures (viande, légumes) et du format, normalisation des champs et envoi des commandes.
  - `src/components/OrdersList.jsx` : affichage et suppression des commandes synchronisées avec PostgreSQL.
- **Backend (Node.js / Express)** :
  - Point d'entrée `/` servant l'application frontend construite (`dist/`), avec repli SPA pour les routes non-`/api`.
  - Routes API REST sous `/api/...` :
    - `GET/POST /api/garnitures/:categorie(viande|legumes)` et `DELETE /api/garnitures/:categorie/:id` (écritures protégées par session)
    - `GET /api/formats`
    - `GET/POST /api/commandes` et `DELETE /api/commandes/:id`
    - `GET/POST /api/login`, `POST /api/logout`, `GET/POST /api/gestion`
    - `GET /api/health`

```text
pizzeria-app/
├── postman/
│   ├── Pizzeria API.postman_collection.json
│   └── results.json
├── public/
├── server/
│   ├── middleware/requireAuth.js
│   ├── routes/auth.js
│   ├── routes/gestion.js
│   ├── scripts/create-admin.js
│   ├── scripts/init-db.js
│   ├── sql/init.sql
│   ├── db.js
│   ├── package.json
│   ├── server.js
│   ├── start-local-db.ps1
│   ├── views.js
│   └── .env.example
├── src/
│   ├── api.js
│   ├── components/
│   └── App.jsx
├── index.html
├── package.json
├── vite.config.js
└── README.md
```
 
---

## Installation et Configuration

### Variables d'environnement

1. Copier `server/.env.example` vers `server/.env`.

2. Renseigner les variables :

   ```env
    PORT=3000
    NODE_ENV=development
    DATABASE_URL=postgresql://pizza:pizza@127.0.0.1:5432/pizzeria_db
    SESSION_SECRET=dev-secret-change-me
    DATABASE_SSL=false
   ```

   - Les caractères spéciaux du mot de passe doivent être encodés.
   - `DATABASE_SSL` accepte `false` (local), `true` (certificat vérifié) ou `no-verify` (certificat auto-signé).

### Initialisation de la base de données PostgreSQL

Le script de référence est `server/sql/init.sql` (il crée `garnitures`, `formats`, `commandes` et `admins`, et insère les données initiales). `server/schema.sql` est une version réduite historique à ne pas utiliser pour l'initialisation complète.

1. Créer l'utilisateur et la base si nécessaire :  
   ```env
    CREATE USER pizza WITH PASSWORD 'pizza';
    CREATE DATABASE pizzeria_db OWNER pizza ENCODING 'UTF8' TEMPLATE template0;
   ```

2. Installer les dépendances backend, initialiser la base et créer un administrateur :  
   ```env
    cd server
    npm install
    npm run db:init
    npm run create-admin -- admin <mot_de_passe_test>
   ```

Relancer `create-admin` pour un compte existant met à jour son mot de passe (haché avec `bcrypt`).

Sauvegarde (sans les comptes administrateurs) :  
```env
  pg_dump --no-owner --no-privileges --exclude-table-data=admins -f server/sql/backup.sql "<DATABASE_URL>"
```

## Exécution en Local
### Mode unifié (recommandé pour tester / + `/api` + sessions)
1. Construire le frontend depuis la racine :  
  ```env
    npm run build
  ```

2. Démarrer le serveur Express (port `3000`) :  
  ```env
    cd server
    npm run dev
  ```
### Mode développement avec proxy Vite
* Terminal 1 (`server/`) : `npm run dev` (écoute sur `http://localhost:3000`)
* Terminal 2 (racine) : `npm run dev` (écoute sur `http://localhost:5173` et redirige `/api` vers `http://localhost:3000`)

Note sur PostgreSQL local : `server/start-local-db.ps1` cible PostgreSQL 17 ; en local, une instance PostgreSQL existante (par exemple PostgreSQL 19 sur `127.0.0.1:5432`) fonctionne également avec npm `run db:init`.

---

## Tests Postman
Importez `postman/Pizzeria API.postman_collection.json` dans Postman ou exécutez-le via Newman avec PostgreSQL, le serveur et un compte administrateur actif. La collection vérifie :  

* le rejet `401` en écriture sans session sur `/api/garnitures/viande` ;
* la connexion par session (`POST /api/login`) et la déconnexion (`POST /api/logout`) ;
* le CRUD des garnitures (`viande` et `legumes`), les formats/tarifs et la création/suppression d'une commande de test.

Depuis server/ :  
  ```env
  npx newman run "../postman/Pizzeria API.postman_collection.json" `
  --env-var "adminUsername=admin" `
  --env-var "adminPassword=ChangeMe123!" `
  --reporters cli,json `
  --reporter-json-export "../postman/results.json"
  ```

  Ou via `npm run test:api` (le dernier rapport est conservé dans `postman/results.json`).

---

## Déploiement et Sécurité

* En production (`NODE_ENV=production`), `SESSION_SECRET` est obligatoire, trust proxy est activé et le cookie de session utilise `secure: true`.
* Vérifier avant chaque push que `server/.env` n'est pas suivi par Git et qu'aucun mot de passe réel n'est inscrit dans la collection Postman.

### Déploiement en production (Render)
* Dépôt source & miroir : le dépôt de référence reste sur GitLab UQAM (`gitlab.info.uqam.ca:shi.tengxin/inf5190-projet1.git`). Comme Render ne peut pas autoriser directement le GitLab auto-hébergé de l'UQAM, la branche main est mise en miroir sur un dépôt privé GitHub (`https://github.com/Pheonixshi/inf5190-projet2-deploy`) pour le déploiement.
* Architecture déployée : déploiement unifié sur un seul Web Service Render (`https://inf5190-projet2-deploy.onrender.com`) afin de garder le frontend (`dist/`), l'API (`/api/*`) et les cookies de session `express-session` sur la même origine HTTPS.
* Paramètres du Web Service :
  - Root Directory : vide (racine du dépôt)
  - Runtime : Node
  - Build Command :  
    `npm install --include=dev && npm run build && npm --prefix server install`
  - Start Command : `node server/server.js`
* Variables d'environnement en production :  
  - `NODE_ENV=production`
  - `DATABASE_URL=<Internal Database URL de Render PostgreSQL>`
  - `DATABASE_SSL=no-verify`
  - `SESSION_SECRET=<chaîne aléatoire >= 32 caractères>`
* Base de données managée : instance PostgreSQL Render dans la même région que le Web Service (ex. `pizzeria_db_sqtx`), avec `Storage Autoscaling` et `High Availability` désactivés pour l'usage académique.

### Initialisation de la base distante et création de l'administrateur
Depuis la racine du dépôt en local (PowerShell), en utilisant l'External Database URL (avec domaine `.render.com`, car l'hôte interne `dpg-...-a` n'est pas résolu hors du réseau Render) :  
   ```env
    $env:DATABASE_URL="<External_Database_URL_Render>"
    $env:DATABASE_SSL="no-verify"
    node -e "const fs=require('fs');const {Client}=require('./server/node_modules/pg');(async()=>{const c=new Client({connectionString:process.env.DATABASE_URL,ssl:{rejectUnauthorized:false}});await c.connect();await c.query(fs.readFileSync('server/sql/init.sql','utf8'));console.log('INIT_OK');await c.end();})().catch(e=>{console.error(e);process.exit(1);});"
    node server/scripts/create-admin.js admin "<mot_de_passe_admin_prod>"
    Remove-Item Env:DATABASE_URL,Env:DATABASE_SSL
   ```

### Vérification en ligne
1. Vérifier `https://inf5190-projet2-deploy.onrender.com/api/health` (HTTP `200`).  
2. Ouvrir `https://inf5190-projet2-deploy.onrender.com/` et vérifier le chargement dynamique, la création/suppression d'une commande et la persistance après rechargement.  
3. Ouvrir `https://inf5190-projet2-deploy.onrender.com/api/login`, se connecter avec le compte administrateur créé en production et vérifier l'accès à /api/gestion ainsi que le rejet 401 sans session en écriture.

Note: Les identifiants de test de l'administrateur sont fournis séparément via Moodle (ne pas les inscrire dans le dépôt).

---

## API REST et démonstration locale

Le serveur Express utilise PostgreSQL 17. Le script initialise au premier lancement une instance dédiée stockée dans `server/.postgres-data`, limitée à `127.0.0.1:5433`, puis crée `pizzeria_db` et `server/.env`. Ces fichiers locaux sont ignorés par Git. Le serveur crée les tables et les garnitures initiales au démarrage. Le schéma se trouve aussi dans `server/schema.sql`.

Dans un terminal :

```powershell
powershell -ExecutionPolicy Bypass -File .\server\start-local-db.ps1
cd server
npm install
npm run dev
```

Dans un deuxième terminal, à la racine du projet :

```powershell
npm run dev
```

Ouvre `http://localhost:5173`. Le menu, les choix de garnitures et les formats sont chargés de l’API; les commandes sont enregistrées et relues dans PostgreSQL. Les routes sont `GET/POST /api/garnitures/viande`, `GET/POST /api/garnitures/legumes`, `DELETE /api/garnitures/:categorie/:id`, `GET /api/formats`, `GET/POST /api/commandes` et `DELETE /api/commandes/:id`.

### Tests Postman

Les appels ont été exécutés manuellement dans Postman sur le serveur local (`http://localhost:3000`), avec PostgreSQL en marche. Les requêtes proviennent de la collection `postman/Pizzeria API.postman_collection.json`, complétée par quelques appels manuels. Les captures d’écran se trouvent dans `postman/captures/`.

| Test | Requête | Résultat attendu | Capture |
|---|---|---|---|
| Gestion sans connexion | `GET /api/gestion` | 302 vers `/api/login` | [Voir](postman/captures/01-gestion-sans-session.png) |
| Ajout de garniture sans connexion | `POST /api/garnitures/viande` | 401 | [Voir](postman/captures/02-ajout-sans-session.png) |
| Suppression de garniture sans connexion | `DELETE /api/garnitures/viande/:id` | 401 | [Voir](postman/captures/03-suppression-sans-session.png) |
| Connexion avec un mot de passe incorrect | `POST /api/login` | 401 et message d’erreur | [Voir](postman/captures/04-connexion-incorrecte.png) |
| Connexion valide | `POST /api/login` | 302 vers `/api/gestion` | [Voir](postman/captures/05-connexion-valide.png) |
| Gestion après la connexion | `GET /api/gestion` | 200 | [Voir](postman/captures/06-gestion-autorisee.png) |
| Consultation des viandes | `GET /api/garnitures/viande` | 200 | [Voir](postman/captures/07-liste-viandes.png) |
| Ajout d’une viande | `POST /api/garnitures/viande` | 201 | [Voir](postman/captures/08-ajout-viande.png) |
| Suppression d’une viande | `DELETE /api/garnitures/viande/:id` | 204 | [Voir](postman/captures/09-suppression-viande.png) |
| Consultation des légumes | `GET /api/garnitures/legumes` | 200 | [Voir](postman/captures/10-liste-legumes.png) |
| Ajout d’un légume | `POST /api/garnitures/legumes` | 201 | [Voir](postman/captures/11-ajout-legume.png) |
| Suppression d’un légume | `DELETE /api/garnitures/legumes/:id` | 204 | [Voir](postman/captures/12-suppression-legume.png) |
| Consultation des formats et prix | `GET /api/formats` | 200 | [Voir](postman/captures/13-formats.png) |
| Ajout d’une commande | `POST /api/commandes` | 201 | [Voir](postman/captures/14-ajout-commande.png) |
| Consultation des commandes | `GET /api/commandes` | 200 | [Voir](postman/captures/15-liste-commandes.png) |

---

## Membres de l'Équipe

* **Tengxin Shi** : Coordination générale, point d'entrée SPA (/), déploiement, intégration et dépôt Git

* **Zakaria Khelfa** : Authentification (/api/login), autorisation (/api/gestion), gestion de session et synchronisation des commandes

* **Calin Ciurca** : API REST (garnitures viande/légumes, formats/prix, commandes) et chargement dynamique frontend

* **Zachary Miron** : Base de données PostgreSQL (schéma, données initiales, script bcrypt de création d'administrateur)