import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import 'gridstack/dist/gridstack.min.css';
// Theme variables first: all other styles read them.
import './core/ui/theme/theme.css';
import './core/ui/styles/index.css';
import './core/ui/styles/main.css';
import './core/ui/styles/webFonts.css';
import App from './comproot/App.jsx';
import { configureAuth } from './slices/auth/comproot/configureAuth.js';

configureAuth();

createRoot(document.getElementById('root')).render(
    <StrictMode>
        <App />
    </StrictMode>,
);
