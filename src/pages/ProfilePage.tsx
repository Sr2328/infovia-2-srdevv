import React, { useState, useEffect } from 'react';
import { Navigate, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { usePurchases, useContentAccess, useUserProfile } from '../hooks/useSupabaseData';
import { ShoppingBag, Settings, CreditCard, BookOpen, Award, Calendar, Edit2, Camera } from 'lucide-react';
import { supabase } from '../lib/supabase';

const ProfilePage: React.FC = () => {
  const { user } = useAuth();
  const { purchases } = usePurchases(user?.id);
  const { contentAccess } = useContentAccess(user?.id);
  const { profile, updateProfile } = useUserProfile(user?.id);
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({
    full_name: '',
    bio: '',
    avatar_url: '',
  });

  useEffect(() => {
    if (user && profile) {
      setEditForm({
        full_name: user.user_metadata?.full_name || '',
        bio: profile.bio || '',
        avatar_url: profile.avatar_url || '',
      });
    }
  }, [user, profile]);

  const handleSaveProfile = async () => {
    if (!user) return;

    try {
      // Update auth metadata
      const { error: authError } = await supabase.auth.updateUser({
        data: { full_name: editForm.full_name }
      });

      if (authError) throw authError;

      // Update user settings
      const { error: profileError } = await updateProfile({
        bio: editForm.bio,
        avatar_url: editForm.avatar_url,
      });

      if (profileError) throw profileError;

      setIsEditing(false);
      alert('Profile updated successfully!');
    } catch (err) {
      console.error('Error updating profile:', err);
      alert('Failed to update profile');
    }
  };

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const completedPurchases = purchases.filter(p => p.status === 'completed');
  const totalSpent = completedPurchases.reduce((sum, p) => sum + p.amount, 0);
  const unlockedContent = contentAccess.length;

  return (
    <div className="max-w-6xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800 dark:text-gray-100 mb-2">
          My Dashboard
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Manage your profile, content, and purchases.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Profile Card */}
        <div className="lg:col-span-1">
          <div className="card p-6">
            <div className="flex flex-col items-center">
              <div className="relative mb-4">
                <div className="w-32 h-32 rounded-full bg-gradient-to-br from-primary-500 to-secondary-600 flex items-center justify-center overflow-hidden">
                  {editForm.avatar_url ? (
                    <img 
                      src={editForm.avatar_url} 
                      alt="Profile" 
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="text-4xl text-white">
                      {editForm.full_name?.charAt(0) || user.email?.charAt(0) || 'U'}
                    </span>
                  )}
                </div>
                {isEditing && (
                  <button className="absolute bottom-0 right-0 w-8 h-8 bg-primary-600 text-white rounded-full flex items-center justify-center hover:bg-primary-700">
                    <Camera size={16} />
                  </button>
                )}
              </div>
              
              {isEditing ? (
                <div className="w-full space-y-4">
                  <input
                    type="text"
                    placeholder="Full Name"
                    className="input text-center"
                    value={editForm.full_name}
                    onChange={(e) => setEditForm({...editForm, full_name: e.target.value})}
                  />
                  <textarea
                    placeholder="Bio"
                    className="input text-center"
                    rows={3}
                    value={editForm.bio}
                    onChange={(e) => setEditForm({...editForm, bio: e.target.value})}
                  />
                  <input
                    type="url"
                    placeholder="Avatar URL"
                    className="input text-center"
                    value={editForm.avatar_url}
                    onChange={(e) => setEditForm({...editForm, avatar_url: e.target.value})}
                  />
                  <div className="flex gap-2">
                    <button onClick={handleSaveProfile} className="btn btn-primary flex-1">
                      Save
                    </button>
                    <button onClick={() => setIsEditing(false)} className="btn bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 flex-1">
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <h2 className="text-xl font-bold text-gray-800 dark:text-gray-200 mb-1 text-center">
                    {editForm.full_name || 'User'}
                  </h2>
                  <p className="text-gray-600 dark:text-gray-400 text-sm mb-2 text-center">
                    {user.email}
                  </p>
                  {editForm.bio && (
                    <p className="text-gray-600 dark:text-gray-400 text-sm mb-4 text-center">
                      {editForm.bio}
                    </p>
                  )}
                  <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-500 mb-4">
                    <Calendar size={14} />
                    <span>Joined {new Date(user.created_at).toLocaleDateString()}</span>
                  </div>
                  <button 
                    onClick={() => setIsEditing(true)}
                    className="btn bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600 flex items-center gap-2"
                  >
                    <Edit2 size={16} />
                    Edit Profile
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-2 gap-4 mt-6">
            <div className="card p-4 text-center">
              <div className="text-2xl font-bold text-primary-600 dark:text-primary-400 mb-1">
                {completedPurchases.length}
              </div>
              <div className="text-xs text-gray-600 dark:text-gray-400">
                Purchases
              </div>
            </div>
            <div className="card p-4 text-center">
              <div className="text-2xl font-bold text-secondary-600 dark:text-secondary-400 mb-1">
                {unlockedContent}
              </div>
              <div className="text-xs text-gray-600 dark:text-gray-400">
                Unlocked
              </div>
            </div>
            <div className="card p-4 text-center">
              <div className="text-2xl font-bold text-accent-600 dark:text-accent-400 mb-1">
                ${totalSpent.toFixed(2)}
              </div>
              <div className="text-xs text-gray-600 dark:text-gray-400">
                Total Spent
              </div>
            </div>
            <div className="card p-4 text-center">
              <div className="text-2xl font-bold text-green-600 dark:text-green-400 mb-1">
                {profile?.role === 'admin' ? 'Admin' : 'Member'}
              </div>
              <div className="text-xs text-gray-600 dark:text-gray-400">
                Role
              </div>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Quick Actions */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Link to="/content-hub" className="card p-4 hover:shadow-lg transition-shadow group">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-gradient-to-br from-primary-500 to-primary-600 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">
                  <BookOpen className="text-white" size={20} />
                </div>
                <div>
                  <h3 className="font-medium text-gray-800 dark:text-gray-200">Content Hub</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Browse all content</p>
                </div>
              </div>
            </Link>
            
            <Link to="/bookmarks" className="card p-4 hover:shadow-lg transition-shadow group">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-gradient-to-br from-secondary-500 to-secondary-600 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">
                  <span className="text-white text-lg">🔖</span>
                </div>
                <div>
                  <h3 className="font-medium text-gray-800 dark:text-gray-200">My Bookmarks</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Saved items</p>
                </div>
              </div>
            </Link>
            
            <Link to="/settings" className="card p-4 hover:shadow-lg transition-shadow group">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-gradient-to-br from-accent-500 to-accent-600 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">
                  <Settings className="text-white" size={20} />
                </div>
                <div>
                  <h3 className="font-medium text-gray-800 dark:text-gray-200">Settings</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Preferences</p>
                </div>
              </div>
            </Link>
          </div>

          {/* My Content */}
          <div className="card p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-gray-800 dark:text-gray-200 flex items-center gap-2">
                <Award className="text-primary-600 dark:text-primary-400" size={24} />
                My Unlocked Content
              </h3>
              <Link to="/content-hub" className="text-primary-600 dark:text-primary-400 hover:underline text-sm">
                View All →
              </Link>
            </div>
            
            {unlockedContent === 0 ? (
              <div className="text-center py-8">
                <div className="text-4xl mb-4">🔓</div>
                <p className="text-gray-600 dark:text-gray-400 mb-4">
                  No unlocked content yet. Start exploring our premium offerings!
                </p>
                <Link to="/products" className="btn btn-primary">
                  Browse Products
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {contentAccess.slice(0, 4).map((access) => (
                  <div key={access.id} className="p-4 bg-gradient-to-r from-green-50 to-green-100 dark:from-green-900/20 dark:to-green-800/20 rounded-lg border border-green-200 dark:border-green-800">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-green-500 rounded-lg flex items-center justify-center">
                        <span className="text-white text-sm">✓</span>
                      </div>
                      <div>
                        <h4 className="font-medium text-gray-800 dark:text-gray-200">
                          {access.content_type.charAt(0).toUpperCase() + access.content_type.slice(1)} Access
                        </h4>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          Unlocked {new Date(access.access_granted_at).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Recent Purchases */}
          <div className="card p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-gray-800 dark:text-gray-200 flex items-center gap-2">
                <CreditCard className="text-secondary-600 dark:text-secondary-400" size={24} />
                Recent Purchases
              </h3>
              <Link to="/settings" className="text-primary-600 dark:text-primary-400 hover:underline text-sm">
                View All →
              </Link>
            </div>
            
            {completedPurchases.length === 0 ? (
              <div className="text-center py-8">
                <div className="text-4xl mb-4">🛍️</div>
                <p className="text-gray-600 dark:text-gray-400 mb-4">
                  No purchases yet. Start exploring our products and courses!
                </p>
                <Link to="/products" className="btn btn-primary">
                  Browse Products
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {completedPurchases.slice(0, 3).map((purchase) => (
                  <div key={purchase.id} className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-primary-100 dark:bg-primary-900 rounded-lg flex items-center justify-center">
                        <ShoppingBag className="text-primary-600 dark:text-primary-400" size={20} />
                      </div>
                      <div>
                        <h4 className="font-medium text-gray-800 dark:text-gray-200">
                          {purchase.product?.name}
                        </h4>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          {new Date(purchase.created_at).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-gray-800 dark:text-gray-200">
                        ${purchase.amount}
                      </p>
                      <span className="text-xs px-2 py-1 bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200 rounded-full">
                        {purchase.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Activity Overview */}
          <div className="card p-6">
            <h3 className="text-xl font-bold text-gray-800 dark:text-gray-200 mb-6 flex items-center gap-2">
              <Award className="text-accent-600 dark:text-accent-400" size={24} />
              Activity Overview
            </h3>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="p-6 bg-gradient-to-br from-primary-50 to-primary-100 dark:from-primary-900/20 dark:to-primary-800/20 rounded-xl border border-primary-200 dark:border-primary-800">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-primary-700 dark:text-primary-300">Total Purchases</span>
                  <ShoppingBag className="text-primary-600 dark:text-primary-400" size={20} />
                </div>
                <div className="text-3xl font-bold text-primary-600 dark:text-primary-400">
                  {completedPurchases.length}
                </div>
                <div className="text-xs text-primary-600/70 dark:text-primary-400/70 mt-1">
                  Lifetime purchases
                </div>
              </div>
              
              <div className="p-6 bg-gradient-to-br from-secondary-50 to-secondary-100 dark:from-secondary-900/20 dark:to-secondary-800/20 rounded-xl border border-secondary-200 dark:border-secondary-800">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-secondary-700 dark:text-secondary-300">Total Spent</span>
                  <CreditCard className="text-secondary-600 dark:text-secondary-400" size={20} />
                </div>
                <div className="text-3xl font-bold text-secondary-600 dark:text-secondary-400">
                  ${totalSpent.toFixed(2)}
                </div>
                <div className="text-xs text-secondary-600/70 dark:text-secondary-400/70 mt-1">
                  All time spending
                </div>
              </div>
              
              <div className="p-6 bg-gradient-to-br from-accent-50 to-accent-100 dark:from-accent-900/20 dark:to-accent-800/20 rounded-xl border border-accent-200 dark:border-accent-800">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-accent-700 dark:text-accent-300">Unlocked Content</span>
                  <Award className="text-accent-600 dark:text-accent-400" size={20} />
                </div>
                <div className="text-3xl font-bold text-accent-600 dark:text-accent-400">
                  {unlockedContent}
                </div>
                <div className="text-xs text-accent-600/70 dark:text-accent-400/70 mt-1">
                  Premium access
                </div>
              </div>
              
              <div className="p-6 bg-gradient-to-br from-green-50 to-green-100 dark:from-green-900/20 dark:to-green-800/20 rounded-xl border border-green-200 dark:border-green-800">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-green-700 dark:text-green-300">Member Status</span>
                  <span className="text-green-600 dark:text-green-400 text-lg">👑</span>
                </div>
                <div className="text-lg font-bold text-green-600 dark:text-green-400">
                  {profile?.role === 'admin' ? 'Admin' : 'Premium'}
                </div>
                <div className="text-xs text-green-600/70 dark:text-green-400/70 mt-1">
                  Account level
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;