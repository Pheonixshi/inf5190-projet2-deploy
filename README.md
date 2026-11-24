# Application de Gestion de Pizzeria - INF5190 (Projet 2 - Backend & BD)

Bienvenue dans le dépôt de l'**Application de Gestion de Pizzeria** (**Projet 2 : Backend & BD**), développé dans le cadre du cours **INF5190** à l'UQAM à partir du travail réalisé en **Projet 1**. L'application repose sur une architecture **Single Page Application (SPA)** avec un frontend **React + Vite**, un backend **Node.js / Express**, une base de données **PostgreSQL** ainsi qu'un mécanisme d'**authentification et d'autorisation** (sessions + hachage `bcrypt`).

---

## Table des matières

- [Aperçu du Projet](#aperçu-du-projet)
- [Fonctionnalités et Architecture](#fonctionnalités-et-architecture)
- [Architecture de Déploiement](#architecture-de-déploiement)
- [Installation et Configuration](#installation-et-configuration)
  - [Prérequis](#prérequis)
  - [Configuration des variables d'environnement](#configuration-des-variables-denvironnement)
  - [Initialisation de la base de données PostgreSQL](#initialisation-de-la-base-de-données-postgresql)
- [Exécution en Local](#exécution-en-local)
- [Plateforme d'Hébergement et URL Publique](#plateforme-dhébergement-et-url-publique)
- [Règles de Contribution, Sécurité et Livrables](#règles-de-contribution-sécurité-et-livrables)

---

## Aperçu du Projet

Cette deuxième étape ajoute au frontend de la pizzeria :
- Une **API REST** côté serveur pour gérer les garnitures (viandes et légumes), les formats/prix et les commandes.
- Le **chargement dynamique** des garnitures, formats, tarifs et commandes depuis le serveur via des requêtes HTTP asynchrones (`Fetch` / `Axios`).
- La **persistance des données** dans **PostgreSQL** (suppression du stockage métier uniquement en mémoire).
- L'**authentification** via `/api/login` (vérification du mot de passe haché avec `bcrypt` et gestion de session) et l'**autorisation** de la section administration `/api/gestion` (ajout de garniture légume et protection des opérations d'ajout/suppression de garnitures).

---

## Fonctionnalités et Architecture

- **Frontend SPA (React + Vite)** :
  - `Header.jsx` : entête principale de la pizzeria.
  - `PriceList.jsx` : affichage du menu et des tarifs chargés dynamiquement.
  - `PizzaForm.jsx` : sélection des garnitures (viande, légumes) et du format, puis envoi des commandes à l'API.
  - `OrdersList.jsx` : affichage et gestion des commandes synchronisées avec le serveur.
- **Backend (Node.js / Express)** :
  - Point d'entrée `/` servant l'application frontend construite (`dist/`).
  - Routes API REST sous `/api/...` (garnitures viande/légumes, commandes, formats).
  - Authentification `/api/login` et espace d'administration protégé `/api/gestion`.

```text
pizzeria-app/
├── src/                   # Code source frontend React
├── dist/                  # Build de production généré par Vite
├── server/                # Backend Node.js / Express
│   ├── server.js          # Point d'entrée Express et service de la SPA
│   ├── package.json
│   ├── .env.example       # Modèle de variables d'environnement (sans secrets)
│   └── .gitignore
├── index.html
├── package.json
├── vite.config.js         # Proxy /api en développement local
└── README.md

---

## Membres de l'Équipe

* **Tengxin Shi** : Architecture globale, `Header.jsx`, Layout CSS & Intégration Git
* **Zakaria Khelfa** : Composant `PriceList.jsx`
* **Calin Ciurca** : Composant `PizzaForm.jsx`
* **Zachary Miron** : Composant `OrdersList.jsx`