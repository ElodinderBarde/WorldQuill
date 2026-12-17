import DetailPanel from '@/core/ui/detail/DetailPanel.jsx';
import HiddenToggle from '@/core/ui/catalog/HiddenToggle.jsx';
import { useCurrency } from '@/slices/world/usecase/useCurrency.js';
import ItemPriceEditor from './ItemPriceEditor.jsx';
import ItemCustomEditor from './ItemCustomEditor.jsx';
import ItemPlacementPanel from '@/slices/world/ui/ItemPlacementPanel.jsx';
import { ITEM_ORIGINS } from '../usecase/itemCustoms.js';

const originLabel = (origin) => ITEM_ORIGINS.find((entry) => entry.value === origin)?.label ?? origin;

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
    {
        key: 'rarity',
        label: 'Seltenheit',
        render: (item) => `${item.rarity ?? '–'}${item.ownRarity ? ` (eigene; Katalog: ${item.catalogRarity ?? '–'})` : ''}`,
    },
    { key: 'catalogName', label: 'Katalogname', visible: (item) => Boolean(item.ownName) },
    { key: 'origin', label: 'Herkunft', render: (item) => originLabel(item.origin), visible: (item) => Boolean(item.origin) },
    { key: 'details', label: 'Werte', visible: (item) => Boolean(item.details) },
    {
        key: 'weightKg',
        label: 'Gewicht',
        render: (item) => `${WEIGHT_FORMAT.format(item.weightKg)} kg`,
        visible: (item) => item.weightKg != null,
    },
];

/**
 * hiding: useHiddenToggle; pricing: useItemPriceEditor (own price of the user); customizing: useItemCustomEditor (own
 * name, rarity and note); rarities: values of the rarity filter.
 */
export default function ItemDetail({ item, hiding, pricing, customizing, rarities }) {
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
            {item && customizing && <ItemCustomEditor key={`custom-${item.id}`} item={item} customizing={customizing} rarities={rarities ?? []} />}
            {item && <HiddenToggle entry={item} hiding={hiding} />}
            {item && <ItemPlacementPanel key={`placement-${item.id}`} itemId={item.id} />}
            <p style={DESCRIPTION_STYLE}>{item?.description ? item.description : <em>Keine Beschreibung vorhanden. </em>}</p>
        </DetailPanel>
    );
}
