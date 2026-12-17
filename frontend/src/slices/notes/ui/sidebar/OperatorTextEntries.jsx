import { useEffect, useMemo, useState } from 'react';
import { INFO_TEXT_KEY } from '@/slices/info/framework/api/infoGateway.js';
import { useInfoText } from '@/slices/info/usecase/useInfoText.js';
import { patchNoteVersions } from '@/slices/info/usecase/patchNotes.js';
import { OPERATOR_TEXTS } from '../../usecase/operatorTexts.js';

const ROW_INDENT = 10;
const VERSION_INDENT = 38;

/**
 * Fixed entries of the operator texts at the top of the tree (only for ADMIN). The patch notes fold out into one entry
 * per version: onSelect(key) opens the whole text (edit), onSelect(key, versionIndex) only the version.
 */
export default function OperatorTextEntries({ selectedKey, selectedVersion = null, onSelect }) {
    const patchNotes = useInfoText(INFO_TEXT_KEY.PATCH_NOTES);
    const versions = useMemo(() => patchNoteVersions(patchNotes.text.content), [patchNotes.text.content]);
    const [versionsOpen, setVersionsOpen] = useState(false);
    const { reload } = patchNotes;
    // The whole text is edited in the middle panel (own fetch): read it again when the selection changes.
    useEffect(() => { reload(); }, [selectedKey, reload]);

    return (
        <div className="operator-texts">
            {OPERATOR_TEXTS.map((entry) => {
                const foldable = entry.key === INFO_TEXT_KEY.PATCH_NOTES && versions.length > 0;
                const selected = selectedKey === entry.key && selectedVersion === null;
                return (
                    <div key={entry.key}>
                        <div className={`note-row${selected ? ' is-selected' : ''}`}
                             style={{ paddingLeft: ROW_INDENT }} onClick={() => onSelect(entry.key)}>
                            {foldable && (
                                <span className="folder-toggle" aria-label={versionsOpen ? 'Versionen zuklappen' : 'Versionen aufklappen'}
                                      onClick={(event) => { event.stopPropagation(); setVersionsOpen(!versionsOpen); }}>
                                    {versionsOpen ? '▼' : '▶'}
                                </span>
                            )}
                            <span className="note-icon">📌</span>
                            <span className="note-title">{entry.title}</span>
                        </div>
                        {foldable && versionsOpen && versions.map((version) => (
                            <div key={version.index}
                                 className={`note-row${selectedKey === entry.key && selectedVersion === version.index ? ' is-selected' : ''}`}
                                 style={{ paddingLeft: VERSION_INDENT }} onClick={() => onSelect(entry.key, version.index)}>
                                <span className="note-icon">📄</span>
                                <span className="note-title">{version.title}</span>
                            </div>
                        ))}
                    </div>
                );
            })}
        </div>
    );
}
