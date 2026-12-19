import { useMemo } from 'react';
import MarkdownView from '@/core/ui/markdown/MarkdownView.jsx';
import { INFO_TEXT_KEY } from '../framework/api/infoGateway.js';
import { useInfoText } from '../usecase/useInfoText.js';
import { patchNoteVersions } from '../usecase/patchNotes.js';
import Skeleton from '@/core/ui/skeleton/Skeleton.jsx';

/** One version of the patch notes (read only). The whole text is edited in the entry "Patchnotes". */
export default function PatchNoteVersionPanel({ versionIndex }) {
    const { text, loading } = useInfoText(INFO_TEXT_KEY.PATCH_NOTES);
    const version = useMemo(() => patchNoteVersions(text.content)[versionIndex] ?? null, [text.content, versionIndex]);

    return (
        <section className="info-panel">
            {version
                ? <MarkdownView value={version.content} />
                : (loading ? <Skeleton lines={4} /> : <p className="info-panel__muted">Diese Version gibt es nicht mehr.</p>)}
            <p className="info-panel__muted">Bearbeiten: Eintrag "Patchnotes" darüber, dort hat jedes Update eigene Knöpfe.</p>
        </section>
    );
}
