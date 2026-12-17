import { useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Copy, Pencil, Plus, ScrollText, Trash2 } from 'lucide-react';

import { useAccess } from '@/slices/admin/usecase/access.js';
import { ConfirmDialog, Message } from '@/slices/maps/ui/common/Controls.jsx';
import '@/slices/maps/ui/MapMaker.css';
import { worldLabel } from '../adapter/optionsConverter.js';
import { copyDraft, describeRule, draftFromRule, emptyDraft, RULE_MODE } from '../usecase/ruleDraft.js';
import { useSettlementRules } from '../usecase/useSettlementRules.js';
import DayRoutineList from './DayRoutineList.jsx';
import PlanPreview from './PlanPreview.jsx';
import RuleEditorDialog from './RuleEditorDialog.jsx';
import './Settlement.css';
import Skeleton from '@/core/ui/skeleton/Skeleton.jsx';

const TAB = { RULES: 'regeln', TEST: 'testlauf', POSITIONS: 'positionen', ROUTINES: 'tagesablauf' };
const ALL_WORLDS = '';

/**
 * Rules menu of the settlement generator ("Siedlungsregeln"): the rules, a test run per place, the positions
 * that each shop type hires and the day routine of the shop types. The tab lives in the URL, so the back button
 * returns to it.
 */
export default function RulesPage() {
    const navigate = useNavigate();
    const [params, setParams] = useSearchParams();
    const tab = Object.values(TAB).includes(params.get('ansicht')) ? params.get('ansicht') : TAB.RULES;
    const settlement = useSettlementRules();
    const { admin } = useAccess();
    const { rules, options, loading, error } = settlement;
    const [worldFilter, setWorldFilter] = useState(ALL_WORLDS);
    const [editing, setEditing] = useState(null);
    const [toDelete, setToDelete] = useState(null);
    const [actionError, setActionError] = useState(null);
    const [busy, setBusy] = useState(false);

    const visibleRules = useMemo(() => rules
        .filter((rule) => worldFilter === ALL_WORLDS || rule.worldId == null || rule.worldId === Number(worldFilter))
        .toSorted((a, b) => b.priority - a.priority || a.name.localeCompare(b.name)), [rules, worldFilter]);

    const act = async (action) => {
        setBusy(true);
        setActionError(null);
        try {
            await action();
        } catch (err) {
            setActionError(err.message);
        } finally {
            setBusy(false);
        }
    };

    const newDraft = () => emptyDraft(worldFilter === ALL_WORLDS ? null : Number(worldFilter));

    return (
        <div className="mm-page mm-layout">
            <header className="mm-panel mm-page__header">
                <div className="mm-page__heading">
                    <div>
                        <button type="button" className="mm-link" onClick={() => navigate('/maps')}><ArrowLeft size={14} aria-hidden="true" /> Karten</button>
                        <h1 className="mm-page__title">Siedlungsregeln</h1>
                        <p className="mm-page__lead">
                            Feste Läden und Vorgaben für generierte Ortschaften, z. B. «jede konföderierte Stadt hat eine Pontisbank».
                        </p>
                    </div>
                    {tab === TAB.RULES && (
                        <button type="button" className="mm-button mm-button--primary" onClick={() => setEditing(newDraft())} disabled={loading}>
                            <Plus size={16} aria-hidden="true" /> Neue Regel
                        </button>
                    )}
                </div>

                <div className="mm-list-toolbar">
                    <div className="mm-tabs" role="tablist">
                        <TabButton tab={TAB.RULES} current={tab} setParams={setParams}>Regeln ({rules.length})</TabButton>
                        <TabButton tab={TAB.TEST} current={tab} setParams={setParams}>Testlauf</TabButton>
                        <TabButton tab={TAB.POSITIONS} current={tab} setParams={setParams}>Ladentypen und Positionen</TabButton>
                        <TabButton tab={TAB.ROUTINES} current={tab} setParams={setParams}>Tagesablauf</TabButton>
                    </div>
                    {tab === TAB.RULES && (
                        <select value={worldFilter} onChange={(event) => setWorldFilter(event.target.value)} aria-label="Welt filtern">
                            <option value={ALL_WORLDS}>Alle Welten</option>
                            {options.worlds.map((world) => <option key={world.value} value={world.value}>{world.label}</option>)}
                        </select>
                    )}
                </div>
            </header>

            <Message onClose={() => setActionError(null)}>{error || actionError}</Message>
            {loading && <div className="mm-panel"><Skeleton lines={5} label="Regeln werden geladen …" /></div>}

            {!loading && tab === TAB.RULES && (
                <section className="mm-panel" aria-label="Regeln">
                    {visibleRules.length === 0
                        ? (
                            <div className="mm-empty">
                                <ScrollText size={40} aria-hidden="true" />
                                <p>Noch keine Regel. Ohne Regel erzeugt der Generator nur zufällige Läden.</p>
                                <button type="button" className="mm-button mm-button--primary" onClick={() => setEditing(newDraft())}>Erste Regel anlegen</button>
                            </div>
                        )
                        : (
                            <ul className="sr-rule-list">
                                {visibleRules.map((rule) => (
                                    <RuleRow
                                        key={rule.id}
                                        rule={rule}
                                        options={options}
                                        busy={busy}
                                        onToggle={(active) => act(() => settlement.setActive(rule, active))}
                                        onEdit={() => setEditing(draftFromRule(rule))}
                                        onCopy={() => setEditing(copyDraft(rule))}
                                        onDelete={() => setToDelete(rule)}
                                    />
                                ))}
                            </ul>
                        )}
                </section>
            )}

            {!loading && tab === TAB.TEST && (
                <PlanPreview options={options} plan={settlement.plan} rerollName={settlement.rerollName} checkName={settlement.checkName} />
            )}

            {!loading && tab === TAB.POSITIONS && <ShopTypePositions shopTypes={options.shopTypes} canEdit={admin} />}

            {tab === TAB.ROUTINES && <DayRoutineList />}

            {editing && (
                <RuleEditorDialog initialDraft={editing} options={options} onSave={settlement.save} onClose={() => setEditing(null)} />
            )}
            {toDelete && (
                <ConfirmDialog
                    title="Regel löschen"
                    text={`Die Regel «${toDelete.name}» endgültig löschen? Bestehende Ortschaften ändern sich nicht.`}
                    confirmLabel="Löschen"
                    danger
                    busy={busy}
                    onCancel={() => setToDelete(null)}
                    onConfirm={() => act(async () => {
                        await settlement.remove(toDelete.id);
                        setToDelete(null);
                    })}
                />
            )}
        </div>
    );
}

function TabButton({ tab, current, setParams, children }) {
    return (
        <button type="button" role="tab" aria-selected={tab === current} className={tab === current ? 'is-active' : ''}
            onClick={() => setParams(tab === TAB.RULES ? {} : { ansicht: tab })}>
            {children}
        </button>
    );
}

function RuleRow({ rule, options, busy, onToggle, onEdit, onCopy, onDelete }) {
    return (
        <li className={`sr-rule ${rule.active ? '' : 'is-inactive'}`}>
            <label className="sr-switch" title={rule.active ? 'Aktiv: Klick schaltet die Regel aus' : 'Aus: Klick schaltet die Regel ein'}>
                <input type="checkbox" checked={rule.active} disabled={busy} onChange={(event) => onToggle(event.target.checked)} />
                <span aria-hidden="true" />
                <span className="sr-visually-hidden">Regel aktiv</span>
            </label>
            <button type="button" className="sr-rule__main" onClick={onEdit}>
                <span className="sr-rule__title">
                    {rule.name}
                    <span className={`sr-badge ${rule.mode === RULE_MODE.OVERRIDE ? 'sr-badge--override' : ''}`}>
                        {rule.mode === RULE_MODE.OVERRIDE ? 'Überschreibt' : 'Ergänzt'}
                    </span>
                    <span className="sr-badge">Priorität {rule.priority}</span>
                    <span className="sr-badge">{worldLabel(options, rule.worldId)}</span>
                </span>
                <span className="sr-rule__text">{describeRule(rule, options)}</span>
                {rule.specialNote && <span className="sr-rule__note">{rule.specialNote}</span>}
            </button>
            <div className="sr-rule__actions">
                <button type="button" className="mm-icon-button" onClick={onEdit} title="Bearbeiten" aria-label="Bearbeiten"><Pencil size={17} /></button>
                <button type="button" className="mm-icon-button" onClick={onCopy} title="Als neue Regel kopieren" aria-label="Kopieren"><Copy size={17} /></button>
                <button type="button" className="mm-icon-button mm-icon-button--danger" onClick={onDelete} disabled={busy} title="Löschen" aria-label="Löschen"><Trash2 size={17} /></button>
            </div>
        </li>
    );
}

/**
 * Read-only overview. The admin page edits the links (table shop_type_job_position); only an admin sees the link,
 * because the route /admin is admin-only.
 */
function ShopTypePositions({ shopTypes, canEdit }) {
    return (
        <section className="mm-panel" aria-labelledby="sr-positions-title">
            <div className="mm-panel__head">
                <h2 id="sr-positions-title" className="mm-section-title">Ladentypen und Positionen</h2>
                {canEdit && (
                    <Link to="/admin" className="mm-button"><Pencil size={16} aria-hidden="true" /> Auf der Admin-Seite bearbeiten</Link>
                )}
            </div>
            <p className="mm-hint">
                Der Generator stellt in einem Laden nur Positionen ein, die zu seinem Ladentyp passen, z. B. keinen Arzt in
                einer Taverne. Diese Übersicht ist nur zum Lesen. Die Zuordnung pflegt ein Admin auf der Admin-Seite.
            </p>
            {shopTypes.length === 0
                ? <p className="mm-empty">Es gibt noch keinen Ladentyp.</p>
                : (
                    <table className="rq-table sr-table">
                        <thead><tr><th>Ladentyp</th><th>Positionen</th></tr></thead>
                        <tbody>
                            {shopTypes.map((type) => (
                                <tr key={type.id}>
                                    <td>{type.name}</td>
                                    <td>
                                        {type.positions.length === 0
                                            ? <span className="mm-muted">Keine Position zugeordnet</span>
                                            : type.positions.map((position) => <span key={position.id} className="mm-chip is-static">{position.name}</span>)}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
        </section>
    );
}
