import { useState } from 'react';
import { FEEDBACK_PAGE_LABEL, NO_PAGE } from '../usecase/feedbackRules.js';
import { TODO_KIND, TODO_KIND_HEADING, canAddTodo, withTodoLine } from '../usecase/todoLine.js';

const EMPTY_TODO = { kind: TODO_KIND.BUG, page: NO_PAGE, text: '' };

/** ADMIN: adds one task line under the heading of its kind (Bug, Erweiterung, System) and saves the text. */
export default function TodoLineForm({ content, onSave }) {
    const [todo, setTodo] = useState(EMPTY_TODO);
    const set = (key, value) => setTodo((current) => ({ ...current, [key]: value }));
    const submit = async (event) => {
        event.preventDefault();
        if (!canAddTodo(todo.text)) return;
        await onSave(withTodoLine(content, todo));
        setTodo((current) => ({ ...current, text: '' }));
    };

    return (
        <form className="info-form info-todo-form" onSubmit={submit}>
            <div className="info-form__row">
                <label>
                    Art
                    <select value={todo.kind} onChange={(event) => set('kind', event.target.value)}>
                        {Object.values(TODO_KIND).map((kind) => <option key={kind} value={kind}>{TODO_KIND_HEADING[kind]}</option>)}
                    </select>
                </label>
                <label>
                    Seite
                    <select value={todo.page} onChange={(event) => set('page', event.target.value)}>
                        <option value={NO_PAGE}>Allgemein</option>
                        {Object.entries(FEEDBACK_PAGE_LABEL).map(([page, label]) => <option key={page} value={page}>{label}</option>)}
                    </select>
                </label>
            </div>
            <input type="text" value={todo.text} placeholder="Neuer Punkt" aria-label="Neuer TODO-Punkt"
                   onChange={(event) => set('text', event.target.value)} />
            <div className="info-form__buttons">
                <button type="submit" disabled={!canAddTodo(todo.text)}>Eintragen</button>
            </div>
        </form>
    );
}
