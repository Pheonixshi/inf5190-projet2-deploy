import React, { useCallback, useEffect, useState } from 'react';
import Header from './components/Header';
import PizzaForm from './components/PizzaForm';
import './App.css';
import PriceList from './components/PriceList';
import OrdersList from './components/OrdersList';
import { createCommande, fetchCommandes } from './api/commandes';

function PriceListPlaceholder() {
  return (
    <aside className="price-section">
        <PriceList />
    </aside>
  );
}

export default function App() {
  const [orders, setOrders] = useState([]);
  const [ordersError, setOrdersError] = useState('');

  const loadOrders = useCallback(
    () =>
      fetchCommandes().then(
        (data) => {
          setOrders(data);
          setOrdersError('');
        },
        (err) => setOrdersError(`Impossible de charger les commandes : ${err.message}`),
      ),
    [],
  );

  // Chargement initial des commandes depuis le serveur.
  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const handleAddOrder = async (newOrder) => {
    await createCommande(newOrder);
    await loadOrders();
  };

  return (
    <div className="container">
      <Header />

      <div className="main-content">
        <PriceListPlaceholder />

        <div className="right-panel">
          <PizzaForm onAddOrder={handleAddOrder} />

          <OrdersList orders={orders} error={ordersError} />
        </div>
      </div>
    </div>
  );
}
