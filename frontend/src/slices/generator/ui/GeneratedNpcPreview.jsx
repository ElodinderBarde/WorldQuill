import { toGenderLabel } from '@/slices/npc/adapter/npcViewConverter.js';
import { toFullName, toRelationLabel } from '../adapter/relationLabels.js';

const STAT_ROWS = [
    [['STR', 'strength'], ['DEX', 'dexterity']],
    [['CON', 'constitution'], ['INT', 'intelligence']],
    [['WIS', 'wisdom'], ['CHA', 'charisma']],
];
const NO_VALUE = '—';

function Field({ label, value }) {
    if (!value) return null;
    return (
        <p className="generator-preview__field">
            <span className="generator-preview__label">{label}:</span> {value}
        </p>
    );
}

function Section({ children }) {
    return <div className="generator-preview__section">{children}</div>;
}

function StatsTable({ npc }) {
    return (
        <table className="rq-table generator-stats">
            <tbody>
            {STAT_ROWS.map((row) => (
                <tr key={row[0][0]}>
                    {row.flatMap(([label, key]) => [
                        <th key={`${key}-label`}>{label}</th>,
                        <td key={key}>{npc.stats?.[key] ?? NO_VALUE}</td>,
                    ])}
                </tr>
            ))}
            <tr>
                <th>AC</th><td>{npc.armor ?? NO_VALUE}</td>
                <th>Stufe</th><td>{npc.level ?? NO_VALUE}</td>
            </tr>
            </tbody>
        </table>
    );
}

function Portrait({ portrait, onCreate, disabled }) {
    const hint = portrait.available ? 'Porträt mit KI erzeugen' : 'Kein KI-Bildgenerator konfiguriert (PORTRAIT_PROVIDER)';
    return (
        <div className="generator-preview__portrait">
            <div className="generator-preview__frame">
                {portrait.imageUrl ? <img src={portrait.imageUrl} alt="Generiertes Porträt" /> : 'Kein Bild'}
            </div>
            <button type="button" title={hint} onClick={onCreate} disabled={disabled || !portrait.available || portrait.busy}>
                {portrait.busy ? 'Erzeuge…' : 'KI-Porträt'}
            </button>
        </div>
    );
}

/** Line above the name while a relative is shown: its role and the way back to the generated NPC. */
function RelativeBanner({ relative, sourceNpc, onBack }) {
    return (
        <div className="generator-preview__relative">
            <span>{toRelationLabel(relative.relationType)} von {toFullName(sourceNpc)}</span>
            <button type="button" onClick={onBack}>Zurück zu {toFullName(sourceNpc)}</button>
        </div>
    );
}

/** Generated NPC before saving, or the character sheet of one of its generated relatives. */
export default function GeneratedNpcPreview({ generator }) {
    const { generated, portrait, status, family, viewedRelative } = generator;

    if (!generated) {
        return (
            <div className="generator-panel">
                <p className="generator-panel__empty">Noch kein NPC generiert. Felder links wählen und „Generieren“ drücken.</p>
            </div>
        );
    }

    const npc = viewedRelative ? viewedRelative.npc : generated.npc;
    const saveLabel = family.length > 0 ? `Speichern (mit ${family.length} Verwandten)` : 'Speichern';

    return (
        <div className="generator-panel generator-preview">
            {viewedRelative && (
                <RelativeBanner relative={viewedRelative} sourceNpc={generated.npc} onBack={generator.viewGeneratedNpc} />
            )}
            <div className="generator-preview__header">
                <div>
                    <h2 className="generator-preview__name">{toFullName(npc)}</h2>
                    <p className="generator-preview__meta">
                        {[npc.age != null ? `${npc.age} Jahre` : null, npc.race, toGenderLabel(npc.gender)].filter(Boolean).join(' · ')}
                    </p>
                    {npc.clan && <p className="generator-preview__meta">Clan: {npc.clan}{npc.clanPosition ? ` (${npc.clanPosition})` : ''}</p>}
                </div>
                {!viewedRelative && <Portrait portrait={portrait} onCreate={generator.createPortrait} disabled={status.busy} />}
            </div>

            <Section>
                <Field label="Hintergrund" value={npc.background} />
                <Field label="Klasse" value={[npc.npcClass, npc.subclass].filter(Boolean).join(' / ')} />
            </Section>
            <Section>
                <Field label="Persönlichkeit" value={npc.personality} />
                <Field label="Weitere Info" value={npc.otherDescription} />
                <Field label="Gefällt" value={npc.likes} />
                <Field label="Gefällt nicht" value={npc.dislikes} />
                <Field label="Ideale" value={npc.ideals} />
                <Field label="Mangel" value={npc.flaw} />
            </Section>
            <Section>
                <Field label="Sprechstil" value={npc.talkingStyle} />
                <Field label="Betonung" value={npc.betonung} />
            </Section>
            <div className="generator-preview__columns">
                <Section>
                    <Field label="Haarfarbe" value={npc.haircolor} />
                    <Field label="Haarstil" value={npc.hairstyle} />
                    <Field label="Bartstil" value={npc.beardstyle} />
                </Section>
                <Section>
                    <Field label="Kleidung" value={npc.kleidungsQuali} />
                    <Field label="Oberteil" value={npc.jackets} />
                    <Field label="Beinkleid" value={npc.trousers} />
                    <Field label="Schmuck" value={npc.jewellery} />
                </Section>
            </div>

            <StatsTable npc={npc} />

            {!viewedRelative && (
                <details className="generator-preview__prompt">
                    <summary>Bild-Prompt</summary>
                    {generated.portraitPrompt}
                </details>
            )}

            <div className="generator-panel__actions">
                <button type="button" className="generator-button--primary" onClick={generator.generate} disabled={status.busy}>
                    Regenerieren
                </button>
                <button type="button" className="generator-button--save" onClick={generator.save}
                        disabled={status.busy || generated.saved}>
                    {generated.saved ? 'Gespeichert' : saveLabel}
                </button>
            </div>
            {status.message && (
                <p className={`generator-panel__status${status.error ? ' generator-panel__status--error' : ''}`}>
                    {status.message}
                </p>
            )}
        </div>
    );
}
