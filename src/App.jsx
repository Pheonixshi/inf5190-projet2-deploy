import React, { useEffect, useState } from 'react';
import Header from './components/Header';
import PizzaForm from './components/PizzaForm';
import './App.css';
import PriceList from './components/PriceList';
import OrdersList from './components/OrdersList';
import { api } from './api';

// Composants de remplacement réservés aux autres membres (à remplacer une fois que les membres de l'équipe auront terminé leur code respectif).
function PriceListPlaceholder() {
  return (
    <aside className="price-section">
        <PriceList />
    </aside>
  );
}

export default function App() {
  // L'état des commandes est conservé ici pour alimenter la liste.
  const [orders, setOrders] = useState([]);
  const [ordersError, setOrdersError] = useState('');

  useEffect(() => {
    api('/commandes')
      .then(setOrders)
      .catch((error) => setOrdersError(`Chargement des commandes impossible : ${error.message}`));
  }, []);

  // Ajouter une fonction de traitement des commandes (à déclencher par un membre)
  const handleAddOrder = (newOrder) => {
    setOrders((currentOrders) => [newOrder, ...currentOrders]);
  };
  const handleDeleteOrder = async (idToDelete) => {
    try {
      await api(`/commandes/${idToDelete}`, { method: 'DELETE' });
      setOrders((currentOrders) => currentOrders.filter((order) => order.id !== idToDelete));
      setOrdersError('');
    } catch (error) {
      setOrdersError(error.message);
    }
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
          {ordersError && <p role="alert">{ordersError}</p>}
        </div>
      </div>
    </div>
  );
}
