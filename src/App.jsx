import { AuthProvider, useAuth } from './context/AuthContext';
import PortalLogin from './pages/PortalLogin';
import AdminDashboard from './pages/AdminDashboard';

function AdminGate() {
  const { user } = useAuth();
  if (!user || user.role !== 'ADMIN') {
    return <PortalLogin />;
  }
  return <AdminDashboard />;
}

export default function App() {
  return (
    <AuthProvider>
      <AdminGate />
    </AuthProvider>
  );
}
