import React, { useState, useEffect, useRef } from 'react';
import { fetchSettings, saveSettings, uploadFile } from '../../lib/api';
import { Settings as SettingsType } from '../../types';
import { Upload, Image as ImageIcon, Loader2 } from 'lucide-react';

export default function Settings() {
  const [settings, setSettings] = useState<SettingsType>({
    siteTitle: 'Assam-Guwahati Teer Result',
    themeColor: '#b91c1c',
    logoUrl: '',
    bannerUrl: '',
    footerText: '© 2024 Assam-Guwahati Teer Result. All rights reserved.',
    frTime: '03:45 PM',
    srTime: '04:45 PM'
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState<{ [key: string]: boolean }>({});
  const [message, setMessage] = useState('');
  
  const logoInputRef = useRef<HTMLInputElement>(null);
  const bannerInputRef = useRef<HTMLInputElement>(null);

  // Credentials state
  const [credSaving, setCredSaving] = useState(false);
  const [credMessage, setCredMessage] = useState('');
  const [credentials, setCredentials] = useState({
    currentPassword: '',
    newUsername: '',
    newPassword: '',
    confirmPassword: ''
  });

  useEffect(() => {
    fetchSettings().then(data => {
      if (Object.keys(data).length > 0) {
        setSettings(prev => ({ ...prev, ...data }));
      }
      setLoading(false);
    }).catch(console.error);
  }, []);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, field: 'logoUrl' | 'bannerUrl') => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(prev => ({ ...prev, [field]: true }));
    try {
      const { url } = await uploadFile(file);
      setSettings(prev => ({ ...prev, [field]: url }));
    } catch (error: any) {
      alert(error.message);
    } finally {
      setUploading(prev => ({ ...prev, [field]: false }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage('');
    try {
      await saveSettings(settings);
      setMessage('Settings saved successfully!');
      setTimeout(() => setMessage(''), 3000);
    } catch (error) {
      setMessage('Failed to save settings.');
    } finally {
      setSaving(false);
    }
  };

  const handleCredSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (credentials.newPassword && credentials.newPassword !== credentials.confirmPassword) {
      setCredMessage('New passwords do not match.');
      return;
    }
    
    setCredSaving(true);
    setCredMessage('');
    
    try {
      const token = localStorage.getItem('adminToken');
      const res = await fetch('/api/auth/credentials', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          currentPassword: credentials.currentPassword,
          newUsername: credentials.newUsername,
          newPassword: credentials.newPassword
        })
      });
      
      const data = await res.json();
      
      if (!res.ok) {
        throw new Error(data.error || 'Failed to update credentials');
      }
      
      setCredMessage('Credentials updated successfully!');
      setCredentials({
        currentPassword: '',
        newUsername: '',
        newPassword: '',
        confirmPassword: ''
      });
      setTimeout(() => setCredMessage(''), 3000);
    } catch (error: any) {
      setCredMessage(error.message);
    } finally {
      setCredSaving(false);
    }
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div className="space-y-6 max-w-2xl">
      <h1 className="text-3xl font-bold text-gray-900">Website Settings</h1>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
        {message && (
          <div className={`mb-6 px-4 py-3 rounded-lg text-sm ${message.includes('success') ? 'bg-green-50 text-green-800 border border-green-200' : 'bg-red-50 text-red-800 border border-red-200'}`}>
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Site Title</label>
            <input
              type="text"
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500"
              value={settings.siteTitle}
              onChange={(e) => setSettings({ ...settings, siteTitle: e.target.value })}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Theme Color (Hex)</label>
            <div className="flex space-x-3">
              <input
                type="color"
                className="h-10 w-10 border border-gray-300 rounded-lg cursor-pointer"
                value={settings.themeColor}
                onChange={(e) => setSettings({ ...settings, themeColor: e.target.value })}
              />
              <input
                type="text"
                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 font-mono"
                value={settings.themeColor}
                onChange={(e) => setSettings({ ...settings, themeColor: e.target.value })}
              />
            </div>
          </div>

          {/* Logo is permanent and cannot be changed */}
          <div className="p-4 bg-gray-50 rounded-lg border border-gray-100 flex items-center">
            <ImageIcon className="w-5 h-5 mr-3 text-gray-400" />
            <div>
              <p className="text-sm font-medium text-gray-700">Site Logo</p>
              <p className="text-xs text-gray-500">The site logo is fixed and cannot be changed.</p>
            </div>
          </div>

          {/* Banner is permanent and cannot be changed */}
          <div className="p-4 bg-gray-50 rounded-lg border border-gray-100 flex items-center">
            <ImageIcon className="w-5 h-5 mr-3 text-gray-400" />
            <div>
              <p className="text-sm font-medium text-gray-700">Banner Image</p>
              <p className="text-xs text-gray-500">The banner image is fixed and cannot be changed.</p>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Footer Text</label>
            <input
              type="text"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500"
              value={settings.footerText}
              onChange={(e) => setSettings({ ...settings, footerText: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">FR Result Time</label>
              <input
                type="text"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500"
                value={settings.frTime}
                onChange={(e) => setSettings({ ...settings, frTime: e.target.value })}
                placeholder="e.g. 03:45 PM"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">SR Result Time</label>
              <input
                type="text"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500"
                value={settings.srTime}
                onChange={(e) => setSettings({ ...settings, srTime: e.target.value })}
                placeholder="e.g. 04:45 PM"
              />
            </div>
          </div>

          <div className="pt-4 border-t border-gray-100">
            <button
              type="submit"
              disabled={saving}
              className="w-full sm:w-auto px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 font-medium"
            >
              {saving ? 'Saving...' : 'Save Settings'}
            </button>
          </div>
        </form>
      </div>

      <h2 className="text-2xl font-bold text-gray-900 mt-12 mb-6">Admin Credentials</h2>
      
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
        {credMessage && (
          <div className={`mb-6 px-4 py-3 rounded-lg text-sm ${credMessage.includes('success') ? 'bg-green-50 text-green-800 border border-green-200' : 'bg-red-50 text-red-800 border border-red-200'}`}>
            {credMessage}
          </div>
        )}

        <form onSubmit={handleCredSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Current Password (Required)</label>
            <input
              type="password"
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-red-500 focus:border-red-500"
              value={credentials.currentPassword}
              onChange={(e) => setCredentials({ ...credentials, currentPassword: e.target.value })}
            />
          </div>

          <div className="pt-4 border-t border-gray-100">
            <label className="block text-sm font-medium text-gray-700 mb-1">New Username (Optional)</label>
            <input
              type="text"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-red-500 focus:border-red-500"
              value={credentials.newUsername}
              onChange={(e) => setCredentials({ ...credentials, newUsername: e.target.value })}
              placeholder="Leave blank to keep current username"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">New Password (Optional)</label>
            <input
              type="password"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-red-500 focus:border-red-500"
              value={credentials.newPassword}
              onChange={(e) => setCredentials({ ...credentials, newPassword: e.target.value })}
              placeholder="Leave blank to keep current password"
            />
          </div>

          {credentials.newPassword && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Confirm New Password</label>
              <input
                type="password"
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-red-500 focus:border-red-500"
                value={credentials.confirmPassword}
                onChange={(e) => setCredentials({ ...credentials, confirmPassword: e.target.value })}
              />
            </div>
          )}

          <div className="pt-4 border-t border-gray-100">
            <button
              type="submit"
              disabled={credSaving || !credentials.currentPassword}
              className="w-full sm:w-auto px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50 font-medium"
            >
              {credSaving ? 'Updating...' : 'Update Credentials'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
