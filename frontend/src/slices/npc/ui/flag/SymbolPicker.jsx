import { useState } from 'react';
import { symbolLabel, symbolOptions } from '../../usecase/npcSymbols.js';
import { SYMBOL_ICON } from './symbols.js';
import './SymbolPicker.css';

/**
 * Choice of the NPC symbol with images instead of a text list. The preview shows the symbol under the mouse,
 * otherwise the chosen one. keys: symbols of the backend (GET /api/symbols); value: key or ''; onChange(key or '').
 * list: entries with image and name in several columns instead of image tiles.
 */
export default function SymbolPicker({ keys, value, onChange, label = 'Symbol', list = false }) {
    const [hovered, setHovered] = useState(null);
    const shown = hovered ?? (value || null);
    const icon = shown ? SYMBOL_ICON[shown] : null;

    return (
        <div className={`npc-symbol-picker${list ? ' npc-symbol-picker--list' : ''}`}>
            <div className="npc-symbol-picker__preview" aria-live="polite">
                {icon ? <img src={icon} alt="" /> : <span className="npc-symbol-picker__none">—</span>}
                <span>{shown ? symbolLabel(shown) ?? shown : 'ohne Symbol'}</span>
            </div>
            <div className="npc-symbol-picker__grid" role="radiogroup" aria-label={label}>
                <button type="button" role="radio" aria-checked={!value} title="ohne Symbol"
                        className={!value ? 'is-selected' : ''} onClick={() => onChange('')}>—{list && <span>ohne Symbol</span>}</button>
                {symbolOptions(keys).map((option) => (
                    <button key={option.value} type="button" role="radio" aria-checked={value === option.value}
                            title={option.label} className={value === option.value ? 'is-selected' : ''}
                            onClick={() => onChange(option.value)}
                            onMouseEnter={() => setHovered(option.value)} onMouseLeave={() => setHovered(null)}
                            onFocus={() => setHovered(option.value)} onBlur={() => setHovered(null)}>
                        {SYMBOL_ICON[option.value] ? <img src={SYMBOL_ICON[option.value]} alt={list ? '' : option.label} /> : !list && option.label}
                        {list && <span>{option.label}</span>}
                    </button>
                ))}
            </div>
        </div>
    );
}
