/**
 * Plain text note with a save button. The state lives in the caller (see useNotesDraft).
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
        <div className={className} style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', width: '100%' }}>
            {title && <h3>{title}</h3>}
            <textarea
                className={textareaClassName}
                value={value}
                onChange={(event) => onChange(event.target.value)}
                rows={rows}
                style={{ width: '100%', resize: 'vertical' }}
            />
            <button type="button" className={buttonClassName} onClick={onSave}>
                {saveLabel}
            </button>
        </div>
    );
}
