// Inline styles of the add-item modals (no CSS file existed for them).

export const OVERLAY_STYLE = {
    position: 'fixed',
    top: 0,
    left: 0,
    width: '100vw',
    height: '100vh',
    backgroundColor: 'rgba(0,0,0,0.7)',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 9999,
};

export const CONTENT_STYLE = {
    backgroundColor: '#1e1e1e',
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
    color: 'white',
    border: 'none',
    fontSize: '1.5rem',
    cursor: 'pointer',
};

export const WIDE_BUTTON_STYLE = {
    width: '100%',
    padding: '0.75rem',
    backgroundColor: '#333',
    color: 'white',
    border: 'none',
    cursor: 'pointer',
};
