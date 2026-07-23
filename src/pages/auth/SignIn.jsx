import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { HiEye, HiEyeOff, HiMail, HiLockClosed } from 'react-icons/hi';
import { FcGoogle } from 'react-icons/fc';
import { FaApple } from 'react-icons/fa';
import Logo from '../../components/brand/Logo';
import useAuthStore from '../../stores/authStore';
import useUIStore from '../../stores/uiStore';

export default function SignIn() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const { login, isLoading } = useAuthStore();
  const addToast = useUIStore((s) => s.addToast);
  const navigate = useNavigate();
  const location = useLocation();
  const next = new URLSearchParams(location.search).get('next') || '/';

  const validate = () => {
    const errs = {};
    if (!email) errs.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(email)) errs.email = 'Invalid email format';
    if (!password) errs.password = 'Password is required';
    else if (password.length < 6) errs.password = 'Password must be at least 6 characters';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    try {
      await login(email, password);
      addToast({ type: 'success', message: 'Welcome back!', title: 'Signed in' });
      navigate(next);
    } catch {
      addToast({ type: 'error', message: 'Invalid credentials' });
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-16 dark:bg-dark-bg bg-light-bg relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-gravity-gold/5 rounded-full blur-3xl" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-nebula-purple/5 rounded-full blur-3xl" />

      <motion.div
        initial={{ opacity: 0, y: 30, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md relative z-10"
      >
        <div className="p-8 md:p-10 rounded-3xl dark:bg-dark-card/80 bg-light-surface/80 backdrop-blur-xl border dark:border-white/10 border-black/10 shadow-2xl">
          {/* Logo */}
          <div className="flex justify-center mb-8">
            <Link to="/"><Logo size="lg" /></Link>
          </div>

          <h1 className="text-2xl font-display font-bold dark:text-white text-dark-bg text-center mb-2">Welcome Back</h1>
          <p className="text-sm dark:text-white/40 text-dark-bg/40 text-center mb-8">Sign in to continue streaming</p>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Email */}
            <div>
              <label className="block text-sm font-medium dark:text-white/70 text-dark-bg/70 mb-1.5">Email</label>
              <div className="relative">
                <HiMail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 dark:text-white/20 text-dark-bg/20" />
                <input
                  type="email" value={email} onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className={`input-field pl-11 ${errors.email ? 'border-red-500/50 focus:border-red-500' : ''}`}
                />
              </div>
              {errors.email && <p className="text-red-400 text-xs mt-1.5">{errors.email}</p>}
            </div>

            {/* Password */}
            <div>
              <label className="block text-sm font-medium dark:text-white/70 text-dark-bg/70 mb-1.5">Password</label>
              <div className="relative">
                <HiLockClosed className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 dark:text-white/20 text-dark-bg/20" />
                <input
                  type={showPassword ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className={`input-field pl-11 pr-11 ${errors.password ? 'border-red-500/50 focus:border-red-500' : ''}`}
                />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3.5 top-1/2 -translate-y-1/2 dark:text-white/30 text-dark-bg/30 hover:text-gravity-gold transition-colors">
                  {showPassword ? <HiEyeOff className="w-5 h-5" /> : <HiEye className="w-5 h-5" />}
                </button>
              </div>
              {errors.password && <p className="text-red-400 text-xs mt-1.5">{errors.password}</p>}
            </div>

            {/* Remember / Forgot */}
            <div className="flex items-center justify-between text-sm">
              <label className="flex items-center gap-2 dark:text-white/60 text-dark-bg/60 cursor-pointer">
                <input type="checkbox" className="w-4 h-4 rounded border dark:border-white/20 border-black/20 accent-gravity-gold" />
                Remember me
              </label>
              <Link to="/forgot-password" className="text-gravity-gold hover:text-gravity-gold-400 transition-colors">Forgot password?</Link>
            </div>

            {/* Submit */}
            <button type="submit" disabled={isLoading} className="btn-primary w-full justify-center py-3.5 text-base disabled:opacity-50">
              {isLoading ? <div className="w-5 h-5 border-2 border-dark-bg/30 border-t-dark-bg rounded-full animate-spin" /> : 'Sign In'}
            </button>
          </form>

          {/* Divider */}
          <div className="flex items-center gap-3 my-6">
            <div className="flex-1 h-px dark:bg-white/10 bg-black/10" />
            <span className="text-xs dark:text-white/30 text-dark-bg/30 uppercase tracking-wider">or continue with</span>
            <div className="flex-1 h-px dark:bg-white/10 bg-black/10" />
          </div>

          {/* Social Buttons */}
          <div className="grid grid-cols-2 gap-3">
            <button className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl border dark:border-white/10 border-black/10 dark:hover:bg-white/5 hover:bg-black/5 transition-colors text-sm font-medium dark:text-white text-dark-bg">
              <FcGoogle className="w-5 h-5" /> Google
            </button>
            <button className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl border dark:border-white/10 border-black/10 dark:hover:bg-white/5 hover:bg-black/5 transition-colors text-sm font-medium dark:text-white text-dark-bg">
              <FaApple className="w-5 h-5" /> Apple
            </button>
          </div>

          {/* Sign Up Link */}
          <p className="text-center text-sm dark:text-white/40 text-dark-bg/40 mt-6">
            Don't have an account?{' '}
            <Link to={`/signup${location.search}`} className="text-gravity-gold hover:text-gravity-gold-400 font-medium transition-colors">Sign Up</Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
}
