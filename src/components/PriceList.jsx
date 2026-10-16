export const PRIX = [
    { id: "petite",  libelle: "Petite pizza",      prix: 8.0 },
    { id: "moyenne", libelle: "Moyenne pizza",     prix: 12.0 },
    { id: "grande",  libelle: "Grande pizza",      prix: 15.0 },
    { id: "viande",  libelle: "Garniture viande",  prix: 3.0 },
    { id: "legumes", libelle: "Garniture légumes", prix: 1.0 },
];

const styles = {
    section: {
        backgroundColor: "lightblue",
        border: "1px solid black",
        padding: "10px",
        height: "100%",
        boxSizing: "border-box",
        textAlign: "center",
    },
    titre: { fontWeight: "bold", marginBottom: "15px" },
    ligne: { margin: "4px 0" },
};

export default function PriceList() {
    return (
        <div style={styles.section}>
            <div style={styles.titre}>Menu</div>
            {PRIX.map((item) => (
                <p key={item.id} style={styles.ligne}>
                    {item.libelle} … {item.prix.toFixed(2)}$
                </p>
            ))}
        </div>
    );
}