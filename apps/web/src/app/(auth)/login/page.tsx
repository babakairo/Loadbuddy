'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import { Eye, EyeOff, Loader2 } from 'lucide-react';

import { authApi } from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import type { LoginForm } from '@/types';

const loginSchema = z.object({
  email: z.string().email('Enter a valid email'),
  password: z.string().min(6, 'Password is required'),
});

export default function LoginPage() {
  const router = useRouter();
  const setAuth = useAuthStore((s) => s.setAuth);
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginForm>({ resolver: zodResolver(loginSchema) });

  const onSubmit = async (values: LoginForm) => {
    try {
      const { data } = await authApi.login(values);
      const { user, accessToken, refreshToken } = data.data;

      setAuth(user, accessToken, refreshToken);
      toast.success(`Welcome back, ${user.firstName}!`);

      switch (user.role) {
        case 'SHIPPER':    router.push('/shipper');     break;
        case 'TRANSPORTER': router.push('/transporter'); break;
        case 'ADMIN':      router.push('/admin');       break;
      }
    } catch (err: any) {
      const msg = err?.response?.data?.message || 'Login failed. Please try again.';
      toast.error(msg);
    }
  };

  return (
    <div className="card p-8">
      <div className="mb-6">
        <h1 className="text-xl font-bold text-gray-900">Sign in to your account</h1>
        <p className="text-sm text-gray-500 mt-1">Enter your credentials to access your dashboard</p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <label className="label" htmlFor="email">Email address</label>
          <input
            id="email"
            type="email"
            className="input"
            placeholder="you@company.co.zw"
            autoComplete="email"
            {...register('email')}
          />
          {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email.message}</p>}
        </div>

        <div>
          <label className="label" htmlFor="password">Password</label>
          <div className="relative">
            <input
              id="password"
              type={showPassword ? 'text' : 'password'}
              className="input pr-10"
              placeholder="••••••••"
              autoComplete="current-password"
              {...register('password')}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          {errors.password && <p className="mt-1 text-xs text-red-600">{errors.password.message}</p>}
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="btn-primary w-full mt-2"
        >
          {isSubmitting ? (
            <><Loader2 className="h-4 w-4 animate-spin" /> Signing in...</>
          ) : (
            'Sign in'
          )}
        </button>
      </form>

      <p className="mt-5 text-center text-sm text-gray-500">
        Don&apos;t have an account?{' '}
        <Link href="/register" className="font-semibold text-brand-700 hover:text-brand-800">
          Create account
        </Link>
      </p>

      {/* Demo credentials hint */}
      <div className="mt-5 rounded-lg bg-brand-50 border border-brand-100 p-3">
        <p className="text-xs font-medium text-brand-800 mb-1.5">Demo credentials:</p>
        <div className="space-y-0.5 text-xs text-brand-700">
          <p>Shipper: <span className="font-mono">tinashe@agroexports.co.zw</span></p>
          <p>Transporter: <span className="font-mono">tatenda@fastfreight.co.zw</span></p>
          <p>Admin: <span className="font-mono">admin@loadbuddy.co.zw</span></p>
          <p className="text-brand-600 mt-1">Password: <span className="font-mono">Shipper@1234!</span> / <span className="font-mono">Transporter@1234!</span> / <span className="font-mono">Admin@1234!</span></p>
        </div>
      </div>
    </div>
  );
}
