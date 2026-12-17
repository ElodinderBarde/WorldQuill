import './PhoneSheet.css';

/**
 * Detail panel of a board that covers the screen on a phone while something is selected.
 * On a phone the panels stand one below the other, so the detail of a long list lies far below the selected row;
 * the sheet shows it at once, and "Zurück zur Liste" (onClose clears the selection) returns to the row.
 * On wider screens the sheet adds nothing: the content stays in its panel.
 */
export default function PhoneSheet({ open, onClose, children }) {
    return (
        <div className={`rq-phone-sheet${open ? ' is-open' : ''}`}>
            {open && <button type="button" className="rq-phone-sheet__back" onClick={onClose}>‹ Zurück zur Liste</button>}
            {children}
        </div>
    );
}
