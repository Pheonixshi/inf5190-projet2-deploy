import React, { useState } from 'react';
import Header from './components/Header';
import PizzaForm from './components/PizzaForm';
import './App.css';
import PriceList from './components/PriceList';
import OrdersList from './components/OrdersList';

// Composants de remplacement réservés aux autres membres (à remplacer une fois que les membres de l'équipe auront terminé leur code respectif).
function PriceListPlaceholder() {
  return (
    <aside className="price-section">
        <PriceList />
    </aside>
  );
}

export default function App() {
  // État de la commande globale (State Hoisting : élevé au niveau du composant parent le plus élevé pour la gestion)
  const [orders, setOrders] = useState([]);

  // Ajouter une fonction de traitement des commandes (à déclencher par un membre)
  const handleAddOrder = (newOrder) => {
    setOrders((currentOrders) => [newOrder, ...currentOrders]);
  };
const handleDeleteOrder = (idToDelete) => {
  setOrders((currentOrders) =>
    currentOrders.filter((order) => order.id !== idToDelete)
  );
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
          <OrdersList 
            orders={orders} 
            onDeleteOrder={handleDeleteOrder} />
        </div>
      </div>
    </div>
  );
}
