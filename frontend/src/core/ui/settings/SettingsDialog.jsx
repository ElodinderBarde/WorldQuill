import { useState } from 'react';
import Modal from '@/core/ui/modal/Modal.jsx';
import { CLOSE_ON } from '@/core/ui/modal/closeOn.js';
import { SettingsEmbedContext } from './settingsEmbedContext.js';

/** All settings in one dialog, one tab per panel (tabs: [{ id, label, Panel }]). */
export default function SettingsDialog({ tabs, onClose }) {
    const [tabId, setTabId] = useState(tabs[0]?.id ?? null);
    const Active = tabs.find((tab) => tab.id === tabId)?.Panel;

    return (
        <Modal onClose={onClose} closeOn={CLOSE_ON.OVERLAY} contentClassName="modal-content settings-dialog" showCloseButton lockBodyScroll>
            <h2>Einstellungen</h2>
            <div className="settings-dialog__tabs" role="tablist">
                {tabs.map((tab) => (
                    <button key={tab.id} type="button" role="tab" aria-selected={tab.id === tabId}
                            className={tab.id === tabId ? 'is-selected' : ''} onClick={() => setTabId(tab.id)}>
                        {tab.label}
                    </button>
                ))}
            </div>
            <div className="settings-dialog__body" role="tabpanel">
                <SettingsEmbedContext.Provider value>
                    {Active && <Active key={tabId} onClose={onClose} />}
                </SettingsEmbedContext.Provider>
            </div>
        </Modal>
    );
}
