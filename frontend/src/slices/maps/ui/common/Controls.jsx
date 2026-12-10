import { useEffect, useState } from 'react';

import Modal from '@/core/ui/modal/Modal.jsx';
import { CLOSE_ON } from '@/core/ui/modal/closeOn.js';

/** Label above a control, with an optional hint below. */
export function Field({ label, hint, children, inline = false }) {
    return (
        <label className={inline ? 'mm-field mm-field--inline' : 'mm-field'}>
            <span className="mm-field__label">{label}</span>
            {children}
            {hint && <span className="mm-field__hint">{hint}</span>}
        </label>
    );
}

/**
 * Number input that keeps the typed text while it is incomplete ("1." or "") and reports only valid numbers.
 * Like that the user can clear the field and type a new value without the cursor jumping.
 */
export function NumberInput({ value, onChange, min, max, step = 'any', unit, disabled, title }) {
    const [text, setText] = useState(formatNumber(value));
    useEffect(() => setText(formatNumber(value)), [value]);
    const commit = (raw) => {
        const number = Number.parseFloat(String(raw).replace(',', '.'));
        if (Number.isFinite(number)) onChange(clamp(number, min, max));
        else setText(formatNumber(value));
    };
    return (
        <span className="mm-number">
            <input
                type="text"
                inputMode="decimal"
                value={text}
                disabled={disabled}
                title={title}
                data-step={step}
                onChange={(event) => setText(event.target.value)}
                onBlur={(event) => commit(event.target.value)}
                onKeyDown={(event) => {
                    if (event.key === 'Enter') commit(event.currentTarget.value);
                    event.stopPropagation();
                }}
            />
            {unit && <span className="mm-number__unit">{unit}</span>}
        </span>
    );
}

const clamp = (value, min, max) => Math.min(max ?? Infinity, Math.max(min ?? -Infinity, value));

function formatNumber(value) {
    if (!Number.isFinite(value)) return '';
    return String(Math.round(value * 1000) / 1000);
}

export function ColorInput({ value, onChange, disabled, title }) {
    return (
        <input
            className="mm-color"
            type="color"
            value={value}
            title={title}
            disabled={disabled}
            onChange={(event) => onChange(event.target.value)}
        />
    );
}

/** Slider 0..1 with the value in percent next to it. onRelease: end of a drag (seal the undo step). */
export function PercentSlider({ value, onChange, onRelease, disabled, min = 0, max = 1 }) {
    return (
        <span className="mm-slider">
            <input
                type="range"
                min={min}
                max={max}
                step={0.01}
                value={value}
                disabled={disabled}
                onChange={(event) => onChange(Number(event.target.value))}
                onPointerUp={onRelease}
                onKeyUp={onRelease}
            />
            <span className="mm-slider__value">{Math.round(value * 100)} %</span>
        </span>
    );
}

export function IconButton({ icon, label, onClick, active = false, disabled = false, shortcut, className = '', size = 18 }) {
    const Icon = icon;
    return (
        <button
            type="button"
            className={`mm-icon-button ${active ? 'is-active' : ''} ${className}`}
            onClick={onClick}
            disabled={disabled}
            title={shortcut ? `${label} (${shortcut})` : label}
            aria-label={label}
            aria-pressed={active}
        >
            <Icon size={size} aria-hidden="true" />
        </button>
    );
}

/** Dialog frame in the style of the Map Maker. */
export function Dialog({ title, onClose, children, footer, wide = false }) {
    return (
        <Modal
            onClose={onClose}
            closeOn={CLOSE_ON.OVERLAY}
            overlayClassName="mm-dialog-overlay"
            contentClassName={wide ? 'mm-dialog mm-dialog--wide' : 'mm-dialog'}
            showCloseButton
            closeButtonClassName="mm-dialog__close"
            lockBodyScroll
        >
            <h2 className="mm-dialog__title">{title}</h2>
            <div className="mm-dialog__body">{children}</div>
            {footer && <div className="mm-dialog__footer">{footer}</div>}
        </Modal>
    );
}

export function ConfirmDialog({ title, text, confirmLabel, danger = false, onConfirm, onCancel, busy = false }) {
    return (
        <Dialog
            title={title}
            onClose={onCancel}
            footer={(
                <>
                    <button type="button" className="mm-button" onClick={onCancel} disabled={busy}>Abbrechen</button>
                    <button type="button" className={danger ? 'mm-button mm-button--danger' : 'mm-button mm-button--primary'} onClick={onConfirm} disabled={busy}>
                        {confirmLabel}
                    </button>
                </>
            )}
        >
            <p>{text}</p>
        </Dialog>
    );
}

export function Message({ kind = 'error', children, onClose }) {
    if (!children) return null;
    return (
        <div className={`mm-message mm-message--${kind}`} role={kind === 'error' ? 'alert' : 'status'}>
            <span>{children}</span>
            {onClose && <button type="button" className="mm-message__close" onClick={onClose} aria-label="Schliessen">×</button>}
        </div>
    );
}
