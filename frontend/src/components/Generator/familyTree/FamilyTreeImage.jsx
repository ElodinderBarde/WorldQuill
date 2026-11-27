export default function FamilyTreeImage({ src }) {
  return (
    <div style={{
      width: 200, height: 200,
      border: "0.5px solid var(--color-border-tertiary)",
      borderRadius: "var(--border-radius-md)",
      overflow: "hidden",
      display: "flex", alignItems: "center", justifyContent: "center",
      background: "var(--color-background-primary)",
    }}>
      {src
        ? <img src={src} alt="Stammbaum" style={{ width: "100%", height: "100%", objectFit: "contain" }} />
        : <span style={{ fontSize: 12, color: "var(--color-text-tertiary)" }}>Kein Bild</span>
      }
    </div>
  );
}