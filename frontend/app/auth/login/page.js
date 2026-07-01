'use client';
import { useState, useEffect, useRef } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuthStore } from '../../../lib/store';
import toast from 'react-hot-toast';

export default function LoginPage() {
  const { login, register, googleLogin, user, isLoading } = useAuthStore();
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams.get('redirect') || '/';
  const googleBtnRef = useRef(null);

  const [mode, setMode] = useState('login'); // 'login' | 'register' | 'forgot'
  const [form, setForm] = useState({ name: '', email: '', mobile: '', password: '', confirmPassword: '' });

  useEffect(() => {
    if (user) router.push(redirect);
  }, [user]);

  // Google Sign-In
  useEffect(() => {
    const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
    if (!clientId || !window.google) return;

    window.google.accounts.id.initialize({
      client_id: clientId,
      callback: async (response) => {
        const result = await googleLogin(response.credential);
        if (result.success) router.push(redirect);
      }
    });
    if (googleBtnRef.current) {
      window.google.accounts.id.renderButton(googleBtnRef.current, {
        theme: 'outline', size: 'large', width: '100%', text: 'signin_with'
      });
    }
  }, [mode]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (mode === 'register' && form.password !== form.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    let result;
    if (mode === 'login') {
      result = await login(form.email, form.password);
    } else {
      result = await register(form.name, form.email, form.mobile, form.password);
    }
    if (result?.success) router.push(redirect);
  };

  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }));

  return (
    <div className="min-h-screen bg-gradient-to-br from-maroon-950 via-maroon-900 to-maroon-800 flex items-center justify-center px-4 py-12">
      {/* Decorative */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-20 w-64 h-64 rounded-full border border-gold-500/10" />
        <div className="absolute bottom-20 right-20 w-96 h-96 rounded-full border border-gold-500/10" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full border border-white/5" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative w-full max-w-md"
      >
        {/* Logo */}
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-3">
            <div className="w-12 h-12 bg-gradient-gold rounded-full flex items-center justify-center shadow-gold">
              <span className="text-maroon-900 font-serif font-bold text-xl">S</span>
            </div>
            <div className="text-left">
              <div className="font-serif font-bold text-white text-lg">Shree Vijayalakshmi</div>
              <div className="text-gold-400 text-xs tracking-widest uppercase">Textiles</div>
            </div>
          </Link>
        </div>

        <div className="bg-white rounded-3xl shadow-2xl overflow-hidden">
          {/* Tab switcher */}
          {mode !== 'forgot' && (
            <div className="flex border-b border-gray-100">
              {['login', 'register'].map(m => (
                <button key={m} onClick={() => setMode(m)}
                  className={`flex-1 py-4 text-sm font-semibold transition-colors capitalize ${
                    mode === m ? 'bg-maroon-800 text-white' : 'text-gray-500 hover:text-maroon-800'
                  }`}
                >
                  {m === 'login' ? 'Sign In' : 'Create Account'}
                </button>
              ))}
            </div>
          )}

          <div className="p-8">
            <AnimatePresence mode="wait">
              <motion.div
                key={mode}
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                transition={{ duration: 0.2 }}
              >
                {mode === 'forgot' ? (
                  <ForgotPassword onBack={() => setMode('login')} />
                ) : (
                  <>
                    <h2 className="text-2xl font-serif font-bold text-maroon-800 mb-1">
                      {mode === 'login' ? 'Welcome back' : 'Join us today'}
                    </h2>
                    <p className="text-gray-500 text-sm mb-6">
                      {mode === 'login' ? 'Sign in to your account' : 'Create your account in minutes'}
                    </p>

                    <form onSubmit={handleSubmit} className="space-y-4">
                      {mode === 'register' && (
                        <div>
                          <label className="text-sm font-medium text-gray-700 block mb-1">Full Name</label>
                          <input value={form.name} onChange={set('name')} required placeholder="Your full name"
                            className="input-field" />
                        </div>
                      )}

                      <div>
                        <label className="text-sm font-medium text-gray-700 block mb-1">Email Address</label>
                        <input type="email" value={form.email} onChange={set('email')} required placeholder="you@example.com"
                          className="input-field" />
                      </div>

                      {mode === 'register' && (
                        <div>
                          <label className="text-sm font-medium text-gray-700 block mb-1">Mobile Number</label>
                          <input type="tel" value={form.mobile} onChange={set('mobile')} placeholder="+91 XXXXX XXXXX"
                            className="input-field" />
                        </div>
                      )}

                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <label className="text-sm font-medium text-gray-700">Password</label>
                          {mode === 'login' && (
                            <button type="button" onClick={() => setMode('forgot')}
                              className="text-xs text-maroon-800 hover:text-gold-600 transition-colors">
                              Forgot password?
                            </button>
                          )}
                        </div>
                        <input type="password" value={form.password} onChange={set('password')} required placeholder="••••••••"
                          minLength={6} className="input-field" />
                      </div>

                      {mode === 'register' && (
                        <div>
                          <label className="text-sm font-medium text-gray-700 block mb-1">Confirm Password</label>
                          <input type="password" value={form.confirmPassword} onChange={set('confirmPassword')} required
                            placeholder="••••••••" className="input-field" />
                        </div>
                      )}

                      <button type="submit" disabled={isLoading}
                        className="btn-primary w-full text-base py-3 disabled:opacity-60"
                      >
                        {isLoading ? 'Please wait...' : mode === 'login' ? 'Sign In' : 'Create Account'}
                      </button>
                    </form>

                    <div className="flex items-center gap-3 my-5">
                      <div className="flex-1 h-px bg-gray-200" />
                      <span className="text-xs text-gray-400 font-medium">OR CONTINUE WITH</span>
                      <div className="flex-1 h-px bg-gray-200" />
                    </div>

                    {/* Google Sign-In Button */}
                    <div ref={googleBtnRef} className="w-full flex justify-center" />

                    {/* Fallback Google button */}
                    <button
                      onClick={() => toast.info('Configure Google Client ID in .env to enable Google login')}
                      className="mt-3 w-full flex items-center justify-center gap-3 border border-gray-200 rounded-xl py-3 hover:bg-gray-50 transition-colors text-sm text-gray-700 font-medium"
                    >
                      <svg className="w-5 h-5" viewBox="0 0 24 24">
                        <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                        <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                        <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                        <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                      </svg>
                      Continue with Google
                    </button>

                    {mode === 'register' && (
                      <p className="text-xs text-gray-400 mt-4 text-center">
                        By creating an account, you agree to our{' '}
                        <a href="#" className="text-maroon-800 hover:underline">Terms</a> &{' '}
                        <a href="#" className="text-maroon-800 hover:underline">Privacy Policy</a>
                      </p>
                    )}
                  </>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

function ForgotPassword({ onBack }) {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const { forgotPassword } = require('../../../lib/api').authAPI;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await forgotPassword(email);
      setSent(true);
      toast.success('Password reset link sent!');
    } catch {
      toast.error('Email not found');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <button onClick={onBack} className="flex items-center gap-1 text-sm text-gray-500 hover:text-maroon-800 mb-5 transition-colors">
        ← Back to login
      </button>
      <h2 className="text-2xl font-serif font-bold text-maroon-800 mb-1">Reset Password</h2>
      <p className="text-gray-500 text-sm mb-6">Enter your email to receive a reset link</p>

      {sent ? (
        <div className="text-center py-6">
          <div className="text-5xl mb-4">📧</div>
          <p className="font-semibold text-gray-800 mb-2">Check your inbox</p>
          <p className="text-sm text-gray-500">We sent a reset link to <strong>{email}</strong></p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-sm font-medium text-gray-700 block mb-1">Email Address</label>
            <input type="email" value={email} onChange={e => setEmail(e.target.value)} required
              placeholder="you@example.com" className="input-field" />
          </div>
          <button type="submit" disabled={loading} className="btn-primary w-full disabled:opacity-60">
            {loading ? 'Sending...' : 'Send Reset Link'}
          </button>
        </form>
      )}
    </div>
  );
}
