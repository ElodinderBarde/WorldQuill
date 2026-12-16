import SettingsFrame from '@/core/ui/settings/SettingsFrame.jsx';
import ParchmentSettings from './ParchmentSettings.jsx';
import MarkdownView from './MarkdownView.jsx';
import Parchment from './Parchment.jsx';
import { OLD_STYLE_PARTS } from './markdownAppearance.js';
import { useParchmentSetting } from './useParchmentSetting.js';
import './Markdown.css';

const SAMPLE = '## Die alte Chronik\n\nEs war einmal ein Königreich am Rande der Welt. Seine Türme reichten bis in die Wolken, '
    + 'und seine Bibliothek hütete Bücher, die niemand mehr lesen konnte.';

/** Settings of the texts: parchment of the read view and the old fonts, each part with its own switch. */
export default function MarkdownSettingsPanel({ onClose }) {
    const setting = useParchmentSetting();
    const sample = <MarkdownView value={SAMPLE} collapsibleHeadings={false} inParchment={setting.enabled} />;

    return (
        <SettingsFrame onClose={onClose} className="md-settings">
            <h2>Texte</h2>
            <p className="md-settings__hint">Gilt für die Leseansicht der Notizen. Die Einstellung liegt im Browser.</p>
            <ParchmentSettings setting={setting} />
            <fieldset className="md-settings__old">
                <legend>Altschrift</legend>
                {OLD_STYLE_PARTS.map((part) => (
                    <label key={part.key}>
                        <input type="checkbox" checked={setting[part.key]} onChange={(event) => setting.change({ [part.key]: event.target.checked })} />
                        {part.label}
                    </label>
                ))}
                <label>
                    <input type="checkbox" checked={setting.parchmentOnly} onChange={(event) => setting.change({ parchmentOnly: event.target.checked })} />
                    Nur im Pergament
                </label>
            </fieldset>
            <div className="md-settings__sample" aria-label="Vorschau">
                {setting.enabled ? <Parchment rollKey="sample" grain={setting.grain}>{sample}</Parchment> : sample}
            </div>
        </SettingsFrame>
    );
}
