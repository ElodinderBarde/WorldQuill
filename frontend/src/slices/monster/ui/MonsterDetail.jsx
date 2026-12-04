import DetailPanel from '@/core/ui/detail/DetailPanel.jsx';
import HiddenToggle from '@/core/ui/catalog/HiddenToggle.jsx';
import { toShiftableLabel, toSourcePagesText } from '../adapter/monsterConverter.js';
import ImageGallery from '@/slices/gallery/ui/ImageGallery.jsx';
import { IMAGE_SUBJECT } from '@/slices/gallery/framework/api/galleryGateway.js';

export default function MonsterDetail({ monster, onOpenPdf, hiding }) {
    const fields = [
        { key: 'keyword', label: 'Schlagwort' },
        { key: 'challengeRating', label: 'Herausforderungsgrad' },
        { key: 'sourceBook', label: 'Quelle' },
        {
            key: 'pages',
            label: 'Quellenseiten',
            render: (data) => (
                <>
                    {toSourcePagesText(data) || '-'}{' '}
                    <button type="button" onClick={() => onOpenPdf?.(data)}>Seiten anzeigen</button>
                </>
            ),
        },
        { key: 'isShiftable', label: 'Shiftable', render: toShiftableLabel },
    ];

    return (
        <DetailPanel
            data={monster}
            title={monster?.name}
            fields={fields}
            emptyText="Wähle ein Monster, um Details anzuzeigen."
        >
            {monster && <HiddenToggle entry={monster} hiding={hiding} />}
            <p className="board-detail-text">{monster?.description ? monster.description : <em>Keine Beschreibung vorhanden.</em>}</p>
            <ImageGallery subject={IMAGE_SUBJECT.MONSTER} subjectId={monster?.id ?? null} title="Bilder"
                emptyText="Keine Bilder. Eigene Bilder erscheinen hier zusätzlich zu den Quellenseiten." />
        </DetailPanel>
    );
}
