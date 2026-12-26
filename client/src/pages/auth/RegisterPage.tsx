import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { AuthLayout } from '@/components/layout/AuthLayout';
import { Button } from '@/components/ui/Button';
import { Alert } from '@/components/ui/Alert';
import { FieldError, Input, Label } from '@/components/ui/FormControls';
import { authService } from '@/services/auth.service';
import { extractErrorMessage } from '@/lib/utils';

const registerSchema = z
  .object({
    fullName: z.string().trim().min(2, 'Full name is required.'),
    mobile: z.string().trim().regex(/^[6-9]\d{9}$/, 'Enter a valid 10-digit Indian mobile number.'),
    email: z.string().trim().email('Enter a valid email address.'),
    dateOfBirth: z
      .string()
      .min(1, 'Date of birth is required.')
      .refine((v) => {
        const age = (Date.now() - new Date(v).getTime()) / (365.25 * 24 * 3600 * 1000);
        return age >= 18;
      }, 'You must be at least 18 years old.'),
    city: z.string().trim().min(2, 'City is required.'),
    state: z.string().trim().min(2, 'State is required.'),
    pincode: z.string().trim().regex(/^\d{6}$/, 'Enter a valid 6-digit pincode.'),
    referralCode: z.string().trim().max(32).optional(),
    password: z
      .string()
      .min(8, 'Minimum 8 characters required.')
      .regex(/[A-Z]/, 'Include at least 1 uppercase letter.')
      .regex(/[a-z]/, 'Include at least 1 lowercase letter.')
      .regex(/\d/, 'Include at least 1 number.')
      .regex(/[^A-Za-z0-9]/, 'Include at least 1 special character.'),
    confirmPassword: z.string(),
    acceptTerms: z.literal(true, {
      errorMap: () => ({ message: 'Please accept the Terms & Conditions.' }),
    }),
    acceptPrivacy: z.literal(true, {
      errorMap: () => ({ message: 'Please accept the Privacy Policy.' }),
    }),
    marketingConsent: z.boolean().default(false),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: 'Passwords do not match.',
    path: ['confirmPassword'],
  });

type RegisterFormValues = z.infer<typeof registerSchema>;

export function RegisterPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [error, setError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      referralCode: searchParams.get('ref') || '',
      marketingConsent: false,
    },
  });

  const onSubmit = async (values: RegisterFormValues) => {
    setError(null);
    try {
      const res = await authService.register({
        ...values,
        referralCode: values.referralCode || undefined,
      });

      const channel = res.data.otpDispatch?.channel ?? 'MOBILE';
      const identifier = channel === 'EMAIL' ? values.email : values.mobile;
      const purpose = channel === 'EMAIL' ? 'EMAIL_VERIFY' : 'MOBILE_VERIFY';

      navigate('/verify-otp', {
        replace: true,
        state: {
          identifier,
          purpose,
          customerId: res.data.customer.customerId,
          maskedTarget: res.data.otpDispatch?.maskedTarget ?? identifier,
          devOtp: res.data.otpDispatch?.devOtp,
          otpError: res.data.otpError,
          fromRegistration: true,
        },
      });
    } catch (err) {
      setError(extractErrorMessage(err, 'Registration failed. Please check your details.'));
    }
  };

  return (
    <AuthLayout
      title="Create your NSC account"
      subtitle="Register once to manage loan profiles, verification, and partner lender applications."
    >
      {error && (
        <Alert variant="error" className="mb-4">
          {error}
        </Alert>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <div>
          <Label htmlFor="fullName" required>
            Full Name (as per PAN)
          </Label>
          <Input
            id="fullName"
            placeholder="Rahul Sharma"
            error={errors.fullName?.message}
            {...register('fullName')}
          />
          <FieldError message={errors.fullName?.message} />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <Label htmlFor="mobile" required>
              Mobile Number
            </Label>
            <Input
              id="mobile"
              inputMode="numeric"
              maxLength={10}
              placeholder="9876543210"
              error={errors.mobile?.message}
              {...register('mobile')}
            />
            <FieldError message={errors.mobile?.message} />
          </div>
          <div>
            <Label htmlFor="dateOfBirth" required>
              Date of Birth
            </Label>
            <Input
              id="dateOfBirth"
              type="date"
              error={errors.dateOfBirth?.message}
              {...register('dateOfBirth')}
            />
            <FieldError message={errors.dateOfBirth?.message} />
          </div>
        </div>

        <div>
          <Label htmlFor="email" required>
            Email Address
          </Label>
          <Input
            id="email"
            type="email"
            placeholder="rahul@example.com"
            error={errors.email?.message}
            {...register('email')}
          />
          <FieldError message={errors.email?.message} />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
          <div>
            <Label htmlFor="city" required>
              City
            </Label>
            <Input
              id="city"
              placeholder="Bhopal"
              error={errors.city?.message}
              {...register('city')}
            />
            <FieldError message={errors.city?.message} />
          </div>
          <div>
            <Label htmlFor="state" required>
              State
            </Label>
            <Input
              id="state"
              placeholder="Madhya Pradesh"
              error={errors.state?.message}
              {...register('state')}
            />
            <FieldError message={errors.state?.message} />
          </div>
          <div>
            <Label htmlFor="pincode" required>
              Pincode
            </Label>
            <Input
              id="pincode"
              inputMode="numeric"
              maxLength={6}
              placeholder="462001"
              error={errors.pincode?.message}
              {...register('pincode')}
            />
            <FieldError message={errors.pincode?.message} />
          </div>
        </div>

        <div>
          <Label htmlFor="referralCode">Referral / DSA Code (optional)</Label>
          <Input
            id="referralCode"
            placeholder="Enter referral code if you have one"
            {...register('referralCode')}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <Label htmlFor="password" required>
              Password
            </Label>
            <Input
              id="password"
              type="password"
              autoComplete="new-password"
              placeholder="Strong password"
              error={errors.password?.message}
              {...register('password')}
            />
            <FieldError message={errors.password?.message} />
          </div>
          <div>
            <Label htmlFor="confirmPassword" required>
              Confirm Password
            </Label>
            <Input
              id="confirmPassword"
              type="password"
              autoComplete="new-password"
              placeholder="Repeat password"
              error={errors.confirmPassword?.message}
              {...register('confirmPassword')}
            />
            <FieldError message={errors.confirmPassword?.message} />
          </div>
        </div>

        <div className="space-y-2.5 rounded-lg border border-nsc-border bg-primary-surface p-3.5">
          <label className="flex items-start gap-2.5 text-xs text-nsc-text cursor-pointer">
            <input
              type="checkbox"
              className="mt-0.5 rounded border-nsc-border text-primary focus:ring-primary"
              {...register('acceptTerms')}
            />
            <span>
              I accept the Terms &amp; Conditions of Namah Siddham Corporation Private Limited.{' '}
              <span className="text-nsc-error">*</span>
            </span>
          </label>
          <FieldError message={errors.acceptTerms?.message} />

          <label className="flex items-start gap-2.5 text-xs text-nsc-text cursor-pointer">
            <input
              type="checkbox"
              className="mt-0.5 rounded border-nsc-border text-primary focus:ring-primary"
              {...register('acceptPrivacy')}
            />
            <span>
              I accept the Privacy Policy and consent to processing my account data for loan facilitation.{' '}
              <span className="text-nsc-error">*</span>
            </span>
          </label>
          <FieldError message={errors.acceptPrivacy?.message} />

          <label className="flex items-start gap-2.5 text-xs text-nsc-muted cursor-pointer">
            <input
              type="checkbox"
              className="mt-0.5 rounded border-nsc-border text-primary focus:ring-primary"
              {...register('marketingConsent')}
            />
            <span>
              (Optional) I agree to receive product updates and promotional messages via SMS, Email, or WhatsApp.
            </span>
          </label>
        </div>

        <Button type="submit" className="w-full" size="lg" isLoading={isSubmitting}>
          Register Account
        </Button>
      </form>

      <p className="mt-5 text-center text-xs text-nsc-muted">
        Already registered?{' '}
        <Link to="/login" className="font-semibold text-primary hover:underline">
          Sign in here
        </Link>
      </p>
    </AuthLayout>
  );
}
