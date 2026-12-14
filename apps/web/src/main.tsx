import { createRoot } from 'react-dom/client';
import '@tverderesi/tessellate/styles/tooltip.css';
import '@tverderesi/tessellate/styles/button.css';
import '@tverderesi/tessellate/styles/mgmt.css';
import App from './app/App';
import { initI18n } from './app/i18n';
import './design_system/theme.css';
import './design_system/layout.css';

const node = document.getElementById('root');
if (!node) throw new Error('Missing application root');

void initI18n().then(() => createRoot(node).render(<App />));
