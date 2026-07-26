'use client';
import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff, AlertCircle, Loader2, Route, MapPin, Gauge, FileText } from 'lucide-react';
import AppLogo from '@/components/ui/AppLogo';
import DemoCredentialsBox from './DemoCredentialsBox';
import { authenticateUser, storeUser } from '@/lib/auth';

export interface SignInFormValues {
  email: string;
  password: string;
}

const FEATURES = [
  {
    icon: <Route size={16} />,
    title: 'Nearest Neighbour & Dijkstra',
    desc: 'Two proven algorithms for real-time and optimal route planning',
  },
  {
    icon: <MapPin size={16} />,
    title: 'Interactive Route Map',
    desc: 'Color-coded driver paths with numbered stop markers on live map',
  },
  {
    icon: <Gauge size={16} />,
    title: 'Fleet Analytics',
    desc: 'Per-driver distance, efficiency scores, and workload balance metrics',
  },
  {
    icon: <FileText size={16} />,
    title: 'CSV & PDF Export',
    desc: 'Download route summaries and branded PDF reports instantly',
  },
];

export default function SignInContent() {
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const router = useRouter();

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<SignInFormValues>({ mode: 'onBlur' });

  async function onSubmit(data: SignInFormValues) {
    setIsSubmitting(true);
    setAuthError(null);
    // Backend integration point: replace with POST /api/auth/login
    await new Promise((r) => setTimeout(r, 900));
    const user = authenticateUser(data.email, data.password);
    if (!user) {
      setAuthError(
        'Invalid credentials — use the demo accounts below to sign in'
      );
      setIsSubmitting(false);
      return;
    }
    storeUser(user);
    if (user.role === 'admin') {
      router.push('/admin-analytics-dashboard');
    } else {
      router.push('/');
    }
  }

  return (
    <div className="min-h-screen flex bg-background">
      {/* Left Brand Panel */}
      <div className="hidden lg:flex lg:w-[52%] xl:w-[55%] flex-col justify-between p-10 bg-card border-r border-border relative overflow-hidden">
        {/* Background decoration */}
        <div className="absolute inset-0 pointer-events-none">
          <div
            className="absolute top-[-80px] right-[-80px] h-[360px] w-[360px] rounded-full opacity-10"
            style={{ background: 'radial-gradient(circle, var(--primary) 0%, transparent 70%)' }}
          />
          <div
            className="absolute bottom-[-60px] left-[-60px] h-[280px] w-[280px] rounded-full opacity-8"
            style={{ background: 'radial-gradient(circle, var(--info) 0%, transparent 70%)' }}
          />
        </div>

        {/* Logo */}
        <div className="relative z-10 flex items-center gap-3">
          <AppLogo size={36} />
          <span className="text-xl font-bold text-foreground tracking-tight">
            RouteOptimiser
          </span>
        </div>

        {/* Hero Text */}
        <div className="relative z-10 space-y-6">
          <div>
            <h2 className="text-3xl font-bold text-foreground leading-tight mb-3">
              Last-mile delivery,{' '}
              <span className="text-primary">precisely optimised</span>
            </h2>
            <p className="text-base text-muted-foreground leading-relaxed max-w-md">
              Upload your delivery stops, choose your algorithm, and generate
              efficient driver routes in seconds. Built for fleet managers who
              need clarity before the first van leaves the depot.
            </p>
          </div>

          {/* Features */}
          <div className="grid grid-cols-1 gap-4 max-w-md">
            {FEATURES.map((f) => (
              <div
                key={`feature-${f.title.replace(/\s+/g, '-').toLowerCase()}`}
                className="flex items-start gap-3"
              >
                <div className="flex-shrink-0 h-8 w-8 rounded-lg bg-primary/15 text-primary flex items-center justify-center">
                  {f.icon}
                </div>
                <div>
                  <p className="text-sm font-semibold text-foreground">{f.title}</p>
                  <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">{f.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="relative z-10">
          <p className="text-xs text-muted-foreground">
            RouteOptimiser · Enterprise Fleet Management · v2.4.1
          </p>
        </div>
      </div>

      {/* Right Form Panel */}
      <div className="flex-1 flex flex-col items-center justify-center p-6 sm:p-10">
        {/* MobileLogo */}
        <div className="flex lg:hidden items-center gap-2.5 mb-8">
          <AppLogo size={32} />
          <span className="text-lg font-bold text-foreground">RouteOptimiser</span>
        </div>

        <div className="w-full max-w-[420px] space-y-6">
          {/* Heading */}
          <div>
            <h1 className="text-2xl font-bold text-foreground tracking-tight mb-1">
              Sign in to your account
            </h1>
            <p className="text-sm text-muted-foreground">
              Enter your credentials to access the fleet dashboard
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
            {/* Email */}
            <div>
              <label
                htmlFor="email"
                className="block text-sm font-medium text-foreground mb-1.5"
              >
                Email address
              </label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                placeholder="you@routeoptimiser.io"
                {...register('email', {
                  required: 'Email address is required',
                  pattern: {
                    value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                    message: 'Enter a valid email address',
                  },
                })}
                className={`w-full px-4 py-2.5 rounded-md bg-input border text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring transition-all ${
                  errors.email ? 'border-danger focus:ring-danger' : 'border-border'
                }`}
              />
              {errors.email && (
                <p className="mt-1.5 text-xs text-danger flex items-center gap-1.5">
                  <AlertCircle size={12} className="flex-shrink-0" />
                  {errors.email.message}
                </p>
              )}
            </div>

            {/* Password */}
            <div>
              <label
                htmlFor="password"
                className="block text-sm font-medium text-foreground mb-1.5"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  {...register('password', {
                    required: 'Password is required',
                    minLength: {
                      value: 6,
                      message: 'Password must be at least 6 characters',
                    },
                  })}
                  className={`w-full px-4 py-2.5 pr-11 rounded-md bg-input border text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring transition-all ${
                    errors.password ? 'border-danger focus:ring-danger' : 'border-border'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {errors.password && (
                <p className="mt-1.5 text-xs text-danger flex items-center gap-1.5">
                  <AlertCircle size={12} className="flex-shrink-0" />
                  {errors.password.message}
                </p>
              )}
            </div>

            {/* Remember me */}
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  className="h-4 w-4 rounded border-border bg-input accent-primary cursor-pointer"
                />
                <span className="text-sm text-muted-foreground">Remember me</span>
              </label>
              <button
                type="button"
                className="text-sm text-primary hover:text-primary/80 font-medium transition-colors"
              >
                Forgot password?
              </button>
            </div>

            {/* Auth Error */}
            {authError && (
              <div className="flex items-start gap-2.5 rounded-lg bg-danger/10 border border-danger/20 px-3.5 py-3 fade-in">
                <AlertCircle size={15} className="text-danger flex-shrink-0 mt-0.5" />
                <p className="text-sm text-danger leading-relaxed">{authError}</p>
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="btn-primary w-full flex items-center justify-center gap-2.5 py-3 rounded-lg text-sm font-semibold"
              style={{ minHeight: '44px' }}
            >
              {isSubmitting ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  Signing in…
                </>
              ) : (
                'Sign in to RouteOptimiser'
              )}
            </button>
          </form>

          {/* Demo Credentials */}
          <DemoCredentialsBox setValue={setValue} />

          {/* Footer note */}
          <p className="text-center text-xs text-muted-foreground">
            By signing in you agree to the{' '}
            <button className="text-primary hover:underline">Terms of Service</button>
            {' '}and{' '}
            <button className="text-primary hover:underline">Privacy Policy</button>
          </p>
        </div>
      </div>
    </div>
  );
}