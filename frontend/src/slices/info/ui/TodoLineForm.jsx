import { useState } from 'react';
import { FEEDBACK_PAGE_OPTIONS, NO_PAGE } from '../usecase/feedbackRules.js';
import {
    GENERAL_PAGE_HEADING, TODO_PRIORITY, TODO_PRIORITY_HEADING, canAddTodo, looseTaskCount, withLooseTasksSorted, withTodoLine,
} from '../usecase/todoLine.js';
import { doneTaskCount, withoutDoneTasks } from '../usecase/todoTidy.js';

const EMPTY_TODO = { priority: TODO_PRIORITY.HIGH, page: NO_PAGE, text: '' };

/**
 * ADMIN: adds one task under "## <Priorität>" and "### <Seite>" and saves the text. Two buttons tidy the whole text:
 * "Einsortieren" moves the tasks of the older sections Bug, Erweiterung and System, "Erledigte entfernen" removes the
 * ticked tasks.
 */
export default function TodoLineForm({ content, onSave }) {
    const [todo, setTodo] = useState(EMPTY_TODO);
    const set = (key, value) => setTodo((current) => ({ ...current, [key]: value }));
    const submit = async (event) => {
        event.preventDefault();
        if (!canAddTodo(todo.text)) return;
        await onSave(withTodoLine(content, todo));
        setTodo((current) => ({ ...current, text: '' }));
    };
    const doneCount = doneTaskCount(content);
    const looseCount = looseTaskCount(content);
    const removeDone = () => {
        if (window.confirm(`${doneCount} erledigte Punkte endgültig aus dem Text entfernen?`)) onSave(withoutDoneTasks(content));
    };
    const sortLoose = () => onSave(withLooseTasksSorted(content));

    return (
        <form className="info-form info-todo-form" onSubmit={submit}>
            <div className="info-form__row">
                <label>
                    Priorität
                    <select value={todo.priority} onChange={(event) => set('priority', event.target.value)}>
                        {Object.values(TODO_PRIORITY).map((priority) => (
                            <option key={priority} value={priority}>{TODO_PRIORITY_HEADING[priority]}</option>
                        ))}
                    </select>
                </label>
                <label>
                    Seite
                    <select value={todo.page} onChange={(event) => set('page', event.target.value)}>
                        <option value={NO_PAGE}>{GENERAL_PAGE_HEADING}</option>
                        {FEEDBACK_PAGE_OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                    </select>
                </label>
            </div>
            <input type="text" value={todo.text} placeholder="Neuer Punkt" aria-label="Neuer TODO-Punkt"
                   onChange={(event) => set('text', event.target.value)} />
            <div className="info-form__buttons">
                <button type="button" onClick={sortLoose} disabled={looseCount === 0}
                        title="Punkte unter Bug (High), Erweiterung und System (Mid) nach Priorität und Seite einordnen">
                    Einsortieren ({looseCount})
                </button>
                <button type="button" onClick={removeDone} disabled={doneCount === 0}>Erledigte entfernen ({doneCount})</button>
                <button type="submit" disabled={!canAddTodo(todo.text)}>Eintragen</button>
            </div>
        </form>
    );
}
