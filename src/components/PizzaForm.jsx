import { useState } from 'react';

const meatToppings = ['Pepperoni', 'Poulet', 'Viande', 'Crevette'];
const vegetableToppings = ['Oignon', 'Poivron', 'Olives', 'Champignon'];
const sizes = ['Petite', 'Moyenne', 'Grande'];

export default function PizzaForm({ onAddOrder }) {
  // La viande et le format sont des choix uniques, les légumes sont stockés dans un tableau
  const [meat, setMeat] = useState('');
  const [vegetables, setVegetables] = useState([]);
  const [size, setSize] = useState('');

  // Ajoute ou retire un légume selon son état de sélection.
  function handleVegetableChange(vegetable) {
    setVegetables((current) =>
      current.includes(vegetable)
        ? current.filter((item) => item !== vegetable)
        : [...current, vegetable],
    );
  }

  function handleSubmit(event) {
    event.preventDefault();

    // La commande est envoyée au parent qui l'ajoute à la liste
    if (!meat || !size) return;

    onAddOrder({
      id: crypto.randomUUID(),
      date: new Date().toLocaleString("sv-SE", {
        timeZone: "America/Toronto",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      }),
      size,
      meat,
      vegetables: [...vegetables],
    });

    setMeat('');
    setVegetables([]);
    setSize('');
  }

  return (
    <section className="pizza-section">
      <h2>Pizza</h2>
      <form className="pizza-form" onSubmit={handleSubmit}>
        <fieldset className="toppings-group">
          <legend>Garniture</legend>
          <div className="toppings-grid">
            <div className="topping-column meat-column">
              {meatToppings.map((topping) => (
                <label className="choice" key={topping}>
                  <input
                    type="radio"
                    name="meat"
                    value={topping}
                    checked={meat === topping}
                    onChange={() => setMeat(topping)}
                    required
                  />
                  {topping}
                </label>
              ))}
            </div>
            <div className="topping-column vegetable-column">
              {vegetableToppings.map((topping) => (
                <label className="choice" key={topping}>
                  <input
                    type="checkbox"
                    name="vegetables"
                    value={topping}
                    checked={vegetables.includes(topping)}
                    onChange={() => handleVegetableChange(topping)}
                  />
                  {topping}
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
                  <input
                    type="radio"
                    name="size"
                    value={option}
                    checked={size === option}
                    onChange={() => setSize(option)}
                    required
                  />
                </span>
                <span className="size-label">{option}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <button className="order-button" type="submit">Commander</button>
      </form>
    </section>
  );
}
