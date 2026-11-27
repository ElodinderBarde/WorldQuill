import FamilyTreeImage from "@/components/Generator/familyTree/FamilyTreeImage.jsx";

export default function FamilyView({ familyData, treeImageUrl, onRegenerate, onSave }) {



    return (
        <div style={{ display: "flex", gap: 16, alignItems: "flex-start" }}>

            <div
                style={{
                    flex: 1,
                    minWidth: 0,
                    maxHeight: 340,
                    overflowY: "auto",
                    scrollbarWidth: "none",
                    msOverflowStyle: "none",
                }}
            >
                {Object.entries(familyData).map(([gruppe, mitglieder]) => (
                    <div key={gruppe} style={{ marginBottom: 14 }}>
                        <p style={{ fontSize: 12, color: "var(--color-text-secondary)", margin: "0 0 6px" }}>
                            {gruppe}
                        </p>
                        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
                            <thead>
                            <tr>
                                <th style={thStyle}>Name</th>
                                <th style={thStyle}>Alter</th>
                            </tr>
                            </thead>
                            <tbody>
                            {mitglieder.map((m, i) => (
                                <tr key={i}>
                                    <td style={tdStyle}>{m.name}</td>
                                    <td style={{ ...tdStyle, color: "var(--color-text-secondary)" }}>{m.alter}</td>
                                </tr>
                            ))}
                            </tbody>
                        </table>
                    </div>
                ))}
            </div>

            <div style={{ flexShrink: 0, display: "flex", flexDirection: "column", gap: 12, alignItems: "flex-end" }}>
                <FamilyTreeImage src={treeImageUrl} />
                <button type="button" onClick={onRegenerate} style={{ width: 180 }}>
                    Neu generieren
                </button>
                <button type="button" onClick={onSave} style={{ width: 180 }}>
                    Speichern
                </button>
            </div>
        </div>
    );
}

const thStyle = {
    fontWeight: 500,
    textAlign: "left",
    padding: "5px 8px",
    borderBottom: "0.5px solid var(--color-border-tertiary)",
    color: "var(--color-text-secondary)",
    fontSize: 13,
};

const tdStyle = {
    padding: "5px 8px",
    borderBottom: "0.5px solid var(--color-border-tertiary)",
    fontSize: 13,
};