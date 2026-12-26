import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AuthLayout } from '@/components/layout/AuthLayout';
import { Button } from '@/components/ui/Button';
import { Alert } from '@/components/ui/Alert';
import { OtpInput } from '@/components/ui/OtpInput';
import { authService } from '@/services/auth.service';
import { useAuthStore } from '@/stores/auth.store';
import { extractErrorMessage } from '@/lib/utils';

interface VerifyState {
  identifier?: string;
  purpose?: 'MOBILE_VERIFY' | 'EMAIL_VERIFY';
  customerId?: string;
  maskedTarget?: string;
  devOtp?: string;
  otpError?: string | null;
  fromRegistration?: boolean;
}

export function VerifyOtpPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const setSession = useAuthStore((s) => s.setSession);
  const updateCustomer = useAuthStore((s) => s.updateCustomer);
  const currentCustomer = useAuthStore((s) => s.customer);

  const state = (location.state as VerifyState | null) || {};
  const identifier = state.identifier || currentCustomer?.mobile || '';
  const purpose = state.purpose || 'MOBILE_VERIFY';

  const [code, setCode] = useState('');
  const [devOtp, setDevOtp] = useState<string | null>(state.devOtp || null);
  const [autoStatus, setAutoStatus] = useState<string | null>(
    state.devOtp ? 'OTP received — auto-filling and signing you in...' : null
  );
  const [error, setError] = useState<string | null>(state.otpError || null);
  const [success, setSuccess] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [cooldown, setCooldown] = useState(state.fromRegistration ? 60 : 0);
  const autoVerifiedRef = useRef<string | null>(null);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setInterval(() => setCooldown((c) => Math.max(0, c - 1)), 1000);
    return () => window.clearInterval(timer);
  }, [cooldown]);

  const verifyCode = useCallback(
    async (otpToVerify: string) => {
      setError(null);
      setSuccess(null);
      if (!identifier) {
        setError('Missing mobile/email identifier. Please log in or register again.');
        return;
      }
      if (otpToVerify.length !== 6) {
        setError('Please enter the 6-digit OTP.');
        return;
      }
      setBusy(true);
      try {
        const res = await authService.verifyOtp({
          identifier,
          purpose,
          code: otpToVerify,
        });
        if (res.data.customer && res.data.accessToken) {
          setSession(res.data.customer, res.data.accessToken);
        } else if (res.data.customer && currentCustomer) {
          updateCustomer(res.data.customer);
        }
        setAutoStatus(null);
        setSuccess('Verified! Signing you in automatically...');
        window.setTimeout(() => {
          navigate('/portal', { replace: true });
        }, 500);
      } catch (err) {
        setAutoStatus(null);
        setError(extractErrorMessage(err, 'OTP verification failed.'));
      } finally {
        setBusy(false);
      }
    },
    [identifier, purpose, setSession, updateCustomer, currentCustomer, navigate]
  );

  // Auto-fill and auto-submit OTP when backend provides devOtp (development mode only)
  useEffect(() => {
    if (!devOtp || devOtp.length !== 6 || !identifier) return;
    if (autoVerifiedRef.current === devOtp) return;

    const fillTimer = window.setTimeout(() => {
      setCode(devOtp);
      setAutoStatus('OTP fetched automatically — verifying and logging in...');
    }, 500);

    const submitTimer = window.setTimeout(() => {
      if (autoVerifiedRef.current === devOtp) return;
      autoVerifiedRef.current = devOtp;
      void verifyCode(devOtp);
    }, 1100);

    return () => {
      window.clearTimeout(fillTimer);
      window.clearTimeout(submitTimer);
    };
  }, [devOtp, identifier, verifyCode]);

  const handleResend = async () => {
    setError(null);
    setSuccess(null);
    if (!identifier) return;
    setBusy(true);
    try {
      const res = await authService.requestOtp({ identifier, purpose });
      setCooldown(res.data.resendAfterSeconds || 60);
      if (res.data.devOtp) {
        autoVerifiedRef.current = null;
        setCode('');
        setDevOtp(res.data.devOtp);
        setAutoStatus('OTP received — auto-filling and signing you in...');
      } else {
        setSuccess(`A new OTP has been sent to ${res.data.maskedTarget}.`);
      }
    } catch (err) {
      setError(extractErrorMessage(err, 'Could not resend OTP.'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthLayout
      title={purpose === 'EMAIL_VERIFY' ? 'Verify your email' : 'Verify your mobile number'}
      subtitle="Enter the 6-digit verification code to activate your account."
    >
      {state.customerId && (
        <Alert variant="info" className="mb-4" title="Account created">
          Your Customer ID is <strong className="tabular-nums">{state.customerId}</strong>.
        </Alert>
      )}
      {devOtp && (
        <Alert variant="info" className="mb-4" title="Your OTP (Development Mode)">
          <div className="flex items-center justify-between gap-2 mt-0.5">
            <span className="text-base font-bold tracking-[0.25em] text-primary tabular-nums">
              {devOtp}
            </span>
            <span className="text-[11px] text-nsc-muted">Auto-verifying</span>
          </div>
          {autoStatus && <p className="mt-1 text-[11px] text-nsc-muted">{autoStatus}</p>}
        </Alert>
      )}
      {error && (
        <Alert variant="error" className="mb-4">
          {error}
        </Alert>
      )}
      {success && (
        <Alert variant="success" className="mb-4">
          {success}
        </Alert>
      )}

      <div className="space-y-5">
        <p className="text-xs text-center text-nsc-muted">
          Target: <strong className="text-nsc-text">{state.maskedTarget || identifier || '—'}</strong>
        </p>

        <OtpInput value={code} onChange={setCode} disabled={busy} />

        <Button
          type="button"
          className="w-full"
          size="lg"
          isLoading={busy}
          onClick={() => void verifyCode(code)}
        >
          Verify OTP
        </Button>

        <div className="flex items-center justify-between text-xs pt-1">
          <Link
            to={currentCustomer ? '/portal' : '/login'}
            className="text-nsc-muted hover:text-nsc-text"
          >
            {currentCustomer ? 'Back to dashboard' : 'Skip & sign in later'}
          </Link>
          <button
            type="button"
            onClick={handleResend}
            disabled={busy || cooldown > 0 || !identifier}
            className="font-medium text-primary hover:underline disabled:text-nsc-muted disabled:no-underline"
          >
            {cooldown > 0 ? `Resend in ${cooldown}s` : 'Resend OTP'}
          </button>
        </div>
      </div>
    </AuthLayout>
  );
}
