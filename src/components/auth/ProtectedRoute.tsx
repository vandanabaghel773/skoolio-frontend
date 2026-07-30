import { Navigate, Outlet, useLocation } from "react-router-dom";

import { useAppSelector } from "../../hooks/redux.hooks";

export default function ProtectedRoute() {
  const { accessToken, isInitialized } = useAppSelector(
    (state) => state.auth,
  );
  const location = useLocation();

  if (!isInitialized) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50">
        <p className="text-sm text-slate-600">
          Loading your session...
        </p>
      </main>
    );
  }

  if (!accessToken) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location.pathname }}
      />
    );
  }

  return <Outlet />;
}