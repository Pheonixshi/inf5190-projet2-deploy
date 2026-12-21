import React, { useCallback, useEffect, useState } from 'react'
import Header from './components/Header'
import PizzaForm from './components/PizzaForm'
import './App.css'
import PriceList from './components/PriceList'
import OrdersList from './components/OrdersList'
import { api } from './api'

export default function App() {
  const [orders, setOrders] = useState([])
  const [ordersError, setOrdersError] = useState('')

  const loadOrders = useCallback(async () => {
    try {
      const data = await api('/commandes')
      setOrders(data)
      setOrdersError('')
    } catch (error) {
      setOrdersError(`Impossible de charger les commandes : ${error.message}`)
    }
  }, [])

  useEffect(() => { loadOrders() }, [loadOrders])

  const handleAddOrder = async (newOrder) => {
    const order = await api('/commandes', {
      method: 'POST',
      body: JSON.stringify({ format: newOrder.size, viande: newOrder.meat, legumes: newOrder.vegetables }),
    })
    setOrders((current) => [order, ...current])
    setOrdersError('')
  }

  const handleDeleteOrder = async (id) => {
    try {
      await api(`/commandes/${id}`, { method: 'DELETE' })
      setOrders((current) => current.filter((order) => order.id !== id))
      setOrdersError('')
    } catch (error) {
      setOrdersError(error.message)
    }
  }

  return (
    <div className="container">
      <Header />
      <div className="main-content">
        <PriceList />
        <div className="right-panel">
          <PizzaForm onAddOrder={handleAddOrder} />
          <OrdersList orders={orders} onDeleteOrder={handleDeleteOrder} error={ordersError} />
        </div>
      </div>
    </div>
  )
}
