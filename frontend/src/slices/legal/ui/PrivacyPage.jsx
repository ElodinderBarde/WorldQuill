import MarkdownView from '@/core/ui/markdown/MarkdownView.jsx';
import privacyText from '../content/datenschutz.md?raw';
import './Legal.css';

/**
 * Privacy policy (DSG Art. 19, DSGVO Art. 13), public without login. The page shows only the text:
 * no navbar, no request to the backend, so it gives no access to the content of the tool.
 */
export default function PrivacyPage() {
    return (
        <main className="legal-page">
            <MarkdownView value={privacyText} />
        </main>
    );
}
