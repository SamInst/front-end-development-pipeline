import { createBrowserRouter } from 'react-router-dom';
import { AppShell } from '../components/layout/AppShell';
import { RequireAuth } from './RequireAuth';
import { LoginPage } from './LoginPage';
import { ProjetosPage } from './ProjetosPage';
import { BoardPage } from './BoardPage';
import { MetricasPage } from './MetricasPage';

export const router = createBrowserRouter([
  { path: '/login', element: <LoginPage /> },
  {
    element: <RequireAuth />,
    children: [
      {
        element: <AppShell />,
        children: [
          { path: '/', element: <ProjetosPage /> },
          { path: '/projetos/:id', element: <BoardPage /> },
          { path: '/projetos/:id/metricas', element: <MetricasPage /> },
        ],
      },
    ],
  },
]);
