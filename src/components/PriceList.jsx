import { useEffect, useState } from 'react'
import { api } from '../api'

const styles = {
  section: { textAlign: 'center', color: '#222' },
  titre: { fontWeight: 'bold', fontSize: '1.2em', marginBottom: '15px' },
  ligne: { margin: '6px 0', whiteSpace: 'nowrap' },
}

export default function PriceList() {
  const [prices, setPrices] = useState([])
  const [error, setError] = useState('')

  useEffect(() => {
    api('/formats')
      .then(setPrices)
      .catch((err) => setError(`Tarifs indisponibles : ${err.message}`))
  }, [])

  return (
    <div style={styles.section}>
      <div style={styles.titre}>Menu</div>
      {error ? <p role="alert">{error}</p> : prices.map((item) => (
        <p key={item.id} style={styles.ligne}>
          {item.libelle} … {item.prix.toFixed(2)}$
        </p>
      ))}
    </div>
  )
}
