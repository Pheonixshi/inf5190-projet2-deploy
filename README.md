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
  - [Tests Postman et Newman](#tests-postman-et-newman)
  - [Déploiement et Sécurité](#déploiement-et-sécurité)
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
    npm run create-admin -- admin ChangeMe123!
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

## Tests Postman et Newman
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

---

## Membres de l'Équipe

- **Tengxin Shi** : Coordination générale, point d'entrée SPA (`/`), déploiement, intégration et dépôt Git
- **Zakaria Khelfa** : Authentification (`/api/login`), autorisation (`/api/gestion`), gestion de session et synchronisation des commandes
- **Calin Ciurca** : API REST (garnitures viande/légumes, formats/prix, commandes) et chargement dynamique frontend
- **Zachary Miron** : Base de données PostgreSQL (schéma, données initiales, script `bcrypt` de création d'administrateur)