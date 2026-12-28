import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App.tsx';
import { readInitialData } from './lib/initialData.tsx';
import './index.css';

const root = document.getElementById('root')!;
const app = (
  <StrictMode>
    <BrowserRouter>
      <App initialData={readInitialData()} />
    </BrowserRouter>
  </StrictMode>
);

// Production pages arrive with their HTML already in place; the dev server and dashboard start empty.
if (root.firstElementChild) hydrateRoot(root, app);
else createRoot(root).render(app);
