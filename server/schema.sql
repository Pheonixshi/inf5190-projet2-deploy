CREATE TABLE IF NOT EXISTS garnitures (
  id SERIAL PRIMARY KEY,
  categorie TEXT NOT NULL CHECK (categorie IN ('viande', 'legumes')),
  nom TEXT NOT NULL,
  UNIQUE (categorie, nom)
);

CREATE TABLE IF NOT EXISTS commandes (
  id UUID PRIMARY KEY,
  date TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  format TEXT NOT NULL,
  viande TEXT NOT NULL,
  legumes TEXT[] NOT NULL DEFAULT '{}'
);

INSERT INTO garnitures (categorie, nom) VALUES
  ('viande', 'Pepperoni'), ('viande', 'Poulet'), ('viande', 'Viande'), ('viande', 'Crevette'),
  ('legumes', 'Oignon'), ('legumes', 'Poivron'), ('legumes', 'Olives'), ('legumes', 'Champignon')
ON CONFLICT (categorie, nom) DO NOTHING;
