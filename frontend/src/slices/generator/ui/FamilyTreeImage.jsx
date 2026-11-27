export default function FamilyTreeImage({ src }) {
  return (
    <div style={{
      width: 200, height: 200,
      border: "0.5px solid var(--rq-border-color)",
      borderRadius: "var(--border-radius-md)",
      overflow: "hidden",
      display: "flex", alignItems: "center", justifyContent: "center",
      background: "var(--rq-surface-color)",
    }}>
      {src
        ? <img src={src} alt="Stammbaum" style={{ width: "100%", height: "100%", objectFit: "contain" }} />
        : <span style={{ fontSize: 12, color: "var(--rq-text-muted-color)" }}>Kein Bild</span>
      }
    </div>
  );
}