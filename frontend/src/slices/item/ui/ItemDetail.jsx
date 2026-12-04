import DetailPanel from '@/core/ui/detail/DetailPanel.jsx';
import HiddenToggle from '@/core/ui/catalog/HiddenToggle.jsx';
import { useCurrency } from '@/slices/world/usecase/useCurrency.js';
import ItemPriceEditor from './ItemPriceEditor.jsx';

const WEIGHT_FORMAT = new Intl.NumberFormat('de-DE');
// Texts of the official rules have paragraphs.
const DESCRIPTION_STYLE = { whiteSpace: 'pre-line' };

const itemFields = (formatPrice) => [
    { key: 'itemType', label: 'Typ' },
    {
        key: 'priceCopper',
        label: 'Preis',
        render: (item) => `${formatPrice(item.priceCopper)}${item.ownPrice ? ' (eigener Preis)' : ''}`,
    },
    { key: 'rarity', label: 'Seltenheit' },
    { key: 'details', label: 'Werte', visible: (item) => Boolean(item.details) },
    {
        key: 'weightKg',
        label: 'Gewicht',
        render: (item) => `${WEIGHT_FORMAT.format(item.weightKg)} kg`,
        visible: (item) => item.weightKg != null,
    },
];

/** hiding: useHiddenToggle; pricing: useItemPriceEditor (own price of the user). */
export default function ItemDetail({ item, hiding, pricing }) {
    const currency = useCurrency();

    return (
        <DetailPanel
            data={item}
            title={item?.name}
            fields={itemFields(currency.format)}
            className="item-detail"
            emptyText="Wähle ein Item, um Details anzuzeigen."
        >
            {item && <ItemPriceEditor key={item.id} item={item} pricing={pricing} />}
            {item && <HiddenToggle entry={item} hiding={hiding} />}
            <p style={DESCRIPTION_STYLE}>{item?.description ? item.description : <em>Keine Beschreibung vorhanden. </em>}</p>
        </DetailPanel>
    );
}
