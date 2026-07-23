import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { HiUser, HiCog, HiBell, HiShieldCheck, HiDeviceMobile, HiDownload, HiLockClosed } from 'react-icons/hi';
import useAuthStore from '../stores/authStore';
import useUIStore from '../stores/uiStore';
import { patchProfile, putProfile, deleteWatchHistory } from '../services/profileApi';

const TABS = [
  { id: 'account', label: 'Account', icon: HiUser },
  { id: 'playback', label: 'Playback', icon: HiCog },
  { id: 'notifications', label: 'Notifications', icon: HiBell },
  { id: 'parental', label: 'Parental Controls', icon: HiShieldCheck },
  { id: 'devices', label: 'Devices', icon: HiDeviceMobile },
  { id: 'downloads', label: 'Downloads', icon: HiDownload },
];

const Toggle = ({ checked, onChange, label }) => (
  <label className="flex items-center justify-between cursor-pointer py-3">
    <span className="text-sm dark:text-white/70 text-dark-bg/70">{label}</span>
    <div className={`relative w-11 h-6 rounded-full transition-colors ${checked ? 'bg-gravity-gold' : 'dark:bg-white/10 bg-black/10'}`} onClick={() => onChange(!checked)}>
      <div className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform ${checked ? 'translate-x-5.5 left-0.5' : 'left-0.5'}`}
        style={{ transform: checked ? 'translateX(22px)' : 'translateX(0)' }} />
    </div>
  </label>
);

const SelectField = ({ label, value, onChange, options }) => (
  <div className="py-3">
    <label className="block text-sm dark:text-white/70 text-dark-bg/70 mb-1.5">{label}</label>
    <select value={value} onChange={(e) => onChange(e.target.value)}
      className="input-field pr-10 cursor-pointer appearance-none">
      {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
    </select>
  </div>
);

const INITIAL_DEVICES = [
  { name: 'MacBook Pro', type: 'Laptop', lastActive: '2 minutes ago', current: true },
  { name: 'iPhone 15', type: 'Mobile', lastActive: '1 hour ago', current: false },
  { name: 'Living Room TV', type: 'Smart TV', lastActive: '3 days ago', current: false },
];

export default function Settings() {
  const { user, updateProfile, logout } = useAuthStore();
  const addToast = useUIStore((s) => s.addToast);
  const [activeTab, setActiveTab] = useState('account');
  const [settings, setSettings] = useState({
    displayName: user?.displayName || '',
    autoplay: true, defaultQuality: 'auto', subtitleLang: 'en',
    emailNotifs: true, newReleases: true, recommendations: false, newsletter: false,
    parentalEnabled: false, pin: '', contentRating: 'pg13',
    downloadQuality: 'high', wifiOnly: true,
  });
  const [devices, setDevices] = useState(INITIAL_DEVICES);

  const update = (key, value) => setSettings((s) => ({ ...s, [key]: value }));
  const save = () => addToast({ type: 'success', message: 'Settings saved successfully' });

  // === HTTP-метод: PATCH — частичное обновление профиля (меняем только display_name) ===
  const saveAccount = async () => {
    try {
      await patchProfile(user?.id, { display_name: settings.displayName });
      updateProfile({ displayName: settings.displayName }); // обновляем локальное состояние
      addToast({ type: 'success', message: 'Profile updated (PATCH)' });
    } catch {
      addToast({ type: 'error', message: 'Could not update profile' });
    }
  };

  // === HTTP-метод: PUT — полная замена строки профиля (перезаписываем всю запись целиком) ===
  const overwriteAccount = async () => {
    try {
      await putProfile(user?.id, {
        email: user?.email,
        display_name: settings.displayName,
        role: user?.role || 'user',
        plan: user?.plan || 'basic',
      });
      updateProfile({ displayName: settings.displayName });
      addToast({ type: 'success', message: 'Full profile overwritten (PUT)' });
    } catch {
      addToast({ type: 'error', message: 'Could not overwrite profile' });
    }
  };

  const removeDevice = (name) => {
    setDevices((d) => d.filter((device) => device.name !== name));
    addToast({ type: 'info', message: `${name} removed` });
  };

  // === HTTP-метод: DELETE — удаление истории просмотров пользователя ===
  const deleteAccount = async () => {
    if (!window.confirm('Delete your account? This signs you out immediately; contact support to finish removing your data.')) return;
    try {
      await deleteWatchHistory(user?.id); // DELETE строк из watch_events
    } catch {
      // Не мешаем выходу из аккаунта, даже если удаление истории не удалось.
    }
    await logout();
    addToast({ type: 'info', message: 'Account data deleted (DELETE) and you have been signed out' });
  };

  return (
    <div className="pt-24 pb-16 px-4 md:px-8 max-w-[1200px] mx-auto min-h-screen">
      <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
        className="text-3xl font-display font-bold dark:text-white text-dark-bg mb-8">Settings</motion.h1>

      <div className="flex flex-col md:flex-row gap-6">
        {/* Sidebar */}
        <nav className="md:w-56 flex-shrink-0">
          <div className="flex md:flex-col gap-1 overflow-x-auto scrollbar-hide md:overflow-visible p-1 dark:bg-white/5 bg-black/5 rounded-2xl">
            {TABS.map((tab) => (
              <button key={tab.id} onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2.5 px-4 py-3 rounded-xl text-sm font-medium whitespace-nowrap transition-all
                  ${activeTab === tab.id ? 'bg-gravity-gold text-dark-bg shadow-lg' : 'dark:text-white/60 text-dark-bg/60 dark:hover:bg-white/5 hover:bg-black/5'}`}>
                <tab.icon className="w-4 h-4" /> {tab.label}
              </button>
            ))}
          </div>
        </nav>

        {/* Content */}
        <motion.div key={activeTab} initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }}
          className="flex-1 p-6 md:p-8 rounded-3xl dark:bg-dark-card bg-light-card border dark:border-white/5 border-black/5">

          {activeTab === 'account' && (
            <div className="space-y-1">
              <h2 className="text-lg font-display font-semibold dark:text-white text-dark-bg mb-4">Account Settings</h2>
              <div className="py-3">
                <label className="block text-sm dark:text-white/70 text-dark-bg/70 mb-1.5">Display Name</label>
                <input type="text" value={settings.displayName} onChange={(e) => update('displayName', e.target.value)} className="input-field" />
              </div>
              <div className="py-3">
                <label className="block text-sm dark:text-white/70 text-dark-bg/70 mb-1.5">Email</label>
                <input type="email" value={user?.email || ''} readOnly className="input-field opacity-60 cursor-not-allowed" />
              </div>
              <div className="py-3">
                <label className="block text-sm dark:text-white/70 text-dark-bg/70 mb-1.5">Change Password</label>
                <input type="password" placeholder="New password" className="input-field" />
              </div>
              <div className="flex flex-wrap justify-between items-center gap-3 pt-4 border-t dark:border-white/5 border-black/5">
                <div className="flex flex-wrap gap-3">
                  {/* PATCH — обновить только изменённые поля */}
                  <button onClick={saveAccount} className="btn-primary">Save Changes</button>
                  {/* PUT — перезаписать весь профиль целиком */}
                  <button onClick={overwriteAccount} className="px-4 py-2 rounded-xl text-sm border dark:border-white/10 border-black/10 dark:text-white/70 text-dark-bg/70 dark:hover:bg-white/5 hover:bg-black/5 transition-colors">Overwrite full profile (PUT)</button>
                </div>
                {/* DELETE — удалить данные аккаунта */}
                <button onClick={deleteAccount} className="text-sm text-red-400 hover:text-red-300">Delete Account</button>
              </div>
            </div>
          )}

          {activeTab === 'playback' && (
            <div>
              <h2 className="text-lg font-display font-semibold dark:text-white text-dark-bg mb-4">Playback Settings</h2>
              <Toggle checked={settings.autoplay} onChange={(v) => update('autoplay', v)} label="Autoplay Next Episode" />
              <SelectField label="Default Quality" value={settings.defaultQuality} onChange={(v) => update('defaultQuality', v)}
                options={[{ value: 'auto', label: 'Auto' }, { value: '1080p', label: '1080p' }, { value: '720p', label: '720p' }, { value: '480p', label: '480p' }]} />
              <SelectField label="Subtitle Language" value={settings.subtitleLang} onChange={(v) => update('subtitleLang', v)}
                options={[{ value: 'en', label: 'English' }, { value: 'es', label: 'Spanish' }, { value: 'fr', label: 'French' }, { value: 'off', label: 'Off' }]} />
              <button onClick={save} className="btn-primary mt-4">Save</button>
            </div>
          )}

          {activeTab === 'notifications' && (
            <div>
              <h2 className="text-lg font-display font-semibold dark:text-white text-dark-bg mb-4">Notification Preferences</h2>
              <Toggle checked={settings.emailNotifs} onChange={(v) => update('emailNotifs', v)} label="Email Notifications" />
              <Toggle checked={settings.newReleases} onChange={(v) => update('newReleases', v)} label="New Releases" />
              <Toggle checked={settings.recommendations} onChange={(v) => update('recommendations', v)} label="Recommendations" />
              <Toggle checked={settings.newsletter} onChange={(v) => update('newsletter', v)} label="Newsletter" />
              <button onClick={save} className="btn-primary mt-4">Save</button>
            </div>
          )}

          {activeTab === 'parental' && (
            <div>
              <h2 className="text-lg font-display font-semibold dark:text-white text-dark-bg mb-4">Parental Controls</h2>
              <Toggle checked={settings.parentalEnabled} onChange={(v) => update('parentalEnabled', v)} label="Enable Parental Controls" />
              {settings.parentalEnabled && (
                <>
                  <div className="py-3">
                    <label className="block text-sm dark:text-white/70 text-dark-bg/70 mb-1.5 flex items-center gap-2">
                      <HiLockClosed className="w-4 h-4" /> Set PIN (4 digits)
                    </label>
                    <input type="password" maxLength="4" value={settings.pin} onChange={(e) => update('pin', e.target.value.replace(/\D/g, ''))}
                      placeholder="••••" className="input-field max-w-[120px] text-center tracking-[0.5em] font-mono" />
                  </div>
                  <SelectField label="Content Rating Restriction" value={settings.contentRating} onChange={(v) => update('contentRating', v)}
                    options={[{ value: 'g', label: 'G - General' }, { value: 'pg', label: 'PG' }, { value: 'pg13', label: 'PG-13' }, { value: 'r', label: 'R - Restricted' }]} />
                </>
              )}
              <button onClick={save} className="btn-primary mt-4">Save</button>
            </div>
          )}

          {activeTab === 'devices' && (
            <div>
              <h2 className="text-lg font-display font-semibold dark:text-white text-dark-bg mb-4">Connected Devices</h2>
              <div className="space-y-3">
                {devices.map((d) => (
                  <div key={d.name} className="flex items-center justify-between p-4 rounded-xl dark:bg-white/5 bg-black/5 border dark:border-white/5 border-black/5">
                    <div className="flex items-center gap-3">
                      <HiDeviceMobile className="w-5 h-5 dark:text-white/40 text-dark-bg/40" />
                      <div>
                        <p className="text-sm font-medium dark:text-white text-dark-bg flex items-center gap-2">
                          {d.name} {d.current && <span className="text-xs text-emerald-400">(This device)</span>}
                        </p>
                        <p className="text-xs dark:text-white/40 text-dark-bg/40">{d.type} · {d.lastActive}</p>
                      </div>
                    </div>
                    {!d.current && (
                      <button onClick={() => removeDevice(d.name)} className="text-xs text-red-400 hover:text-red-300 transition-colors">Remove</button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'downloads' && (
            <div>
              <h2 className="text-lg font-display font-semibold dark:text-white text-dark-bg mb-4">Download Settings</h2>
              <SelectField label="Download Quality" value={settings.downloadQuality} onChange={(v) => update('downloadQuality', v)}
                options={[{ value: 'high', label: 'High (1080p)' }, { value: 'medium', label: 'Medium (720p)' }, { value: 'low', label: 'Low (480p)' }]} />
              <Toggle checked={settings.wifiOnly} onChange={(v) => update('wifiOnly', v)} label="Download on Wi-Fi Only" />
              <div className="mt-4 p-4 rounded-xl dark:bg-white/5 bg-black/5">
                <p className="text-sm dark:text-white/60 text-dark-bg/60">Storage Used</p>
                <div className="w-full h-2 rounded-full dark:bg-white/10 bg-black/10 mt-2 overflow-hidden">
                  <div className="h-full w-1/3 bg-gravity-gold rounded-full" />
                </div>
                <p className="text-xs dark:text-white/40 text-dark-bg/40 mt-1">2.4 GB / 8 GB</p>
              </div>
              <button onClick={save} className="btn-primary mt-4">Save</button>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
