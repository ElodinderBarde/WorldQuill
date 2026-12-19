import { useState } from 'react';
import DetailPanel from '@/core/ui/detail/DetailPanel.jsx';
import HiddenToggle from '@/core/ui/catalog/HiddenToggle.jsx';
import { useCurrency } from '@/slices/world/usecase/useCurrency.js';
import ItemPriceEditor from './ItemPriceEditor.jsx';
import ItemCustomEditor from './ItemCustomEditor.jsx';
import ItemPlacementPanel from '@/slices/world/ui/ItemPlacementPanel.jsx';
import { ITEM_ORIGINS } from '../usecase/itemCustoms.js';
import './ItemForm.css';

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

/** Own settings of the user, hidden behind "Bearbeiten" so that the detail reads like a catalog page. */
function ItemEditSection({ item, hiding, pricing, customizing, rarities }) {
    const [editing, setEditing] = useState(false);
    if (!editing) {
        return (
            <div className="item-detail__edit-bar">
                <button type="button" onClick={() => setEditing(true)}>Bearbeiten</button>
            </div>
        );
    }
    return (
        <section className="item-detail__edit" aria-label="Item bearbeiten">
            <header className="item-detail__edit-head">
                <h4>Bearbeiten <span className="rq-hint">(nur für dich)</span></h4>
                <button type="button" onClick={() => setEditing(false)}>Fertig</button>
            </header>
            {customizing && (
                <ItemCustomEditor item={item} customizing={customizing} rarities={rarities ?? []} />
            )}
            <fieldset className="item-detail__group">
                <legend>Preis</legend>
                <ItemPriceEditor item={item} pricing={pricing} />
            </fieldset>
            <fieldset className="item-detail__group">
                <legend>Sichtbarkeit</legend>
                <HiddenToggle entry={item} hiding={hiding} />
            </fieldset>
        </section>
    );
}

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
            <p style={DESCRIPTION_STYLE}>{item?.description ? item.description : <em>Keine Beschreibung vorhanden. </em>}</p>
            {item?.note && <p className="item-detail__note"><strong>Deine Notiz:</strong> {item.note}</p>}
            {item && <ItemPlacementPanel key={`placement-${item.id}`} itemId={item.id} />}
            {item && (
                <ItemEditSection key={`edit-${item.id}`} item={item} hiding={hiding} pricing={pricing}
                                 customizing={customizing} rarities={rarities} />
            )}
        </DetailPanel>
    );
}
