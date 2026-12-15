import React, { Suspense, lazy } from 'react';
import { createRoot } from 'react-dom/client';
import Home from './pages/Home';
import './styles/main.css';

// The public homepage never needs to download the dashboard or project editor code.
const Admin = lazy(() => import('./pages/Admin'));
const ProjectPage = lazy(() => import('./pages/Project'));
const path = window.location.pathname.replace(/\/+$/, '');
const route = path.split('/').pop();
const Page = route === 'admin' ? Admin : route === 'project' ? ProjectPage : Home;
createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <Suspense fallback={<div className="loading-page container">Loading Digitalkiwi…</div>}><Page/></Suspense>
  </React.StrictMode>
);
