import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { HiMail, HiCheckCircle, HiArrowLeft } from 'react-icons/hi';
import Logo from '../../components/brand/Logo';
import useAuthStore from '../../stores/authStore';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const resetPassword = useAuthStore((s) => s.resetPassword);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !/\S+@\S+\.\S+/.test(email)) { setError('Please enter a valid email'); return; }
    setError('');
    setLoading(true);
    try {
      await resetPassword(email);
      setSent(true);
    } catch {
      setError('Could not send reset email. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-16 dark:bg-dark-bg bg-light-bg relative overflow-hidden">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-gravity-gold/3 rounded-full blur-3xl" />

      <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md relative z-10">
        <div className="p-8 md:p-10 rounded-3xl dark:bg-dark-card/80 bg-light-surface/80 backdrop-blur-xl border dark:border-white/10 border-black/10 shadow-2xl text-center">
          <div className="flex justify-center mb-6"><Link to="/"><Logo size="lg" /></Link></div>

          <AnimatePresence mode="wait">
            {!sent ? (
              <motion.div key="form" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <h1 className="text-2xl font-display font-bold dark:text-white text-dark-bg mb-2">Reset Password</h1>
                <p className="text-sm dark:text-white/40 text-dark-bg/40 mb-8">Enter your email and we'll send you reset instructions</p>

                <form onSubmit={handleSubmit} className="space-y-5">
                  <div className="text-left">
                    <label className="block text-sm font-medium dark:text-white/70 text-dark-bg/70 mb-1.5">Email</label>
                    <div className="relative">
                      <HiMail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 dark:text-white/20 text-dark-bg/20" />
                      <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com"
                        className={`input-field pl-11 ${error ? 'border-red-500/50' : ''}`} />
                    </div>
                    {error && <p className="text-red-400 text-xs mt-1.5">{error}</p>}
                  </div>

                  <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-3.5 text-base disabled:opacity-50">
                    {loading ? <div className="w-5 h-5 border-2 border-dark-bg/30 border-t-dark-bg rounded-full animate-spin" /> : 'Send Reset Link'}
                  </button>
                </form>
              </motion.div>
            ) : (
              <motion.div key="success" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}>
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', damping: 15, delay: 0.2 }}
                  className="w-20 h-20 rounded-full bg-emerald-500/10 flex items-center justify-center mx-auto mb-6"
                >
                  <HiCheckCircle className="w-12 h-12 text-emerald-500" />
                </motion.div>
                <h2 className="text-2xl font-display font-bold dark:text-white text-dark-bg mb-2">Check Your Email</h2>
                <p className="text-sm dark:text-white/50 text-dark-bg/50 mb-2">We sent a password reset link to</p>
                <p className="text-sm text-gravity-gold font-medium mb-8">{email}</p>
              </motion.div>
            )}
          </AnimatePresence>

          <Link to="/signin" className="inline-flex items-center gap-1.5 text-sm text-gravity-gold hover:text-gravity-gold-400 transition-colors mt-4">
            <HiArrowLeft className="w-4 h-4" /> Back to Sign In
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
