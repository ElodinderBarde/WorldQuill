export default function GeneratedNpcPreview({ npc, imageUrl, onRegenerate, onSave }) {
    if (!npc) return <div style={styles.empty}>Kein NPC generiert.</div>;

    return (
        <div style={styles.container}>

            <div style={styles.header}>
                <div style={styles.headerLeft}>
                    <h1 style={styles.name}>
                        <u>{npc.firstname} {npc.lastname}</u>
                    </h1>
                    <p style={styles.meta}>
                        Alter: {npc.age}&nbsp;&nbsp;&nbsp;
                        Volk: {npc.race}&nbsp;&nbsp;&nbsp;
                        Geschlecht: {npc.gender}
                    </p>
                </div>

                <div style={styles.headerRight}>
                    <NpcPortrait src={imageUrl} />
                    <button type="button" onClick={onRegenerate} style={styles.regenBtn}>
                        Regenerieren
                    </button>
                </div>
            </div>

            <Section>
                <Field label="Hintergrund" value={npc.background} />
                <Field label="Klasse"      value={npc.npcClass ?? "Unbekannt"} />
                <Field label="Subklasse"   value={npc.subclass ?? "Unbekannt"} />
            </Section>

            <Section>
                <Field label="Persönlichkeit" value={npc.personality} />
                <Field label="Likes"           value={npc.likes} />
                <Field label="Dislikes"        value={npc.dislikes} />
                <Field label="Ideale"          value={npc.ideals} />
            </Section>

            <Section>
                <Field label="Gesprächsstil" value={npc.talkingStyle} />
                <Field label="Betonung"      value={npc.betonung} />
            </Section>

            <div style={styles.twoCol}>
                <Section>
                    <Field label="Haarfarbe" value={npc.haircolor} />
                    <Field label="Frisur"    value={npc.hairstyle} />
                    <Field label="Bartstil"  value={npc.beardstyle} />
                </Section>
                <Section>
                    <Field label="Oberteil" value={npc.jackets} />
                    <Field label="Hose"     value={npc.trousers} />
                </Section>
            </div>

            <StatsTable npc={npc} />

            <button type="button" onClick={onSave} style={styles.saveBtn}>
                Speichern
            </button>
        </div>
    );
}

function NpcPortrait({ src }) {
    return (
        <div style={styles.portrait}>
            {src
                ? <img src={src} alt="NPC Portrait" style={{ width: "100%", height: "100%", objectFit: "cover", borderRadius: 8 }} />
                : <span style={{ fontSize: 12, color: "var(--rq-text-muted-color)" }}>Kein Bild</span>
            }
        </div>
    );
}

function Section({ children }) {
    return <div style={styles.section}>{children}</div>;
}

function Field({ label, value }) {
    if (!value) return null;
    return (
        <p style={styles.field}>
            <span style={styles.fieldLabel}>{label}:</span> {value}
        </p>
    );
}

function StatsTable({ npc }) {
    // NpcReadDTO: ability scores in stats (StatsDTO), armor class in armor.
    const stats = [
        ["STR", npc.stats?.strength], ["DEX", npc.stats?.dexterity],
        ["CON", npc.stats?.constitution], ["INT", npc.stats?.intelligence],
        ["WIS", npc.stats?.wisdom], ["CHA", npc.stats?.charisma],
        ["AC", npc.armor], ["Level", npc.level],
    ];

    return (
        <table style={styles.statsTable}>
            <tbody>
            {[0, 2, 4, 6].map(i => (
                <tr key={i}>
                    <th style={styles.statTh}>{stats[i][0]}</th>
                    <td style={styles.statTd}>{stats[i][1] ?? "—"}</td>
                    <th style={styles.statTh}>{stats[i+1][0]}</th>
                    <td style={styles.statTd}>{stats[i+1][1] ?? "—"}</td>
                </tr>
            ))}
            </tbody>
        </table>
    );
}

const styles = {
    container: {
        display: "flex", flexDirection: "column", gap: 12,
        padding: "1rem", height: "100%", overflowY: "auto",
        scrollbarWidth: "none", msOverflowStyle: "none",
        fontSize: 14, color: "var(--rq-text-color)",
    },
    empty: {
        padding: "1rem", color: "var(--rq-text-muted-color)", fontSize: 13,
    },
    header: {
        display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12,
    },
    headerLeft: { flex: 1 },
    headerRight: {
        display: "flex", flexDirection: "column", alignItems: "center", gap: 8, flexShrink: 0,
    },
    name: { fontSize: 26, fontWeight: 500, margin: "0 0 6px" },
    meta: { fontSize: 14, margin: 0, color: "var(--rq-text-muted-color)" },
    portrait: {
        width: 120, height: 140, borderRadius: 8,
        border: "0.5px solid var(--rq-border-color)",
        background: "var(--rq-surface-color)",
        display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden",
    },
    regenBtn: {
        width: 120, fontSize: 13,
        background: "color-mix(in srgb, var(--rq-accent-color) 20%, transparent)",
        color: "var(--rq-accent-color)",
        borderColor: "var(--rq-accent-color)",
    },
    section: { borderTop: "0.5px solid var(--rq-border-color)", paddingTop: 8 },
    twoCol: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 },
    field: { margin: "2px 0", lineHeight: 1.6 },
    fieldLabel: { fontWeight: 500 },
    statsTable: {
        width: "100%", borderCollapse: "collapse", fontSize: 13,
        border: "0.5px solid var(--rq-border-color)",
    },
    statTh: {
        padding: "5px 10px", fontWeight: 500, textAlign: "left",
        border: "0.5px solid var(--rq-border-color)",
        background: "var(--rq-table-header-bg-color)",
        color: "var(--rq-text-muted-color)", width: "15%",
    },
    statTd: {
        padding: "5px 10px",
        border: "0.5px solid var(--rq-border-color)",
        width: "35%",
    },
    saveBtn: {
        width: "100%", marginTop: 4,
        background: "color-mix(in srgb, var(--rq-success-color) 20%, transparent)",
        color: "var(--rq-success-color)",
        borderColor: "var(--rq-success-color)",
    },
};