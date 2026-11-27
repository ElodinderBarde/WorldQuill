const KIND_LABELS = { FREE: 'Notiz', ENTITY: 'Eintrag' };

/** List of notes from the search or the backlinks; a click opens the note. */
export default function NoteHitList({ hits, emptyText, onOpen }) {
    if (!hits?.length) return <p className="world-empty">{emptyText}</p>;

    return (
        <ul className="world-hits">
            {hits.map((hit) => (
                <li key={hit.id}>
                    <button type="button" className="world-hit" onClick={() => onOpen(hit)}>
                        <strong>{hit.title}</strong> <small>({KIND_LABELS[hit.kind] ?? hit.kind})</small>
                    </button>
                    {hit.snippet && <div className="world-snippet">{hit.snippet}</div>}
                </li>
            ))}
        </ul>
    );
}
