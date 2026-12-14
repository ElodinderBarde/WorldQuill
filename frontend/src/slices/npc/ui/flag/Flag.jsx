import { symbolKey, symbolLabel } from '../../usecase/npcSymbols.js';
import { SYMBOL_ICON } from './symbols.js';
import frame from './media/grapesframe.svg';
import background from './media/shadow with glow.svg';
import './Flag.css';

const DEFAULT_FLAG_SIZE = 200;
const FLAG_HEIGHT_RATIO = 1.6;

/** Clan flag of an NPC: background, frame and its symbol (key, or an old letter a ... z). */
export default function Flag({ symbol, size = DEFAULT_FLAG_SIZE }) {
    const icon = symbol ? SYMBOL_ICON[symbolKey(symbol)] : null;
    if (!icon) return null;

    return (
        <div className="flag-container" style={{ width: size, height: size * FLAG_HEIGHT_RATIO }}>
            <img src={background} className="flag-background" alt="" />
            <img src={frame} className="flag-frame" alt="" />
            <img src={icon} className="flag-symbol" alt={symbolLabel(symbol) ?? symbol} />
        </div>
    );
}
