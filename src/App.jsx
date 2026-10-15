import React, { useState } from 'react';
import Header from './components/Header';
import PizzaForm from './components/PizzaForm';
import './App.css';

// Composants de remplacement réservés aux autres membres (à remplacer une fois que les membres de l'équipe auront terminé leur code respectif).
function PriceListPlaceholder() {
  return (
    <aside className="price-section">
      <h2>Menu (PriceList)</h2>
      <p style={{ color: '#666', marginTop: '10px' }}>[ En attente du Membre B ]</p>
    </aside>
  );
}

function OrdersListPlaceholder() {
  return (
    <section className="orders-section">
      <h2>Commandes</h2>
      <p style={{ color: '#666', marginTop: '10px' }}>[ En attente du Membre D ]</p>
    </section>
  );
}

export default function App() {
  // État de la commande globale (State Hoisting : élevé au niveau du composant parent le plus élevé pour la gestion)
  const [, setOrders] = useState([]);

  // Ajouter une fonction de traitement des commandes (à déclencher par un membre)
  const handleAddOrder = (newOrder) => {
    setOrders((currentOrders) => [newOrder, ...currentOrders]);
  };

  return (
    <div className="container">
      {/* 1. Déjà fini*/}
      <Header />

      {/* Mise en page à deux colonnes */}
      <div className="main-content">
        {/* 2. Liste de prix à gauche */}
        <PriceListPlaceholder />

        {/* Panneau de droite */}
        <div className="right-panel">
          {/* 3. zone de commande supérieure droite */}
          <PizzaForm onAddOrder={handleAddOrder} />

          {/* 4. zone de liste de commandes inférieure droite */}
          <OrdersListPlaceholder />
        </div>
      </div>
    </div>
  );
}
