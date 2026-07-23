import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { HiCheck, HiX, HiStar, HiLightningBolt, HiSparkles } from 'react-icons/hi';

const PLANS = [
  {
    name: 'Basic',
    monthly: 7.99,
    annual: 76.99,
    icon: HiStar,
    features: ['720p Quality', '1 Device', 'Limited Library', 'With Ads', 'Email Support'],
    notIncluded: ['Offline Downloads', 'Early Access', '4K + HDR'],
    color: 'border-white/10',
  },
  {
    name: 'Standard',
    monthly: 12.99,
    annual: 124.99,
    icon: HiLightningBolt,
    popular: true,
    features: ['1080p Quality', '2 Devices', 'Full Library', 'No Ads', 'Priority Support', 'Offline Downloads'],
    notIncluded: ['Early Access', '4K + HDR'],
    color: 'border-gravity-gold/50',
  },
  {
    name: 'Premium',
    monthly: 17.99,
    annual: 172.99,
    icon: HiSparkles,
    features: ['4K + HDR', '4 Devices', 'Full Library', 'No Ads', '24/7 VIP Support', 'Offline Downloads', 'Early Access', 'Dolby Atmos'],
    notIncluded: [],
    color: 'border-nebula-purple/50',
  },
];

export default function Pricing() {
  const [isAnnual, setIsAnnual] = useState(false);

  return (
    <div className="pt-24 pb-20 px-4 md:px-8 max-w-[1200px] mx-auto min-h-screen">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-12">
        <h1 className="text-3xl md:text-5xl font-display font-bold dark:text-white text-dark-bg mb-4">
          Choose Your <span className="text-gradient-gold">Plan</span>
        </h1>
        <p className="dark:text-white/50 text-dark-bg/50 text-sm md:text-base max-w-xl mx-auto mb-8">
          Unlock unlimited access to thousands of movies and shows. Cancel anytime.
        </p>

        {/* Toggle */}
        <div className="inline-flex items-center gap-4 p-1.5 rounded-2xl dark:bg-white/5 bg-black/5">
          <button onClick={() => setIsAnnual(false)}
            className={`px-6 py-2.5 rounded-xl text-sm font-semibold transition-all ${!isAnnual ? 'bg-gravity-gold text-dark-bg shadow-lg' : 'dark:text-white/60 text-dark-bg/60'}`}>
            Monthly
          </button>
          <button onClick={() => setIsAnnual(true)}
            className={`px-6 py-2.5 rounded-xl text-sm font-semibold transition-all flex items-center gap-2 ${isAnnual ? 'bg-gravity-gold text-dark-bg shadow-lg' : 'dark:text-white/60 text-dark-bg/60'}`}>
            Annual
            <span className="px-2 py-0.5 rounded-full text-xs bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">Save 20%</span>
          </button>
        </div>
      </motion.div>

      {/* Plans */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
        {PLANS.map((plan, idx) => (
          <motion.div
            key={plan.name}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.1 }}
            className={`relative p-6 md:p-8 rounded-3xl border dark:bg-dark-card bg-light-card ${plan.color}
              ${plan.popular ? 'md:-mt-4 md:mb-4 shadow-2xl gold-glow-sm' : 'dark:border-white/10 border-black/10'}
              transition-all duration-300 hover:shadow-xl`}
          >
            {plan.popular && (
              <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                <span className="badge-gold px-4 py-1.5 text-xs font-bold">Most Popular</span>
              </div>
            )}

            <plan.icon className={`w-8 h-8 mb-4 ${plan.popular ? 'text-gravity-gold' : 'dark:text-white/40 text-dark-bg/40'}`} />
            <h3 className="text-xl font-display font-bold dark:text-white text-dark-bg mb-1">{plan.name}</h3>

            <div className="flex items-baseline gap-1 mb-6">
              <span className="text-4xl font-display font-bold dark:text-white text-dark-bg">
                ${isAnnual ? plan.annual : plan.monthly}
              </span>
              <span className="dark:text-white/40 text-dark-bg/40 text-sm">/{isAnnual ? 'year' : 'month'}</span>
            </div>

            <ul className="space-y-3 mb-8">
              {plan.features.map((f) => (
                <li key={f} className="flex items-center gap-2.5 text-sm">
                  <HiCheck className="w-5 h-5 text-emerald-400 flex-shrink-0" />
                  <span className="dark:text-white/70 text-dark-bg/70">{f}</span>
                </li>
              ))}
              {plan.notIncluded.map((f) => (
                <li key={f} className="flex items-center gap-2.5 text-sm">
                  <HiX className="w-5 h-5 dark:text-white/15 text-dark-bg/15 flex-shrink-0" />
                  <span className="dark:text-white/25 text-dark-bg/25">{f}</span>
                </li>
              ))}
            </ul>

            <button className={`w-full py-3.5 rounded-xl font-semibold text-sm transition-all active:scale-95
              ${plan.popular
                ? 'bg-gravity-gold text-dark-bg hover:bg-gravity-gold-400 gold-glow-hover'
                : 'border dark:border-white/15 border-black/15 dark:text-white text-dark-bg dark:hover:bg-white/5 hover:bg-black/5'}`}>
              Choose {plan.name}
            </button>
          </motion.div>
        ))}
      </div>

      {/* Payment Card UI */}
      <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
        className="max-w-lg mx-auto p-8 rounded-3xl dark:bg-dark-card bg-light-card border dark:border-white/10 border-black/10">
        <h3 className="text-lg font-display font-semibold dark:text-white text-dark-bg mb-6">Payment Details</h3>
        <div className="space-y-4">
          <div>
            <label className="block text-sm dark:text-white/60 text-dark-bg/60 mb-1.5">Card Number</label>
            <input type="text" placeholder="4242 4242 4242 4242" maxLength="19" className="input-field font-mono tracking-wider" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm dark:text-white/60 text-dark-bg/60 mb-1.5">Expiry</label>
              <input type="text" placeholder="MM / YY" maxLength="7" className="input-field font-mono" />
            </div>
            <div>
              <label className="block text-sm dark:text-white/60 text-dark-bg/60 mb-1.5">CVC</label>
              <input type="text" placeholder="123" maxLength="4" className="input-field font-mono" />
            </div>
          </div>
          <button className="btn-primary w-full justify-center py-3.5 text-base mt-2">Start Free Trial</button>
          <p className="text-xs dark:text-white/30 text-dark-bg/30 text-center mt-3">🔒 Secured by 256-bit SSL encryption</p>
        </div>
      </motion.div>
    </div>
  );
}
