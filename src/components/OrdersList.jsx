
const styles = {
    section: {
        textAlign: "center",
        color: "#222",
        border: "2px solid black",
        padding: "10px 8px 30px",
        margin: "10px",
    },
    titre: { fontWeight: "bold", fontSize: "1.2em", marginBottom: "15px",color: "#222", },
    liste: {
        listStyle: "none",
        padding: 0,
        margin: 0,
        border: "2px solid black",
        textAlign: "left",
    },
    ligne: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "12px",
    padding: "5px",
    borderBottom: "1px solid #ccc",
    boxSizing: "border-box",
    width: "100%",
},
description: {
    flex: 1,
    minWidth: 0,
    whiteSpace: "normal",
    overflowWrap: "anywhere",
    textAlign: "left",
},
    bouton: {
        flexShrink: 0,
        padding: "2px 12px",
        cursor: "pointer",
        fontSize: "1em",
    },
};

export default function OrdersList({ orders, onDeleteOrder }) {
    return (
        <section className="orders-section" style={styles.section}>
            <h2 style={styles.titre}>Commandes</h2>

            {orders.length === 0 ? (
                <p>Aucune commande pour le moment.</p>
            ) : (
                <ul style={styles.liste}>
                    {orders.map((order) => (
                        <li key={order.id} style={styles.ligne}>
                            <span
                                className="order-description"
                                style={styles.description}
                            >
                                {new Date(order.date).toLocaleString('fr-CA', { timeZone: 'America/Toronto' })} - « {order.size} » Pizza
                                {` « ${[order.meat, ...order.vegetables].join(" - ")} »`}
                            </span>

                            <button
                                type="button"
                                style={styles.bouton}
                                onClick={() => onDeleteOrder(order.id)}
                            >
                                Supprimer
                            </button>
                        </li>
                    ))}
                </ul>
            )}
        </section>
    );
}
