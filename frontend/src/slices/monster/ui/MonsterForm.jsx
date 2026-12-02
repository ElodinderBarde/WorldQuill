import { useMonsterForm } from '../usecase/useMonsterForm.js';
import { sortedByLabel } from '@/core/usecase/sorting.js';

const SUCCESS_COLOR = 'var(--rq-success-color)';
const ERROR_COLOR = 'var(--rq-danger-color)';
const CHECKBOX_STYLE = { width: 'auto', marginLeft: '8px' };

export default function MonsterForm({ books, onCreated }) {
    const { form, feedback, isSuccess, saving, handleChange, handleSubmit } = useMonsterForm(onCreated);

    return (
        <form onSubmit={handleSubmit} autoComplete="off" className="board-form">
            <label>Name</label>
            <input name="name" value={form.name} onChange={handleChange} />

            <label>Herausforderungsgrad</label>
            <input type="number" step="0.1" name="challengeRating" value={form.challengeRating} onChange={handleChange} />

            <label>Schlagwort</label>
            <input name="keyword" value={form.keyword} onChange={handleChange} />

            <label>Buch</label>
            <select name="sourceBook" value={form.sourceBook} onChange={handleChange}>
                <option value="">-- Quelle wählen --</option>
                {sortedByLabel(books).map((book) => <option key={book} value={book}>{book}</option>)}
            </select>

            <label>Seite 1</label>
            <input type="number" name="page1" value={form.page1} onChange={handleChange} />
            <label>Seite 2</label>
            <input type="number" name="page2" value={form.page2} onChange={handleChange} />
            <label>Seite 3</label>
            <input type="number" name="page3" value={form.page3} onChange={handleChange} />

            <label>
                Shiftable
                <input type="checkbox" name="isShiftable" checked={form.isShiftable === 1} onChange={handleChange} style={CHECKBOX_STYLE} />
            </label>
            <label>
                Favorit
                <input type="checkbox" name="isFavorite" checked={form.isFavorite === 1} onChange={handleChange} style={CHECKBOX_STYLE} />
            </label>

            <label>Beschreibung</label>
            <textarea name="description" value={form.description} onChange={handleChange} rows={8} />

            {feedback && <p style={{ color: isSuccess ? SUCCESS_COLOR : ERROR_COLOR }}>{feedback.text}</p>}

            <button type="submit" disabled={saving}>{saving ? 'Wird erstellt...' : 'Erstellen'}</button>
        </form>
    );
}
