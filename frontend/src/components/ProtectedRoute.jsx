import { useEffect, useState } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { adminService } from '../services/api';

export default function ProtectedRoute() {
  const [status, setStatus] = useState('checking'); // checking | authed | unauthed
  const [admin, setAdmin] = useState(null);

  useEffect(() => {
    let active = true;
    adminService
      .getMe()
      .then((data) => {
        if (active) {
          setAdmin(data.admin);
          setStatus('authed');
        }
      })
      .catch(() => {
        if (active) setStatus('unauthed');
      });
    return () => {
      active = false;
    };
  }, []);

  if (status === 'checking') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#07050c] text-sm text-zinc-400">
        Verifying moderator session...
      </div>
    );
  }

  if (status === 'unauthed') {
    return <Navigate to="/admin/login" replace />;
  }

  return <Outlet context={{ admin }} />;
}
