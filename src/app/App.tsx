import { BrowserRouter } from 'react-router-dom';
import { AdminAuthProvider } from '@/features/auth/context/AuthContext';
import { AppRoutes } from './router';

export function App() {
  return (
    <AdminAuthProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AdminAuthProvider>
  );
}
