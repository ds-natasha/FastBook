import { Navigate, Outlet } from 'react-router-dom';

export default function ProtectedRoute({ user, isLoading, redirectPath = '/login' }) {
  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <p className="text-lg text-gray-500 dark:text-gray-400">Authenticating...</p>
      </div>
    );
  }

  if (!user) {
    return <Navigate to={redirectPath} replace />;
  }

  return <Outlet />;
}