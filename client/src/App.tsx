import { useEffect, useRef } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { isApiConfigured, performRefresh } from '@/lib/api';
import { hasSessionHint, useAuthStore } from '@/stores/auth.store';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { PortalLayout } from '@/components/layout/PortalLayout';
import { HomePage } from '@/pages/public/HomePage';
import { ProductsPage } from '@/pages/public/ProductsPage';
import { LoginPage } from '@/pages/auth/LoginPage';
import { RegisterPage } from '@/pages/auth/RegisterPage';
import { VerifyOtpPage } from '@/pages/auth/VerifyOtpPage';
import { ForgotPasswordPage } from '@/pages/auth/ForgotPasswordPage';
import { ResetPasswordPage } from '@/pages/auth/ResetPasswordPage';
import { DashboardPage } from '@/pages/portal/DashboardPage';
import { ProfilePage } from '@/pages/portal/ProfilePage';
import { SecurityPage } from '@/pages/portal/SecurityPage';
import { PrivacyPage } from '@/pages/portal/PrivacyPage';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
      staleTime: 30_000,
    },
  },
});

function SessionBootstrap({ children }: { children: React.ReactNode }) {
  const clearSession = useAuthStore((s) => s.clearSession);
  const bootstrappedRef = useRef(false);

  useEffect(() => {
    if (bootstrappedRef.current) return;
    bootstrappedRef.current = true;

    // Never fire /refresh-token for first-time or logged-out visitors browsing public pages
    if (!isApiConfigured || !hasSessionHint()) {
      clearSession();
      return;
    }

    // Single-flight deduplicated refresh (safe under StrictMode & concurrent 401s)
    void performRefresh();
  }, [clearSession]);

  return <>{children}</>;
}

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <SessionBootstrap>
          <Routes>
            {/* Public Website (Finovest / Zinexa Light Blue + White) */}
            <Route path="/" element={<HomePage />} />
            <Route path="/products" element={<ProductsPage />} />

            {/* Auth */}
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/verify-otp" element={<VerifyOtpPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/reset-password" element={<ResetPasswordPage />} />

            {/* Protected Customer Portal (Ezi Loan / Fazztrack / FundSure UI) */}
            <Route
              path="/portal"
              element={
                <ProtectedRoute>
                  <PortalLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<DashboardPage />} />
              <Route path="profile" element={<ProfilePage />} />
              <Route path="security" element={<SecurityPage />} />
              <Route path="privacy" element={<PrivacyPage />} />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </SessionBootstrap>
      </BrowserRouter>
    </QueryClientProvider>
  );
}
export default App;
