import { groupedByShopGroup } from '../usecase/shopTypeGroups.js';

/** Options of a shop type select in optgroups by shop group. getValue/getName read a shop type (or option). */
export default function ShopTypeOptions({ shopTypes, getValue = (type) => type.id, getName = (type) => type.name }) {
    return groupedByShopGroup(shopTypes ?? [], getName, getName).map((group) => (
        <optgroup key={group.key} label={group.label}>
            {group.items.map((type) => <option key={getValue(type)} value={getValue(type)}>{getName(type)}</option>)}
        </optgroup>
    ));
}
