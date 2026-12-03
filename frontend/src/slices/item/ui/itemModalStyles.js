// Inline styles of the item modals (item picker of shop and inventory, shop presets).

export const OVERLAY_STYLE = {
    position: 'fixed',
    top: 0,
    left: 0,
    width: '100vw',
    height: '100vh',
    backgroundColor: 'color-mix(in srgb, var(--rq-page-bg-color) 70%, transparent)',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 9999,
};

export const CONTENT_STYLE = {
    backgroundColor: 'var(--rq-surface-color)',
    color: 'var(--rq-surface-text-color)',
    padding: '2rem',
    borderRadius: '8px',
    width: '90%',
    maxHeight: '90%',
    overflowY: 'auto',
    position: 'relative',
};

export const CLOSE_BUTTON_STYLE = {
    position: 'absolute',
    top: '1rem',
    right: '1rem',
    background: 'transparent',
    color: 'inherit',
    border: 'none',
    fontSize: '1.5rem',
    cursor: 'pointer',
};

export const WIDE_BUTTON_STYLE = {
    width: '100%',
    padding: '0.75rem',
    backgroundColor: 'var(--rq-button-bg-color)',
    color: 'var(--rq-button-text-color)',
    border: 'none',
    cursor: 'pointer',
};
