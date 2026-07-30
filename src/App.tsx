import { useEffect } from "react";
import { BrowserRouter } from "react-router-dom";

import { useAppDispatch } from "./hooks/redux.hooks";
import AppRoutes from "./routes/AppRoutes";
import { authService } from "./services/auth.service";
import {
  setAuthInitialized,
  setRestoredSession,
} from "./store/auth.slice";

export default function App() {
  const dispatch = useAppDispatch();

  useEffect(() => {
    async function restoreSession(): Promise<void> {
      try {
        const { accessToken } = await authService.refresh();

        const user = await authService.getCurrentUser();

        dispatch(
          setRestoredSession({
            accessToken,
            user,
          }),
        );
      } catch {
        dispatch(setAuthInitialized());
      }
    }

    void restoreSession();
  }, [dispatch]);

  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}