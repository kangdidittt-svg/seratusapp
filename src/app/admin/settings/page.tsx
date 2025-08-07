'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowLeftIcon,
  CogIcon,
  BellIcon,
  UserIcon,
  CheckCircleIcon,
  XMarkIcon
} from '@heroicons/react/24/outline';

interface Settings {
  siteName: string;
  siteDescription: string;
  portfolioGridColumns: number;
  profileImage: string;
  aboutContent: {
    title: string;
    description: string;
    experience: string;
    specialties: string[];
    skills: { name: string; level: number }[];
    achievements: string[];
    profileImage: string;
  };
  socialLinks: {
    instagram?: string;
    twitter?: string;
    behance?: string;
    dribbble?: string;
    artstation?: string;
  };
  contactInfo: {
    email: string;
    phone?: string;
    location?: string;
  };
  notifications: {
    emailNotifications: boolean;
    orderNotifications: boolean;
    marketingEmails: boolean;
  };
}

interface NotificationState {
  pendingOrders: number;
  lastChecked: string;
}

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<Settings | null>(null);
  const [notifications, setNotifications] = useState<NotificationState>({
    pendingOrders: 0,
    lastChecked: new Date().toISOString()
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState<'general' | 'notifications' | 'profile'>('general');
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const showMessage = (type: 'success' | 'error', text: string) => {
    setMessage({ type, text });
    setTimeout(() => setMessage(null), 5000);
  };

  const fetchSettings = useCallback(async () => {
    try {
      const response = await fetch('/api/settings');
      if (response.ok) {
        const data = await response.json();
        setSettings(data.settings);
      }
    } catch (error) {
      console.error('Error fetching settings:', error);
      showMessage('error', 'Gagal memuat pengaturan');
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchNotifications = useCallback(async () => {
    try {
      const response = await fetch('/api/orders?type=notifications');
      if (response.ok) {
        const data = await response.json();
        setNotifications({
          pendingOrders: data.pendingOrders || 0,
          lastChecked: new Date().toISOString()
        });
      }
    } catch (error) {
      console.error('Error fetching notifications:', error);
    }
  }, []);

  useEffect(() => {
    fetchSettings();
    fetchNotifications();
    
    // Set up polling for notifications every 30 seconds
    const interval = setInterval(fetchNotifications, 30000);
    return () => clearInterval(interval);
  }, [fetchSettings, fetchNotifications]);

  const saveSettings = async () => {
    if (!settings) return;
    
    setSaving(true);
    try {
      const response = await fetch('/api/settings', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(settings)
      });
      
      if (response.ok) {
        showMessage('success', 'Pengaturan berhasil disimpan!');
      } else {
        showMessage('error', 'Gagal menyimpan pengaturan');
      }
    } catch (error) {
      console.error('Error saving settings:', error);
      showMessage('error', 'Terjadi kesalahan saat menyimpan');
    } finally {
      setSaving(false);
    }
  };

  const updateSettings = (field: keyof Settings, value: unknown) => {
    if (!settings) return;
    setSettings({ ...settings, [field]: value });
  };

  const updateNestedSettings = (parent: keyof Settings, field: string, value: unknown) => {
    if (!settings) return;
    setSettings({
      ...settings,
      [parent]: {
        ...(settings[parent] as Record<string, unknown>),
        [field]: value
      }
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-900 p-6">
        <div className="max-w-4xl mx-auto">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-800 rounded mb-8 w-1/3" />
            <div className="space-y-4">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="h-20 bg-gray-800 rounded-lg" />
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900">
      {/* Header */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-blue-900/20 via-gray-900 to-purple-900/20">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="max-w-4xl mx-auto"
        >
          {/* Admin Header with Back Button */}
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-4">
              <button
                onClick={() => window.history.back()}
                className="flex items-center gap-2 px-4 py-2 bg-gray-800/50 backdrop-blur-sm border border-gray-700/50 rounded-lg text-gray-300 hover:text-white hover:bg-gray-700/50 transition-all duration-200"
              >
                <ArrowLeftIcon className="h-5 w-5" />
                Kembali
              </button>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                <span className="text-sm text-gray-400 font-medium">Admin Panel</span>
              </div>
            </div>
            
            {/* Notification Badge */}
            {notifications.pendingOrders > 0 && (
              <div className="flex items-center gap-2 px-4 py-2 bg-red-500/20 border border-red-500/30 rounded-lg">
                <BellIcon className="h-5 w-5 text-red-400" />
                <span className="text-red-400 font-medium">
                  {notifications.pendingOrders} pesanan perlu konfirmasi
                </span>
              </div>
            )}
          </div>
          
          {/* Title */}
          <div className="text-center">
            <h1 className="text-4xl md:text-5xl font-bold mb-6">
              <span className="bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">
                Pengaturan
              </span>
            </h1>
            <p className="text-xl text-gray-300 max-w-3xl mx-auto">
              Kelola pengaturan website, profil, dan notifikasi
            </p>
          </div>
        </motion.div>
      </section>

      {/* Message */}
      {message && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          className={`fixed top-4 right-4 z-50 px-6 py-3 rounded-lg shadow-lg ${
            message.type === 'success' 
              ? 'bg-green-600 text-white' 
              : 'bg-red-600 text-white'
          }`}
        >
          <div className="flex items-center gap-2">
            {message.type === 'success' ? (
              <CheckCircleIcon className="h-5 w-5" />
            ) : (
              <XMarkIcon className="h-5 w-5" />
            )}
            {message.text}
          </div>
        </motion.div>
      )}

      {/* Content */}
      <section className="py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          {/* Tabs */}
          <div className="flex space-x-1 bg-gray-800/50 backdrop-blur-sm rounded-lg p-1 mb-8">
            {[
              { id: 'general', label: 'Umum', icon: CogIcon },
              { id: 'notifications', label: 'Notifikasi', icon: BellIcon },
              { id: 'profile', label: 'Profil', icon: UserIcon }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as 'general' | 'notifications' | 'profile')}
                className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-lg font-medium transition-all duration-200 ${
                  activeTab === tab.id
                    ? 'bg-purple-600 text-white shadow-lg'
                    : 'text-gray-400 hover:text-white hover:bg-gray-700/50'
                }`}
              >
                <tab.icon className="h-5 w-5" />
                {tab.label}
              </button>
            ))}
          </div>

          {/* Tab Content */}
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3 }}
            className="bg-gray-800/50 backdrop-blur-sm rounded-lg p-6 border border-gray-700/50"
          >
            {activeTab === 'general' && settings && (
              <div className="space-y-6">
                <h3 className="text-xl font-semibold text-white mb-4">Pengaturan Umum</h3>
                
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Nama Website
                  </label>
                  <input
                    type="text"
                    value={settings.siteName}
                    onChange={(e) => updateSettings('siteName', e.target.value)}
                    className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent text-white"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Deskripsi Website
                  </label>
                  <textarea
                    value={settings.siteDescription}
                    onChange={(e) => updateSettings('siteDescription', e.target.value)}
                    rows={3}
                    className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent text-white"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Kolom Grid Portfolio
                  </label>
                  <select
                    value={settings.portfolioGridColumns}
                    onChange={(e) => updateSettings('portfolioGridColumns', parseInt(e.target.value))}
                    className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent text-white"
                  >
                    <option value={2}>2 Kolom</option>
                    <option value={3}>3 Kolom</option>
                    <option value={4}>4 Kolom</option>
                  </select>
                </div>
              </div>
            )}

            {activeTab === 'notifications' && (
              <div className="space-y-6">
                <h3 className="text-xl font-semibold text-white mb-4">Notifikasi</h3>
                
                {/* Current Notifications */}
                <div className="bg-gray-700/50 rounded-lg p-4 mb-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-lg font-medium text-white">Pesanan Pending</h4>
                      <p className="text-gray-400 text-sm">
                        Terakhir diperbarui: {new Date(notifications.lastChecked).toLocaleString('id-ID')}
                      </p>
                    </div>
                    <div className="text-right">
                      <div className={`text-2xl font-bold ${
                        notifications.pendingOrders > 0 ? 'text-red-400' : 'text-green-400'
                      }`}>
                        {notifications.pendingOrders}
                      </div>
                      <p className="text-gray-400 text-sm">pesanan</p>
                    </div>
                  </div>
                  
                  {notifications.pendingOrders > 0 && (
                    <div className="mt-4 pt-4 border-t border-gray-600">
                      <button
                        onClick={() => window.open('/admin/orders', '_blank')}
                        className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg transition-colors duration-200 flex items-center gap-2"
                      >
                        <BellIcon className="h-4 w-4" />
                        Lihat Pesanan Pending
                      </button>
                    </div>
                  )}
                </div>
                
                {/* Notification Settings */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-white font-medium">Notifikasi Email</h4>
                      <p className="text-gray-400 text-sm">Terima notifikasi melalui email</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        className="sr-only peer"
                        defaultChecked
                      />
                      <div className="w-11 h-6 bg-gray-600 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-purple-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-600"></div>
                    </label>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-white font-medium">Notifikasi Pesanan</h4>
                      <p className="text-gray-400 text-sm">Notifikasi untuk pesanan baru</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        className="sr-only peer"
                        defaultChecked
                      />
                      <div className="w-11 h-6 bg-gray-600 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-purple-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-600"></div>
                    </label>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'profile' && settings && (
              <div className="space-y-6">
                <h3 className="text-xl font-semibold text-white mb-4">Profil</h3>
                
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Email Kontak
                  </label>
                  <input
                    type="email"
                    value={settings.contactInfo?.email || ''}
                    onChange={(e) => updateNestedSettings('contactInfo', 'email', e.target.value)}
                    className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent text-white"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Nomor Telepon
                  </label>
                  <input
                    type="tel"
                    value={settings.contactInfo?.phone || ''}
                    onChange={(e) => updateNestedSettings('contactInfo', 'phone', e.target.value)}
                    className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent text-white"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Lokasi
                  </label>
                  <input
                    type="text"
                    value={settings.contactInfo?.location || ''}
                    onChange={(e) => updateNestedSettings('contactInfo', 'location', e.target.value)}
                    className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent text-white"
                  />
                </div>
                
                {/* Social Links */}
                <div className="space-y-4">
                  <h4 className="text-lg font-medium text-white">Media Sosial</h4>
                  
                  {['instagram', 'behance', 'dribbble', 'artstation'].map((platform) => (
                    <div key={platform}>
                      <label className="block text-sm font-medium text-gray-300 mb-2 capitalize">
                        {platform}
                      </label>
                      <input
                        type="url"
                        value={settings.socialLinks?.[platform as keyof typeof settings.socialLinks] || ''}
                        onChange={(e) => updateNestedSettings('socialLinks', platform, e.target.value)}
                        className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent text-white"
                        placeholder={`https://${platform}.com/username`}
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}
            
            {/* Save Button */}
            <div className="flex justify-end pt-6 border-t border-gray-700">
              <button
                onClick={saveSettings}
                disabled={saving}
                className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 disabled:from-gray-600 disabled:to-gray-600 text-white font-semibold py-3 px-6 rounded-lg transition-all duration-300 transform hover:scale-105 disabled:scale-100 disabled:cursor-not-allowed"
              >
                {saving ? 'Menyimpan...' : 'Simpan Pengaturan'}
              </button>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}