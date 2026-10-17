export const PRIX = [
    { id: "petite",  libelle: "Petite pizza",      prix: 8.0 },
    { id: "moyenne", libelle: "Moyenne pizza",     prix: 12.0 },
    { id: "grande",  libelle: "Grande pizza",      prix: 15.0 },
    { id: "viande",  libelle: "Garniture viande",  prix: 3.0 },
    { id: "legumes", libelle: "Garniture légumes", prix: 1.0 },
];

const styles = {
    section: {
        textAlign: "center",
        color: "#222",        // texte foncé, lisible sur le bleu
    },
    titre: { fontWeight: "bold", fontSize: "1.2em", marginBottom: "15px" },
    ligne: { margin: "6px 0", whiteSpace: "nowrap" },  // une ligne par prix
};/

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