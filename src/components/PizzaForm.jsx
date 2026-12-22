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
  const [submitting, setSubmitting] = useState(false)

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
    const cleanMeat = meat.trim()
    const cleanSize = size.trim()
    if (!cleanMeat || !cleanSize || submitting) return
    setSubmitting(true)
    setError('')
    try {
      await onAddOrder({
        size: cleanSize,
        meat: cleanMeat,
        vegetables: [...new Set(vegetables.map((item) => item.trim()).filter(Boolean))],
      })
      setMeat('')
      setVegetables([])
      setSize('')
    } catch (err) {
      setError(`La commande n'a pas pu être enregistrée : ${err.message}`)
    } finally {
      setSubmitting(false)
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
        {error && <p className="order-error" role="alert">{error}</p>}
        <button className="order-button" type="submit" disabled={submitting}>
          {submitting ? 'Envoi…' : 'Commander'}
        </button>
      </form>
    </section>
  )
}