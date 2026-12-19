import { useEffect, useState } from 'react'
import { api } from '../api'

export default function PizzaForm({ onAddOrder }) {
  const [meatToppings, setMeatToppings] = useState([])
  const [vegetableToppings, setVegetableToppings] = useState([])
  const [sizes, setSizes] = useState([])
  const [meat, setMeat] = useState('')
  const [vegetables, setVegetables] = useState([])
  const [size, setSize] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    Promise.all([
      api('/garnitures/viande'),
      api('/garnitures/legumes'),
      api('/formats'),
    ]).then(([meats, vegetablesList, formats]) => {
      setMeatToppings(meats)
      setVegetableToppings(vegetablesList)
      setSizes(formats.filter((item) => item.format).map((item) => item.format))
    }).catch((err) => setError(`Chargement impossible : ${err.message}`))
  }, [])

  function handleVegetableChange(vegetable) {
    setVegetables((current) => current.includes(vegetable)
      ? current.filter((item) => item !== vegetable)
      : [...current, vegetable])
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    try {
      const order = await api('/commandes', {
        method: 'POST',
        body: JSON.stringify({ format: size, viande: meat, legumes: vegetables }),
      })
      onAddOrder(order)
      setMeat('')
      setVegetables([])
      setSize('')
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <section className="pizza-section">
      <h2>Pizza</h2>
      <form className="pizza-form" onSubmit={handleSubmit}>
        <fieldset className="toppings-group">
          <legend>Garniture</legend>
          <div className="toppings-grid">
            <div className="topping-column meat-column">
              {meatToppings.map(({ id, nom }) => (
                <label className="choice" key={id}>
                  <input type="radio" name="meat" value={nom} checked={meat === nom} onChange={() => setMeat(nom)} required />
                  {nom}
                </label>
              ))}
            </div>
            <div className="topping-column vegetable-column">
              {vegetableToppings.map(({ id, nom }) => (
                <label className="choice" key={id}>
                  <input type="checkbox" name="vegetables" value={nom} checked={vegetables.includes(nom)} onChange={() => handleVegetableChange(nom)} />
                  {nom}
                </label>
              ))}
            </div>
          </div>
        </fieldset>
        <fieldset className="size-group">
          <legend>Format</legend>
          <div className="size-options">
            {sizes.map((option) => (
              <label className="size-option" key={option}>
                <span className="size-radio-cell">
                  <input type="radio" name="size" value={option} checked={size === option} onChange={() => setSize(option)} required />
                </span>
                <span className="size-label">{option}</span>
              </label>
            ))}
          </div>
        </fieldset>
        {error && <p role="alert">{error}</p>}
        <button className="order-button" type="submit">Commander</button>
      </form>
    </section>
  )
}
