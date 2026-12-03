import './NotesEditor.css';

/**
 * Plain text note with a save button. The state lives in the caller (see useNotesDraft).
 * In a grid tile the text field takes the whole free height of the tile (NotesEditor.css).
 */
export default function NotesEditor({
    title,
    value,
    onChange,
    onSave,
    loading = false,
    rows = 10,
    className = 'notes-editor',
    textareaClassName = 'form-input2',
    buttonClassName = 'form-button',
    saveLabel = 'Speichern',
}) {
    if (loading) return <p>Lade Notizen...</p>;

    return (
        <div className={`notes-editor-fill ${className}`}>
            {title && <h3>{title}</h3>}
            <textarea
                className={`notes-editor-fill__text ${textareaClassName}`}
                value={value}
                onChange={(event) => onChange(event.target.value)}
                rows={rows}
            />
            <button type="button" className={buttonClassName} onClick={onSave}>
                {saveLabel}
            </button>
        </div>
    );
}
