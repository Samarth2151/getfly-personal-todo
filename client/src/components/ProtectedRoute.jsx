import { LoaderCircle, ListTodo } from 'lucide-react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function ProtectedRoute() {
  const { token, user, authLoading } = useAuth();

  if (authLoading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f6f8fb] text-slate-700 dark:bg-[#0b1220] dark:text-slate-200">
        <div className="flex flex-col items-center gap-4">
          <span className="grid h-12 w-12 place-items-center rounded-2xl bg-blue-600 text-white shadow-lg shadow-blue-600/20">
            <ListTodo size={23} />
          </span>
          <LoaderCircle className="animate-spin text-blue-600" size={22} aria-label="Loading your workspace" />
        </div>
      </main>
    );
  }

  if (!token || !user) return <Navigate to="/login" replace />;
  return <Outlet />;
}
