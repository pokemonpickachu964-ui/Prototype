import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './styles/global.css';
import './styles/components.css';
import './styles/pages.css';

const rootEl = document.getElementById('root');
if (!rootEl) throw new Error('Root element #root not found');

// Note: routing lives in App.tsx (a single <BrowserRouter> there).
// Wrapping App in a second router here makes React Router throw
// "You cannot render a <Router> inside another <Router>" on first render.
createRoot(rootEl).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
