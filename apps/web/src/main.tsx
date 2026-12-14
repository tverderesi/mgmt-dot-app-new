import { createRoot } from 'react-dom/client';
import '@tverderesi/trellis/styles/tooltip.css';
import '@tverderesi/trellis/styles/button.css';
import '@tverderesi/trellis/styles/mgmt.css';
import App from './app/App';
import { initI18n } from './app/i18n';
import './design_system/theme.css';
import './design_system/layout.css';

const node = document.getElementById('root');
if (!node) throw new Error('Missing application root');

void initI18n().then(() => createRoot(node).render(<App />));
