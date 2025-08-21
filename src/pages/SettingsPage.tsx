import React, { useState, useEffect } from 'react';
import { Save, User, Bell, Shield, CreditCard, Check, AlertCircle, Upload, Camera } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { usePurchases, useUserProfile } from '../hooks/useSupabaseData';
import { supabase } from '../lib/supabase';

const SettingsPage: React.FC = () => {
  const { user, signOut } = useAuth();
  const { purchases } = usePurchases(user?.id);
  const { profile, updateProfile } = useUserProfile(user?.id);
  const [activeTab, setActiveTab] = useState('profile');
  const [loading, setLoading] = useState(false);
  const [notification, setNotification] = useState<{type: 'success' | 'error', message: string} | null>(null);
  const [uploading, setUploading] = useState(false);
  
  const [settings, setSettings] = useState({
    theme: 'system',
    email_notifications: true,
    marketing_emails: false,
    bio: '',
    avatar_url: '',
  });

  const [profileData, setProfileData] = useState({
    full_name: '',
    email: '',
  });

  useEffect(() => {
    if (user) {
      setProfileData({
        full_name: user.user_metadata?.full_name || '',
        email: user.email || '',
      });
    }
    
    if (profile) {
      setSettings({
        theme: profile.theme || 'system',
        email_notifications: profile.email_notifications ?? true,
        marketing_emails: profile.marketing_emails ?? false,
        bio: profile.bio || '',
        avatar_url: profile.avatar_url || '',
      });
    }
  }, [user, profile]);

  const showNotification = (type: 'success' | 'error', message: string) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 3000);
  };

  const handleAvatarUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || !user) return;

    setUploading(true);
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${user.id}-${Math.random()}.${fileExt}`;
      const filePath = `avatars/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      const { data } = supabase.storage
        .from('avatars')
        .getPublicUrl(filePath);

      const avatarUrl = data.publicUrl;
      
      // Update settings state
      setSettings(prev => ({ ...prev, avatar_url: avatarUrl }));
      
      // Save to database
      const { error: updateError } = await updateProfile({
        avatar_url: avatarUrl,
      });

      if (updateError) throw updateError;

      // Update auth metadata
      await supabase.auth.updateUser({
        data: { avatar_url: avatarUrl }
      });

      showNotification('success', 'Profile picture updated successfully!');
    } catch (err) {
      console.error('Error uploading avatar:', err);
      showNotification('error', 'Failed to upload profile picture');
    } finally {
      setUploading(false);
    }
  };

  const saveSettings = async () => {
    if (!user) return;

    setLoading(true);
    try {
      // Update auth metadata
      const { error: authError } = await supabase.auth.updateUser({
        data: { 
          full_name: profileData.full_name,
          avatar_url: settings.avatar_url
        }
      });

      if (authError) throw authError;

      // Update user settings
      const { error: settingsError } = await updateProfile({
        theme: settings.theme,
        email_notifications: settings.email_notifications,
        marketing_emails: settings.marketing_emails,
        bio: settings.bio,
        avatar_url: settings.avatar_url,
      });

      if (settingsError) throw settingsError;

      showNotification('success', 'Settings saved successfully!');
    } catch (err) {
      console.error('Error saving settings:', err);
      showNotification('error', 'Failed to save settings. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return (
      <div className="text-center py-12">
        <div className="text-6xl mb-4">🔒</div>
        <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-200 mb-4">
          Please Sign In
        </h2>
        <p className="text-gray-600 dark:text-gray-400 mb-6">
          You need to be signed in to access settings.
        </p>
        <a href="/login" className="btn btn-primary">
          Sign In
        </a>
      </div>
    );
  }

  const tabs = [
    { id: 'profile', name: 'Profile', icon: <User size={20} /> },
    { id: 'notifications', name: 'Notifications', icon: <Bell size={20} /> },
    { id: 'purchases', name: 'Purchase History', icon: <CreditCard size={20} /> },
    { id: 'security', name: 'Security', icon: <Shield size={20} /> },
  ];

  return (
    <div className="max-w-4xl mx-auto">
      {/* Notification */}
      {notification && (
        <div className={`fixed top-4 right-4 z-50 p-4 rounded-lg shadow-lg flex items-center gap-3 ${
          notification.type === 'success' 
            ? 'bg-green-100 border border-green-200 text-green-800 dark:bg-green-900 dark:border-green-800 dark:text-green-200'
            : 'bg-red-100 border border-red-200 text-red-800 dark:bg-red-900 dark:border-red-800 dark:text-red-200'
        }`}>
          {notification.type === 'success' ? <Check size={20} /> : <AlertCircle size={20} />}
          <span>{notification.message}</span>
        </div>
      )}

      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800 dark:text-gray-100 mb-2">
          Settings
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Manage your account settings and preferences.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
        {/* Sidebar */}
        <div className="md:col-span-1">
          <nav className="space-y-2">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-left transition-all duration-200 ${
                  activeTab === tab.id
                    ? 'bg-gradient-to-r from-primary-500 to-primary-600 text-white shadow-lg'
                    : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                }`}
              >
                {tab.icon}
                <span className="font-medium">{tab.name}</span>
              </button>
            ))}
          </nav>
        </div>

        {/* Content */}
        <div className="md:col-span-3">
          <div className="card p-8">
            {activeTab === 'profile' && (
              <div className="space-y-8">
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-16 h-16 bg-gradient-to-br from-primary-500 to-secondary-600 rounded-full flex items-center justify-center overflow-hidden">
                    {settings.avatar_url ? (
                      <img 
                        src={settings.avatar_url} 
                        alt="Avatar" 
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          e.currentTarget.style.display = 'none';
                        }}
                      />
                    ) : (
                      <span className="text-2xl text-white">
                        {profileData.full_name?.charAt(0) || user.email?.charAt(0) || 'U'}
                      </span>
                    )}
                  </div>
                  <div className="flex flex-col gap-2">
                    <label className="btn bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600 cursor-pointer flex items-center gap-2">
                      <Camera size={16} />
                      {uploading ? 'Uploading...' : 'Upload Photo'}
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleAvatarUpload}
                        className="hidden"
                        disabled={uploading}
                      />
                    </label>
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-200">
                      Profile Settings
                    </h2>
                    <p className="text-gray-600 dark:text-gray-400">
                      Update your personal information and preferences
                    </p>
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Full Name
                    </label>
                    <input
                      type="text"
                      className="input"
                      value={profileData.full_name}
                      onChange={(e) => setProfileData({...profileData, full_name: e.target.value})}
                      placeholder="Enter your full name"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Email
                    </label>
                    <input
                      type="email"
                      className="input"
                      value={profileData.email}
                      disabled
                      placeholder="Email cannot be changed"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Bio
                  </label>
                  <textarea
                    className="input"
                    rows={4}
                    value={settings.bio}
                    onChange={(e) => setSettings({...settings, bio: e.target.value})}
                    placeholder="Tell us about yourself..."
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Avatar URL (Optional)
                  </label>
                  <input
                    type="url"
                    className="input"
                    value={settings.avatar_url}
                    onChange={(e) => setSettings({...settings, avatar_url: e.target.value})}
                    placeholder="Or paste image URL here"
                  />
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                    You can upload a photo above or paste an image URL here
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Theme Preference
                  </label>
                  <select
                    className="input"
                    value={settings.theme}
                    onChange={(e) => setSettings({ ...settings, theme: e.target.value as any })}
                  >
                    <option value="system">System</option>
                    <option value="light">Light</option>
                    <option value="dark">Dark</option>
                  </select>
                </div>

                <button 
                  onClick={saveSettings} 
                  disabled={loading} 
                  className="btn btn-primary flex items-center gap-2"
                >
                  <Save size={18} />
                  {loading ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            )}

            {activeTab === 'notifications' && (
              <div className="space-y-8">
                <div>
                  <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-200 mb-2">
                    Notification Preferences
                  </h2>
                  <p className="text-gray-600 dark:text-gray-400 mb-6">
                    Choose how you want to be notified about updates and activities
                  </p>
                </div>
                
                <div className="space-y-6">
                  <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700 rounded-xl">
                    <div>
                      <h3 className="font-medium text-gray-800 dark:text-gray-200">Email Notifications</h3>
                      <p className="text-sm text-gray-600 dark:text-gray-400">Get notified about purchases and important updates</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={settings.email_notifications}
                        onChange={(e) => setSettings({ ...settings, email_notifications: e.target.checked })}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary-300 dark:peer-focus:ring-primary-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-primary-600"></div>
                    </label>
                  </div>
                  
                  <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700 rounded-xl">
                    <div>
                      <h3 className="font-medium text-gray-800 dark:text-gray-200">Marketing Emails</h3>
                      <p className="text-sm text-gray-600 dark:text-gray-400">Receive promotional offers and product updates</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={settings.marketing_emails}
                        onChange={(e) => setSettings({ ...settings, marketing_emails: e.target.checked })}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary-300 dark:peer-focus:ring-primary-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-primary-600"></div>
                    </label>
                  </div>
                </div>

                <button 
                  onClick={saveSettings} 
                  disabled={loading} 
                  className="btn btn-primary flex items-center gap-2"
                >
                  <Save size={18} />
                  {loading ? 'Saving...' : 'Save Preferences'}
                </button>
              </div>
            )}

            {activeTab === 'purchases' && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-200 mb-2">
                    Purchase History
                  </h2>
                  <p className="text-gray-600 dark:text-gray-400 mb-6">
                    View all your purchases and transaction details
                  </p>
                </div>
                
                {purchases.length === 0 ? (
                  <div className="text-center py-12">
                    <div className="text-4xl mb-4">🛍️</div>
                    <h3 className="text-lg font-medium text-gray-800 dark:text-gray-200 mb-2">
                      No purchases yet
                    </h3>
                    <p className="text-gray-600 dark:text-gray-400 mb-6">
                      Browse our products and courses to get started!
                    </p>
                    <a href="/products" className="btn btn-primary">
                      Browse Products
                    </a>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {purchases.map((purchase) => (
                      <div key={purchase.id} className="border border-gray-200 dark:border-gray-700 rounded-xl p-6 hover:shadow-md transition-shadow">
                        <div className="flex items-start justify-between">
                          <div className="flex items-center gap-4">
                            <div className="w-16 h-16 bg-gray-100 dark:bg-gray-700 rounded-lg overflow-hidden">
                              {purchase.product?.image_url ? (
                                <img 
                                  src={purchase.product.image_url} 
                                  alt={purchase.product.name}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center text-2xl">
                                  📦
                                </div>
                              )}
                            </div>
                            <div>
                              <h3 className="font-medium text-gray-800 dark:text-gray-200 mb-1">
                                {purchase.product?.name}
                              </h3>
                              <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">
                                Transaction ID: {purchase.transaction_id}
                              </p>
                              <p className="text-sm text-gray-600 dark:text-gray-400">
                                {new Date(purchase.created_at).toLocaleDateString('en-US', {
                                  year: 'numeric',
                                  month: 'long',
                                  day: 'numeric',
                                  hour: '2-digit',
                                  minute: '2-digit'
                                })}
                              </p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="text-xl font-bold text-gray-800 dark:text-gray-200 mb-2">
                              ${purchase.amount}
                            </p>
                            <span className={`text-xs px-3 py-1 rounded-full font-medium ${
                              purchase.status === 'completed' 
                                ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                                : purchase.status === 'pending'
                                ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
                                : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                            }`}>
                              {purchase.status.charAt(0).toUpperCase() + purchase.status.slice(1)}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'security' && (
              <div className="space-y-8">
                <div>
                  <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-200 mb-2">
                    Security Settings
                  </h2>
                  <p className="text-gray-600 dark:text-gray-400 mb-6">
                    Manage your account security and access
                  </p>
                </div>
                
                <div className="space-y-6">
                  <div className="p-6 bg-gray-50 dark:bg-gray-700 rounded-xl">
                    <h3 className="font-medium text-gray-800 dark:text-gray-200 mb-4">
                      Account Information
                    </h3>
                    <div className="space-y-3 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-600 dark:text-gray-400">Account Created:</span>
                        <span className="text-gray-800 dark:text-gray-200">
                          {new Date(user.created_at).toLocaleDateString()}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600 dark:text-gray-400">Last Sign In:</span>
                        <span className="text-gray-800 dark:text-gray-200">
                          {user.last_sign_in_at ? new Date(user.last_sign_in_at).toLocaleDateString() : 'Never'}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600 dark:text-gray-400">Email Verified:</span>
                        <span className={user.email_confirmed_at ? 'text-green-600' : 'text-red-600'}>
                          {user.email_confirmed_at ? 'Yes' : 'No'}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <h3 className="font-medium text-gray-800 dark:text-gray-200">
                      Account Actions
                    </h3>
                    <div className="space-y-3">
                      <button className="btn bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600 w-full">
                        Change Password
                      </button>
                      <button className="btn bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600 w-full">
                        Download My Data
                      </button>
                      <button 
                        onClick={signOut}
                        className="btn bg-red-100 dark:bg-red-900 text-red-700 dark:text-red-300 hover:bg-red-200 dark:hover:bg-red-800 w-full"
                      >
                        Sign Out
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SettingsPage;