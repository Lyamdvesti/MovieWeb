import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { HiEye, HiEyeOff, HiMail, HiLockClosed, HiUser } from 'react-icons/hi';
import { FcGoogle } from 'react-icons/fc';
import { FaApple } from 'react-icons/fa';
import Logo from '../../components/brand/Logo';
import useAuthStore from '../../stores/authStore';
import useUIStore from '../../stores/uiStore';

// Defined at module scope (not inside SignUp) so its component identity is
// stable across renders — otherwise every keystroke remounts the input and
// steals focus.
function InputField({ icon: Icon, label, field, type = 'text', placeholder, value, onChange, error, isPassword, showPassword, onTogglePassword }) {
  return (
    <div>
      <label className="block text-sm font-medium dark:text-white/70 text-dark-bg/70 mb-1.5">{label}</label>
      <div className="relative">
        <Icon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 dark:text-white/20 text-dark-bg/20" />
        <input type={type} value={value} onChange={(e) => onChange(field, e.target.value)} placeholder={placeholder}
          className={`input-field pl-11 ${isPassword ? 'pr-11' : ''} ${error ? 'border-red-500/50' : ''}`} />
        {isPassword && (
          <button type="button" onClick={onTogglePassword} className="absolute right-3.5 top-1/2 -translate-y-1/2 dark:text-white/30 text-dark-bg/30 hover:text-gravity-gold">
            {showPassword ? <HiEyeOff className="w-5 h-5" /> : <HiEye className="w-5 h-5" />}
          </button>
        )}
      </div>
      {error && <p className="text-red-400 text-xs mt-1.5">{error}</p>}
    </div>
  );
}

export default function SignUp() {
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [errors, setErrors] = useState({});
  const { register, isLoading } = useAuthStore();
  const addToast = useUIStore((s) => s.addToast);
  const navigate = useNavigate();
  const location = useLocation();
  const next = new URLSearchParams(location.search).get('next') || '/';

  const update = (field, value) => setForm((f) => ({ ...f, [field]: value }));

  const getStrength = () => {
    const p = form.password;
    if (!p) return { level: 0, label: '', color: '' };
    let score = 0;
    if (p.length >= 8) score++;
    if (/[A-Z]/.test(p)) score++;
    if (/[0-9]/.test(p)) score++;
    if (/[^A-Za-z0-9]/.test(p)) score++;
    if (score <= 1) return { level: 1, label: 'Weak', color: 'bg-red-500' };
    if (score <= 2) return { level: 2, label: 'Medium', color: 'bg-amber-500' };
    return { level: 3, label: 'Strong', color: 'bg-emerald-500' };
  };
  const strength = getStrength();

  const validate = () => {
    const errs = {};
    if (!form.name.trim()) errs.name = 'Name is required';
    if (!form.email) errs.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(form.email)) errs.email = 'Invalid email';
    if (!form.password) errs.password = 'Password is required';
    else if (form.password.length < 6) errs.password = 'At least 6 characters';
    if (form.password !== form.confirmPassword) errs.confirmPassword = 'Passwords don\'t match';
    if (!agreed) errs.agreed = 'You must accept the terms';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    try {
      const result = await register(form.email, form.password, form.name);
      if (result?.needsConfirmation) {
        addToast({ type: 'info', message: 'Check your email to confirm your account.', title: 'Almost there' });
        navigate(`/signin${location.search}`);
        return;
      }
      addToast({ type: 'success', message: 'Account created!', title: 'Welcome to ANTIGRAVITY' });
      navigate(next);
    } catch (err) { addToast({ type: 'error', message: err?.message || 'Registration failed' }); }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-16 dark:bg-dark-bg bg-light-bg relative overflow-hidden">
      <div className="absolute top-1/3 right-1/4 w-96 h-96 bg-nebula-purple/5 rounded-full blur-3xl" />
      <div className="absolute bottom-1/3 left-1/4 w-96 h-96 bg-gravity-gold/5 rounded-full blur-3xl" />

      <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md relative z-10">
        <div className="p-8 md:p-10 rounded-3xl dark:bg-dark-card/80 bg-light-surface/80 backdrop-blur-xl border dark:border-white/10 border-black/10 shadow-2xl">
          <div className="flex justify-center mb-6"><Link to="/"><Logo size="lg" /></Link></div>
          <h1 className="text-2xl font-display font-bold dark:text-white text-dark-bg text-center mb-2">Create Account</h1>
          <p className="text-sm dark:text-white/40 text-dark-bg/40 text-center mb-8">Start your cinematic journey</p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <InputField icon={HiUser} label="Display Name" field="name" placeholder="John Doe" value={form.name} onChange={update} error={errors.name} />
            <InputField icon={HiMail} label="Email" field="email" type="email" placeholder="you@example.com" value={form.email} onChange={update} error={errors.email} />
            <InputField icon={HiLockClosed} label="Password" field="password" type={showPassword ? 'text' : 'password'} placeholder="••••••••" value={form.password} onChange={update} error={errors.password} isPassword showPassword={showPassword} onTogglePassword={() => setShowPassword(!showPassword)} />

            {/* Strength Bar */}
            {form.password && (
              <div className="flex items-center gap-2">
                <div className="flex-1 flex gap-1">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className={`h-1 flex-1 rounded-full transition-colors ${i <= strength.level ? strength.color : 'dark:bg-white/10 bg-black/10'}`} />
                  ))}
                </div>
                <span className={`text-xs ${strength.color?.replace('bg-', 'text-')}`}>{strength.label}</span>
              </div>
            )}

            <InputField icon={HiLockClosed} label="Confirm Password" field="confirmPassword" type="password" placeholder="••••••••" value={form.confirmPassword} onChange={update} error={errors.confirmPassword} />

            {/* Terms */}
            <label className="flex items-start gap-2 cursor-pointer">
              <input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} className="w-4 h-4 mt-0.5 rounded border dark:border-white/20 accent-gravity-gold" />
              <span className="text-xs dark:text-white/50 text-dark-bg/50">I agree to the <a href="#" className="text-gravity-gold">Terms of Service</a> and <a href="#" className="text-gravity-gold">Privacy Policy</a></span>
            </label>
            {errors.agreed && <p className="text-red-400 text-xs">{errors.agreed}</p>}

            <button type="submit" disabled={isLoading} className="btn-primary w-full justify-center py-3.5 text-base disabled:opacity-50 mt-2">
              {isLoading ? <div className="w-5 h-5 border-2 border-dark-bg/30 border-t-dark-bg rounded-full animate-spin" /> : 'Create Account'}
            </button>
          </form>

          <div className="flex items-center gap-3 my-6">
            <div className="flex-1 h-px dark:bg-white/10 bg-black/10" />
            <span className="text-xs dark:text-white/30 text-dark-bg/30 uppercase tracking-wider">or</span>
            <div className="flex-1 h-px dark:bg-white/10 bg-black/10" />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <button className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl border dark:border-white/10 border-black/10 dark:hover:bg-white/5 hover:bg-black/5 transition-colors text-sm font-medium dark:text-white text-dark-bg">
              <FcGoogle className="w-5 h-5" /> Google
            </button>
            <button className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl border dark:border-white/10 border-black/10 dark:hover:bg-white/5 hover:bg-black/5 transition-colors text-sm font-medium dark:text-white text-dark-bg">
              <FaApple className="w-5 h-5" /> Apple
            </button>
          </div>

          <p className="text-center text-sm dark:text-white/40 text-dark-bg/40 mt-6">
            Already have an account? <Link to={`/signin${location.search}`} className="text-gravity-gold hover:text-gravity-gold-400 font-medium">Sign In</Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
}
