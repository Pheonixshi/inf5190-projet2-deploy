# Application de Gestion de Pizzeria - INF5190(Projet 1)

Bienvenue dans le dépôt du **Projet 1 : Application de Gestion de Pizzeria**, développé dans le cadre du cours de développement web à l'UQAM. Ce projet est une application web monopage interactive construite avec **React** et **Vite**.

---

## Table des matières

- [Application de Gestion de Pizzeria - INF5190(Projet 1)](#application-de-gestion-de-pizzeria---inf5190projet-1)
  - [Table des matières](#table-des-matières)
  - [Aperçu du Projet](#aperçu-du-projet)
  - [Fonctionnalités Principales](#fonctionnalités-principales)
  - [Architecture \& Composants](#architecture--composants)
  - [Technologies Utilisées](#technologies-utilisées)
  - [Installation et Lancement](#installation-et-lancement)
    - [Prérequis](#prérequis)
    - [Étapes d'installation](#étapes-dinstallation)
  - [Règles de Contribution \& Git](#règles-de-contribution--git)
  - [Membres de l'Équipe](#membres-de-léquipe)

---

## Aperçu du Projet

L'application permet aux employés de la pizzeria d'afficher le menu avec ses tarifs, d'enregistrer de nouvelles commandes personnalisées (formats, garnitures de viandes et légumes) et de gérer la liste des commandes en cours avec suppression dynamique.

---

## Fonctionnalités Principales

* **Entête (Header)** : Affichage du titre principal de la pizzeria.
* **Menu & Grille de Prix (PriceList)** : Consultation rapide des formats de pizzas et des tarifs des garnitures.
* **Prise de Commande (PizzaForm)** :
  * Sélection du format (Petite, Moyenne, Grande - Sélection unique).
  * Choix de la garniture de viande (Sélection unique).
  * Choix des garnitures de légumes (Sélection multiple).
  * Ajout de la commande à la liste en temps réel via le bouton **`[ Commander ]`**.
* **Gestion des Commandes (OrdersList)** :
  * Affichage dynamique des commandes en ordre antéchronologique (les plus récentes en haut).
  * Suppression ciblée d'une commande via un bouton **`Supprimer`** dédié grâce à un identifiant unique (`id`).

---

## Architecture & Composants

Le projet suit une architecture réactive modulaire axée sur la réutilisabilité et l'élévation de l'état (*State Hoisting*) dans `App.jsx` :

```text
src/
├── components/
│   ├── Header.jsx        # Entête principale
│   ├── PriceList.jsx     # Affichage du menu et des prix
│   ├── PizzaForm.jsx     # Formulaire interactif de commande
│   └── OrdersList.jsx    # Liste dynamique des commandes et suppression
├── App.jsx               # Composant parent & gestion de l'état global (orders)
├── App.css               # Disposition globale (Flexbox/Grid) et thèmes de couleur
└── main.jsx             # Point d'entrée React / Vite
```

---

## Technologies Utilisées

* **Framework Frontend** : React 18+ (avec Hooks `useState`)
* **Outil de Build** : Vite
* **Langage** : JavaScript (ES6+), HTML5, CSS3
* **Gestion de Version** : Git & GitLab UQAM

---

## Installation et Lancement

### Prérequis

* **Node.js**
* **npm**

### Étapes d'installation

1. **Cloner le dépôt :**
   ```bash
   git clone https://gitlab.info.uqam.ca/shi.tengxin/inf5190-projet1.git
   cd pizzeria-app
   ```

2. **Installer les dépendances :**
   ```bash
   npm install
   ```

3. **Lancer le serveur de développement :**
   ```bash
   npm run dev
   ```

4. **Accéder à l'application :**
   Ouvrez votre navigateur à l'adresse indiquée dans le terminal.

---

## Règles de Contribution & Git

Pour éviter les conflits de code sur la branche principale :

1. **Ne travaillez pas directement sur `main`.**
2. Créez une branche de fonctionnalité pour votre composant :
   ```bash
   git checkout -b feature/nom-de-votre-composant
   ```
3. Effectuez vos commits en suivant les normes de messages explicites (en français de préférence) :
   ```bash
   git commit -m "feat(pizza-form): ajout de la validation des garnitures"
   ```
4. Poussez votre branche et créez une **Merge Request (MR)** sur GitLab UQAM.

---

## Membres de l'Équipe

* **Tengxin Shi** : Architecture globale, `Header.jsx`, Layout CSS & Intégration Git
* **Zakaria Khelfa** : Composant `PriceList.jsx`
* **Calin Ciurca** : Composant `PizzaForm.jsx`
* **Zachary Miron** : Composant `OrdersList.jsx`