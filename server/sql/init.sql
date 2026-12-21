-- Projet 2 - Gestion de pizzeria
-- Création des tables et insertion des données initiales.
-- Le script peut être relancé : il n'efface rien et ne remet pas
-- les garnitures que l'administrateur a supprimées.
-- Aucun administrateur n'est créé ici : voir server/scripts/create-admin.js

BEGIN;

-- ---------------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS garnitures (
    id        SERIAL PRIMARY KEY,
    categorie VARCHAR(10) NOT NULL CHECK (categorie IN ('viande', 'legumes')),
    nom       VARCHAR(50) NOT NULL CHECK (TRIM(nom) <> ''),
    UNIQUE (categorie, nom)
);

-- Toutes les lignes du menu. La colonne format est remplie seulement pour les
-- formats de pizza ; elle est NULL pour les prix des garnitures.
CREATE TABLE IF NOT EXISTS formats (
    id      VARCHAR(20)   PRIMARY KEY,
    libelle VARCHAR(50)   NOT NULL,
    format  VARCHAR(20)   UNIQUE,
    prix    NUMERIC(6, 2) NOT NULL CHECK (prix >= 0),
    ordre   SMALLINT      NOT NULL                 -- ordre d'affichage dans le menu
);

-- Les noms des garnitures sont copiés dans la commande (pas de clé étrangère) :
-- supprimer une garniture du menu ne doit pas modifier les commandes passées.
CREATE TABLE IF NOT EXISTS commandes (
    id      UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    date    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    format  VARCHAR(20) NOT NULL,
    viande  VARCHAR(50) NOT NULL,
    legumes TEXT[]      NOT NULL DEFAULT '{}'      -- tableau vide = sans légumes
);

CREATE TABLE IF NOT EXISTS admins (
    id            SERIAL PRIMARY KEY,
    username      VARCHAR(50)  NOT NULL UNIQUE,
    password_hash VARCHAR(100) NOT NULL,           -- hachage bcrypt, jamais le mot de passe
    created_at    TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- ---------------------------------------------------------------------------
-- Données initiales
-- ---------------------------------------------------------------------------

-- Insérées seulement si la table est vide.
INSERT INTO garnitures (categorie, nom)
SELECT categorie, nom
FROM (VALUES
    ('viande',  'Pepperoni'),
    ('viande',  'Poulet'),
    ('viande',  'Viande'),
    ('viande',  'Crevette'),
    ('legumes', 'Oignon'),
    ('legumes', 'Poivron'),
    ('legumes', 'Olives'),
    ('legumes', 'Champignon')
) AS initiales (categorie, nom)
WHERE NOT EXISTS (SELECT 1 FROM garnitures);

INSERT INTO formats (id, libelle, format, prix, ordre) VALUES
    ('petite',  'Petite pizza',      'Petite',   8.00, 1),
    ('moyenne', 'Moyenne pizza',     'Moyenne', 12.00, 2),
    ('grande',  'Grande pizza',      'Grande',  15.00, 3),
    ('viande',  'Garniture viande',  NULL,       3.00, 4),
    ('legumes', 'Garniture légumes', NULL,       1.00, 5)
ON CONFLICT DO NOTHING;

COMMIT;
