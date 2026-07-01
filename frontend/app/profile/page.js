'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { useAuthStore } from '../../lib/store';
import { userAPI } from '../../lib/api';
import toast from 'react-hot-toast';
import Link from 'next/link';

const TABS = ['profile', 'addresses', 'orders', 'settings'];
const TAB_ICONS = { profile: '👤', addresses: '📍', orders: '📦', settings: '⚙️' };

export default function ProfilePage() {
  const { user, updateUser, logout } = useAuthStore();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState('profile');
  const [profileForm, setProfileForm] = useState({ name: '', mobile: '' });
  const [addresses, setAddresses] = useState([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!user) { router.push('/auth/login'); return; }
    setProfileForm({ name: user.name || '', mobile: user.mobile || '' });
    userAPI.getAddresses().then(r => setAddresses(r.data.addresses)).catch(console.error);
  }, [user]);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await userAPI.updateProfile(profileForm);
      updateUser(data.user);
      toast.success('Profile updated!');
    } catch {
      toast.error('Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteAddress = async (id) => {
    try {
      const { data } = await userAPI.deleteAddress(id);
      setAddresses(data.addresses);
      toast.success('Address removed');
    } catch {
      toast.error('Failed to remove address');
    }
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-ivory py-8 px-4">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="bg-gradient-luxury text-white rounded-2xl p-6 mb-8 flex items-center gap-5">
          <div className="w-16 h-16 rounded-full bg-white/20 flex items-center justify-center text-2xl font-serif font-bold overflow-hidden flex-shrink-0">
            {user.avatar ? (
              <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
            ) : (
              user.name?.charAt(0).toUpperCase()
            )}
          </div>
          <div>
            <h1 className="text-2xl font-serif font-bold">{user.name}</h1>
            <p className="text-maroon-200 text-sm">{user.email}</p>
            {user.mobile && <p className="text-maroon-200 text-sm">{user.mobile}</p>}
          </div>
          <div className="ml-auto flex flex-col items-end gap-1">
            <span className={`text-xs px-3 py-1 rounded-full font-medium ${user.isVerified ? 'bg-green-500/20 text-green-200' : 'bg-yellow-500/20 text-yellow-200'}`}>
              {user.isVerified ? '✓ Verified' : '⚠ Unverified'}
            </span>
            <span className="text-xs text-maroon-200 capitalize">{user.role}</span>
          </div>
        </div>

        <div className="flex gap-6">
          {/* Sidebar */}
          <aside className="w-48 flex-shrink-0">
            <nav className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
              {TABS.map(tab => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`w-full flex items-center gap-3 px-4 py-3.5 text-sm font-medium transition-all border-b border-gray-50 last:border-0 capitalize ${
                    activeTab === tab
                      ? 'bg-maroon-800 text-white'
                      : 'text-gray-600 hover:bg-gray-50 hover:text-maroon-800'
                  }`}
                >
                  <span>{TAB_ICONS[tab]}</span>
                  {tab}
                </button>
              ))}
              <button
                onClick={() => { logout(); router.push('/'); }}
                className="w-full flex items-center gap-3 px-4 py-3.5 text-sm font-medium text-red-600 hover:bg-red-50 border-t border-gray-100 transition-colors"
              >
                <span>🚪</span> Logout
              </button>
            </nav>
          </aside>

          {/* Content */}
          <div className="flex-1">
            <motion.div key={activeTab} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>

              {activeTab === 'profile' && (
                <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                  <h2 className="font-serif font-bold text-maroon-800 text-xl mb-6">Edit Profile</h2>
                  <form onSubmit={handleSaveProfile} className="space-y-4 max-w-md">
                    <div>
                      <label className="text-sm font-medium text-gray-700 block mb-1">Full Name</label>
                      <input value={profileForm.name} onChange={e => setProfileForm(f => ({ ...f, name: e.target.value }))}
                        className="input-field" required />
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-700 block mb-1">Email Address</label>
                      <input value={user.email} disabled className="input-field bg-gray-50 text-gray-500 cursor-not-allowed" />
                      <p className="text-xs text-gray-400 mt-1">Email cannot be changed</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-700 block mb-1">Mobile Number</label>
                      <input value={profileForm.mobile} onChange={e => setProfileForm(f => ({ ...f, mobile: e.target.value }))}
                        placeholder="+91 XXXXX XXXXX" className="input-field" />
                    </div>
                    <button type="submit" disabled={saving} className="btn-primary disabled:opacity-60">
                      {saving ? 'Saving...' : 'Save Changes'}
                    </button>
                  </form>
                </div>
              )}

              {activeTab === 'addresses' && (
                <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="font-serif font-bold text-maroon-800 text-xl">Saved Addresses</h2>
                    <Link href="/checkout" className="text-sm text-maroon-800 border border-maroon-800 px-3 py-1.5 rounded-lg hover:bg-maroon-50 transition-colors">
                      + Add Address
                    </Link>
                  </div>
                  {addresses.length === 0 ? (
                    <div className="text-center py-10 text-gray-400">
                      <div className="text-5xl mb-3">📍</div>
                      <p>No addresses saved yet</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {addresses.map(addr => (
                        <div key={addr._id} className="border border-gray-200 rounded-xl p-4 hover:border-maroon-200 transition-colors">
                          <div className="flex items-start justify-between">
                            <div>
                              <div className="flex items-center gap-2 mb-1">
                                <span className="font-semibold text-gray-800">{addr.name}</span>
                                <span className="text-xs bg-gray-100 px-2 py-0.5 rounded-full text-gray-500">{addr.type}</span>
                                {addr.isDefault && <span className="text-xs bg-maroon-100 px-2 py-0.5 rounded-full text-maroon-700">Default</span>}
                              </div>
                              <p className="text-sm text-gray-600">{addr.addressLine1}{addr.addressLine2 ? `, ${addr.addressLine2}` : ''}</p>
                              <p className="text-sm text-gray-600">{addr.city}, {addr.state} - {addr.pincode}</p>
                              <p className="text-sm text-gray-500 mt-1">📞 {addr.mobile}</p>
                            </div>
                            <button onClick={() => handleDeleteAddress(addr._id)}
                              className="text-red-400 hover:text-red-600 transition-colors p-1">
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                              </svg>
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'orders' && (
                <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                  <h2 className="font-serif font-bold text-maroon-800 text-xl mb-4">My Orders</h2>
                  <Link href="/orders" className="btn-primary inline-block">View All Orders →</Link>
                </div>
              )}

              {activeTab === 'settings' && (
                <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                  <h2 className="font-serif font-bold text-maroon-800 text-xl mb-6">Account Settings</h2>
                  <div className="space-y-5 max-w-md">
                    {[
                      { label: 'Email Notifications', desc: 'Order updates and offers via email', key: 'notifications' },
                    ].map(s => (
                      <div key={s.key} className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                        <div>
                          <p className="font-medium text-gray-800 text-sm">{s.label}</p>
                          <p className="text-xs text-gray-500">{s.desc}</p>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input type="checkbox" defaultChecked className="sr-only peer" />
                          <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-maroon-800" />
                        </label>
                      </div>
                    ))}
                    <div className="p-4 bg-red-50 rounded-xl border border-red-100">
                      <p className="font-medium text-red-700 text-sm mb-1">Danger Zone</p>
                      <p className="text-xs text-red-500 mb-3">These actions are irreversible</p>
                      <button className="text-xs text-red-600 border border-red-200 px-3 py-1.5 rounded-lg hover:bg-red-100 transition-colors">
                        Delete Account
                      </button>
                    </div>
                  </div>
                </div>
              )}

            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}
