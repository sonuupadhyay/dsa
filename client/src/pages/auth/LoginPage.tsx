import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Eye, EyeOff } from 'lucide-react';
import { AuthLayout } from '@/components/layout/AuthLayout';
import { Button } from '@/components/ui/Button';
import { Alert } from '@/components/ui/Alert';
import { FieldError, Input, Label } from '@/components/ui/FormControls';
import { OtpInput } from '@/components/ui/OtpInput';
import { authService } from '@/services/auth.service';
import { useAuthStore } from '@/stores/auth.store';
import { cn, extractErrorMessage } from '@/lib/utils';

const passwordSchema = z.object({
  identifier: z.string().trim().min(5, 'Enter your registered email or 10-digit mobile number.'),
  password: z.string().min(1, 'Password is required.'),
});

type PasswordForm = z.infer<typeof passwordSchema>;

export function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const setSession = useAuthStore((s) => s.setSession);
  const fromPath = (location.state as { from?: string } | null)?.from || '/portal';

  const [mode, setMode] = useState<'password' | 'otp'>('password');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [otpIdentifier, setOtpIdentifier] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otpMaskedTarget, setOtpMaskedTarget] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [devOtp, setDevOtp] = useState<string | null>(null);
  const [otpBusy, setOtpBusy] = useState(false);
  const autoLoginOtpRef = useRef<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<PasswordForm>({ resolver: zodResolver(passwordSchema) });

  const onPasswordLogin = async (values: PasswordForm) => {
    setError(null);
    try {
      const res = await authService.login(values);
      setSession(res.data.customer, res.data.accessToken);
      navigate(fromPath, { replace: true });
    } catch (err) {
      setError(extractErrorMessage(err, 'Unable to log in. Please verify your details.'));
    }
  };

  const handleRequestLoginOtp = async () => {
    setError(null);
    if (otpIdentifier.trim().length < 5) {
      setError('Enter your registered email or 10-digit mobile number.');
      return;
    }
    setOtpBusy(true);
    try {
      const res = await authService.requestOtp({
        identifier: otpIdentifier.trim(),
        purpose: 'LOGIN',
      });
      setOtpSent(true);
      setOtpMaskedTarget(res.data.maskedTarget);
      if (res.data.devOtp) {
        autoLoginOtpRef.current = null;
        setOtpCode('');
        setDevOtp(res.data.devOtp);
      } else {
        setDevOtp(null);
      }
    } catch (err) {
      setError(extractErrorMessage(err, 'Unable to send OTP.'));
    } finally {
      setOtpBusy(false);
    }
  };

  const handleVerifyLoginOtp = useCallback(
    async (codeOverride?: string) => {
      const codeToCheck = codeOverride ?? otpCode;
      setError(null);
      if (codeToCheck.length !== 6) {
        setError('Enter the 6-digit OTP code.');
        return;
      }
      setOtpBusy(true);
      try {
        const res = await authService.verifyOtp({
          identifier: otpIdentifier.trim(),
          purpose: 'LOGIN',
          code: codeToCheck,
        });
        if (res.data.customer && res.data.accessToken) {
          setSession(res.data.customer, res.data.accessToken);
          navigate(fromPath, { replace: true });
        }
      } catch (err) {
        setError(extractErrorMessage(err, 'OTP verification failed.'));
      } finally {
        setOtpBusy(false);
      }
    },
    [otpCode, otpIdentifier, setSession, navigate, fromPath]
  );

  // Auto-fill and auto-login when backend provides devOtp (development mode only)
  useEffect(() => {
    if (!otpSent || !devOtp || devOtp.length !== 6) return;
    if (autoLoginOtpRef.current === devOtp) return;

    const fillTimer = window.setTimeout(() => setOtpCode(devOtp), 500);
    const submitTimer = window.setTimeout(() => {
      if (autoLoginOtpRef.current === devOtp) return;
      autoLoginOtpRef.current = devOtp;
      void handleVerifyLoginOtp(devOtp);
    }, 1100);

    return () => {
      window.clearTimeout(fillTimer);
      window.clearTimeout(submitTimer);
    };
  }, [otpSent, devOtp, handleVerifyLoginOtp]);

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Sign in to access your NSC customer account and profile."
    >
      <div className="grid grid-cols-2 rounded-lg bg-primary-light p-1 mb-5">
        <button
          type="button"
          onClick={() => {
            setMode('password');
            setError(null);
          }}
          className={cn(
            'rounded-md py-2 text-xs font-semibold transition-colors',
            mode === 'password'
              ? 'bg-white text-nsc-text shadow-sm'
              : 'text-nsc-muted hover:text-nsc-text'
          )}
        >
          Password Login
        </button>
        <button
          type="button"
          onClick={() => {
            setMode('otp');
            setError(null);
          }}
          className={cn(
            'rounded-md py-2 text-xs font-semibold transition-colors',
            mode === 'otp'
              ? 'bg-white text-nsc-text shadow-sm'
              : 'text-nsc-muted hover:text-nsc-text'
          )}
        >
          OTP Login
        </button>
      </div>

      {error && (
        <Alert variant="error" className="mb-4">
          {error}
        </Alert>
      )}

      {mode === 'password' ? (
        <form onSubmit={handleSubmit(onPasswordLogin)} className="space-y-4" noValidate>
          <div>
            <Label htmlFor="identifier" required>
              Email or Mobile Number
            </Label>
            <Input
              id="identifier"
              placeholder="rahul@example.com or 9876543210"
              autoComplete="username"
              error={errors.identifier?.message}
              {...register('identifier')}
            />
            <FieldError message={errors.identifier?.message} />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <Label htmlFor="password" required className="mb-0">
                Password
              </Label>
              <Link
                to="/forgot-password"
                className="text-xs font-medium text-primary hover:underline"
              >
                Forgot password?
              </Link>
            </div>
            <div className="relative">
              <Input
                id="password"
                type={showPassword ? 'text' : 'password'}
                placeholder="Enter your password"
                autoComplete="current-password"
                className="pr-10"
                error={errors.password?.message}
                {...register('password')}
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-nsc-muted hover:text-nsc-text"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            <FieldError message={errors.password?.message} />
          </div>

          <Button type="submit" className="w-full" size="lg" isLoading={isSubmitting}>
            Sign In
          </Button>
        </form>
      ) : (
        <div className="space-y-4">
          <div>
            <Label htmlFor="otp-identifier" required>
              Registered Email or Mobile Number
            </Label>
            <Input
              id="otp-identifier"
              placeholder="rahul@example.com or 9876543210"
              value={otpIdentifier}
              disabled={otpSent}
              onChange={(e) => setOtpIdentifier(e.target.value)}
            />
          </div>

          {!otpSent ? (
            <Button
              type="button"
              className="w-full"
              size="lg"
              isLoading={otpBusy}
              onClick={handleRequestLoginOtp}
            >
              Send Login OTP
            </Button>
          ) : (
            <>
              {devOtp ? (
                <Alert variant="info" title="Your Login OTP (Development Mode)">
                  <div className="flex items-center justify-between gap-2 mt-0.5">
                    <span className="text-base font-bold tracking-[0.25em] text-primary tabular-nums">
                      {devOtp}
                    </span>
                    <span className="text-[11px] text-nsc-muted">Auto-signing in...</span>
                  </div>
                </Alert>
              ) : (
                <Alert variant="info">
                  Enter the 6-digit OTP sent to <strong>{otpMaskedTarget}</strong>.
                </Alert>
              )}
              <OtpInput value={otpCode} onChange={setOtpCode} disabled={otpBusy} />
              <Button
                type="button"
                className="w-full"
                size="lg"
                isLoading={otpBusy}
                onClick={() => void handleVerifyLoginOtp()}
              >
                Verify & Sign In
              </Button>
              <div className="flex items-center justify-between text-xs">
                <button
                  type="button"
                  onClick={() => {
                    setOtpSent(false);
                    setOtpCode('');
                    setDevOtp(null);
                    autoLoginOtpRef.current = null;
                  }}
                  className="text-nsc-muted hover:text-nsc-text"
                >
                  Change email/mobile
                </button>
                <button
                  type="button"
                  onClick={handleRequestLoginOtp}
                  disabled={otpBusy}
                  className="font-medium text-primary hover:underline"
                >
                  Resend OTP
                </button>
              </div>
            </>
          )}
        </div>
      )}

      <p className="mt-6 text-center text-xs text-nsc-muted">
        New to NSC?{' '}
        <Link to="/register" className="font-semibold text-primary hover:underline">
          Create a customer account
        </Link>
      </p>
    </AuthLayout>
  );
}
