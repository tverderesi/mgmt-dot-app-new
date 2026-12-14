import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

const en = {
  appearance: 'Appearance', clients: 'Clients', dark: 'Dark', dashboard: 'Dashboard',
  emptyClients: 'No clients yet.', emptyProjects: 'No projects yet.', error: 'Could not load the dashboard.',
  language: 'Language', light: 'Light', loading: 'Loading dashboard…', progress: '{{name}} progress',
  projects: 'Projects', retry: 'Try again', sample: 'Sample workspace. No accounts or live data connected.',
  skip: 'Skip to content', system: 'System',
};
const es: typeof en = {
  appearance: 'Apariencia', clients: 'Clientes', dark: 'Oscuro', dashboard: 'Panel',
  emptyClients: 'Aún no hay clientes.', emptyProjects: 'Aún no hay proyectos.', error: 'No se pudo cargar el panel.',
  language: 'Idioma', light: 'Claro', loading: 'Cargando el panel…', progress: 'Progreso de {{name}}',
  projects: 'Proyectos', retry: 'Reintentar', sample: 'Espacio de ejemplo. No hay cuentas ni datos reales conectados.',
  skip: 'Saltar al contenido', system: 'Sistema',
};
const ptBR: typeof en = {
  appearance: 'Aparência', clients: 'Clientes', dark: 'Escuro', dashboard: 'Painel',
  emptyClients: 'Ainda não há clientes.', emptyProjects: 'Ainda não há projetos.', error: 'Não foi possível carregar o painel.',
  language: 'Idioma', light: 'Claro', loading: 'Carregando painel…', progress: 'Progresso de {{name}}',
  projects: 'Projetos', retry: 'Tentar novamente', sample: 'Espaço de exemplo. Nenhuma conta ou dado real conectado.',
  skip: 'Pular para o conteúdo', system: 'Sistema',
};
export const languages = ['en', 'pt-BR', 'es'] as const;

export async function initI18n() {
  const browserLanguage = navigator.language.toLowerCase();
  const language = browserLanguage.startsWith('pt') ? 'pt-BR' : browserLanguage.startsWith('es') ? 'es' : 'en';
  await i18n.use(initReactI18next).init({
    lng: language, fallbackLng: 'en', interpolation: { escapeValue: false },
    resources: { en: { translation: en }, 'pt-BR': { translation: ptBR }, es: { translation: es } },
  });
  document.documentElement.lang = language;
  i18n.on('languageChanged', (next: string) => { document.documentElement.lang = next; });
}
