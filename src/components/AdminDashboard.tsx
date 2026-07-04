import React, { useState, useEffect } from 'react';
import { 
  Shield, 
  Users, 
  Settings, 
  Store, 
  CheckCircle, 
  AlertTriangle, 
  DollarSign, 
  Hash, 
  Lock, 
  Unlock, 
  Edit, 
  Save, 
  Sliders, 
  Activity,
  UserCheck,
  Search,
  Check,
  X,
  Building,
  Clock,
  RefreshCw
} from 'lucide-react';

interface UserItem {
  id: string;
  name: string;
  email: string;
  role: string;
  isActive: boolean;
  createdAt: string;
}

interface RestaurantItem {
  id: string;
  name: string;
  address: string;
  isActive: boolean;
  ownerName: string;
}

interface AdminDashboardProps {
  token: string;
}

export default function AdminDashboard({ token }: AdminDashboardProps) {
  // Tabs: 'users' | 'restaurants' | 'settings' | 'approvals'
  const [activeTab, setActiveTab] = useState<'users' | 'restaurants' | 'settings' | 'approvals'>('users');

  // Lists
  const [users, setUsers] = useState<UserItem[]>([]);
  const [restaurants, setRestaurants] = useState<RestaurantItem[]>([]);
  const [changeRequests, setChangeRequests] = useState<any[]>([]);
  
  // Platform settings
  const [platformSettings, setPlatformSettings] = useState({
    deliveryBaseRate: 2.50,
    platformCommissionRate: 12.0,
    taxRate: 5.0,
    allowGuestCheckouts: true,
    maintenanceMode: false
  });

  // Master stats counts
  const [stats, setStats] = useState({
    totalSales: 0,
    userCount: 0,
    restaurantCount: 0,
    orderCount: 0
  });

  // Search/Filters
  const [userSearch, setUserSearch] = useState('');
  const [userRoleFilter, setUserRoleFilter] = useState('ALL');
  const [restSearch, setRestSearch] = useState('');

  // UI status
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Trigger alert banner
  const triggerAlert = (type: 'success' | 'error', msg: string) => {
    if (type === 'success') {
      setSuccessMsg(msg);
      setTimeout(() => setSuccessMsg(null), 3000);
    } else {
      setErrorMsg(msg);
      setTimeout(() => setErrorMsg(null), 4000);
    }
  };

  // Load Admin Stats & Lists
  const loadAdminData = async () => {
    setLoading(true);
    try {
      // 1. Load Admin Overview stats
      const statsRes = await fetch('/api/admin/stats', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (statsRes.ok) {
        const data = await statsRes.json();
        setStats(data);
      }

      // 2. Load all users (Admin view)
      const usersRes = await fetch('/api/admin/users', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (usersRes.ok) {
        const data = await usersRes.json();
        setUsers(data);
      }

      // 3. Load all restaurants
      const restRes = await fetch('/api/restaurants');
      if (restRes.ok) {
        const data = await restRes.json();
        // Since we want ownerName, map standard seeds or let backend provide it
        setRestaurants(data.map((r: any) => ({
          id: r.id,
          name: r.name,
          address: r.address,
          isActive: r.isActive,
          ownerName: r.ownerId === 'u-2' ? 'Restaurant Manager' : 'John Merchant'
        })));
      }

      // 4. Load Global Settings
      const settingsRes = await fetch('/api/admin/settings', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (settingsRes.ok) {
        const data = await settingsRes.json();
        setPlatformSettings(data);
      }

      // 5. Load Menu Change Requests
      const reqsRes = await fetch('/api/menu-change-requests', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (reqsRes.ok) {
        const data = await reqsRes.json();
        setChangeRequests(data);
      }

    } catch (err) {
      console.error("Error loading admin information", err);
    } finally {
      setLoading(false);
    }
  };

  const handleApproveRequest = async (id: string, comment?: string) => {
    try {
      const res = await fetch(`/api/menu-change-requests/${id}/approve`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ comment })
      });
      const data = await res.json();
      if (res.ok) {
        triggerAlert('success', "Request approved and changes published to active menu!");
        loadAdminData();
      } else {
        triggerAlert('error', data.message || "Failed to approve request.");
      }
    } catch (err) {
      triggerAlert('error', "Network error during approval.");
    }
  };

  const handleRejectRequest = async (id: string, comment: string) => {
    if (!comment || !comment.trim()) {
      triggerAlert('error', "Please provide a reason / feedback for rejection.");
      return;
    }
    try {
      const res = await fetch(`/api/menu-change-requests/${id}/reject`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ comment })
      });
      const data = await res.json();
      if (res.ok) {
        triggerAlert('success', "Request has been rejected successfully.");
        loadAdminData();
      } else {
        triggerAlert('error', data.message || "Failed to reject request.");
      }
    } catch (err) {
      triggerAlert('error', "Network error during rejection.");
    }
  };

  useEffect(() => {
    loadAdminData();
  }, [token]);

  // Toggle User Activation (Ban/Unban)
  const handleToggleUserActive = async (userId: string, currentStatus: boolean) => {
    try {
      const res = await fetch(`/api/admin/users/${userId}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ isActive: !currentStatus })
      });
      
      const data = await res.json();
      if (res.ok) {
        triggerAlert('success', `User account status updated to ${!currentStatus ? 'Active' : 'Locked'}.`);
        loadAdminData();
      } else {
        triggerAlert('error', data.message || "Unable to modify user access.");
      }
    } catch (err) {
      triggerAlert('error', "Server communications failed.");
    }
  };

  // Toggle Restaurant Activation
  const handleToggleRestActive = async (restId: string, currentStatus: boolean) => {
    try {
      const res = await fetch(`/api/admin/restaurants/${restId}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ isActive: !currentStatus })
      });
      
      const data = await res.json();
      if (res.ok) {
        triggerAlert('success', `Restaurant status modified to ${!currentStatus ? 'Approved & Listed' : 'Delisted'}.`);
        loadAdminData();
      } else {
        triggerAlert('error', data.message || "Failed to update restaurant status.");
      }
    } catch (err) {
      triggerAlert('error', "Server communications error.");
    }
  };

  // Save Platform Config Settings
  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(platformSettings)
      });
      
      const data = await res.json();
      if (res.ok) {
        triggerAlert('success', "Global platform parameters updated successfully.");
        loadAdminData();
      } else {
        triggerAlert('error', data.message || "Failed to save configuration.");
      }
    } catch (err) {
      triggerAlert('error', "Network error modifying global rules.");
    }
  };

  // Filter lists
  const filteredUsers = users.filter(u => {
    const matchesSearch = u.name.toLowerCase().includes(userSearch.toLowerCase()) || 
                          u.email.toLowerCase().includes(userSearch.toLowerCase());
    const matchesRole = userRoleFilter === 'ALL' || u.role === userRoleFilter;
    return matchesSearch && matchesRole;
  });

  const filteredRestaurants = restaurants.filter(r => 
    r.name.toLowerCase().includes(restSearch.toLowerCase()) || 
    r.address.toLowerCase().includes(restSearch.toLowerCase())
  );

  return (
    <div className="py-6 px-4 lg:px-8 max-w-7xl mx-auto min-h-[85vh]">
      
      {/* Dynamic Floating Notifications */}
      {successMsg && (
        <div className="fixed bottom-6 right-6 z-50 bg-emerald-900/95 text-emerald-300 border border-emerald-500/30 py-3 px-5 rounded-xl shadow-2xl flex items-center gap-2.5 animate-bounce">
          <CheckCircle className="w-5 h-5 text-emerald-400" />
          <span className="text-sm font-semibold">{successMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="fixed bottom-6 right-6 z-50 bg-red-950/95 text-red-300 border border-red-900/40 py-3 px-5 rounded-xl shadow-2xl flex items-center gap-2.5">
          <AlertTriangle className="w-5 h-5 text-red-400 shrink-0" />
          <span className="text-sm font-semibold">{errorMsg}</span>
        </div>
      )}

      {/* Head section */}
      <div className="border-b border-slate-850 pb-5 mb-8">
        <h2 className="text-2xl font-black text-white flex items-center gap-2.5">
          <Shield className="w-7 h-7 text-amber-500" />
          Platform Administration
        </h2>
        <p className="text-xs text-slate-400 mt-1">
          Master administration console. Audit registered accounts, toggles store approvals, and modify tax fees.
        </p>
      </div>

      {/* Analytics Overview Section */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex items-center gap-4">
          <div className="p-2.5 bg-amber-500/10 text-amber-400 rounded-xl shrink-0">
            <DollarSign className="w-5 h-5" />
          </div>
          <div>
            <span className="block text-[10px] text-slate-500 font-semibold uppercase">Platform Gross</span>
            <div className="text-lg font-mono font-extrabold text-white mt-0.5">${stats.totalSales.toFixed(2)}</div>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex items-center gap-4">
          <div className="p-2.5 bg-indigo-500/10 text-indigo-400 rounded-xl shrink-0">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <span className="block text-[10px] text-slate-500 font-semibold uppercase">Registered Users</span>
            <div className="text-lg font-mono font-extrabold text-white mt-0.5">{stats.userCount} Accounts</div>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex items-center gap-4">
          <div className="p-2.5 bg-blue-500/10 text-blue-400 rounded-xl shrink-0">
            <Store className="w-5 h-5" />
          </div>
          <div>
            <span className="block text-[10px] text-slate-500 font-semibold uppercase">Active Outlets</span>
            <div className="text-lg font-mono font-extrabold text-white mt-0.5">{stats.restaurantCount} Outlets</div>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex items-center gap-4">
          <div className="p-2.5 bg-purple-500/10 text-purple-400 rounded-xl shrink-0">
            <Hash className="w-5 h-5" />
          </div>
          <div>
            <span className="block text-[10px] text-slate-500 font-semibold uppercase">Platform Invoices</span>
            <div className="text-lg font-mono font-extrabold text-white mt-0.5">{stats.orderCount} Orders</div>
          </div>
        </div>

      </div>

      {/* Admin Operations Subtabs */}
      <div className="flex flex-wrap border-b border-slate-800 mb-6 gap-2">
        <button
          onClick={() => setActiveTab('users')}
          className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold transition-all border-b-2 cursor-pointer ${
            activeTab === 'users' 
              ? 'border-amber-500 text-amber-500' 
              : 'border-transparent text-slate-400 hover:text-white'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>User Management ({filteredUsers.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('restaurants')}
          className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold transition-all border-b-2 cursor-pointer ${
            activeTab === 'restaurants' 
              ? 'border-amber-500 text-amber-500' 
              : 'border-transparent text-slate-400 hover:text-white'
          }`}
        >
          <Store className="w-4 h-4" />
          <span>Outlet Statuses ({restaurants.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('approvals')}
          className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold transition-all border-b-2 cursor-pointer relative ${
            activeTab === 'approvals' 
              ? 'border-amber-500 text-amber-500' 
              : 'border-transparent text-slate-400 hover:text-white'
          }`}
        >
          <Clock className="w-4 h-4" />
          <span>Menu Approvals</span>
          {changeRequests.filter(r => r.status === 'PENDING').length > 0 && (
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-amber-500 text-[10px] font-bold text-slate-950">
              {changeRequests.filter(r => r.status === 'PENDING').length}
            </span>
          )}
        </button>

        <button
          onClick={() => setActiveTab('settings')}
          className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold transition-all border-b-2 cursor-pointer ${
            activeTab === 'settings' 
              ? 'border-amber-500 text-amber-500' 
              : 'border-transparent text-slate-400 hover:text-white'
          }`}
        >
          <Settings className="w-4 h-4" />
          <span>Global Configurations</span>
        </button>
      </div>

      {/* --- TAB: USER MANAGEMENT --- */}
      {activeTab === 'users' && (
        <div className="space-y-4">
          
          {/* Search and Role filtering tools */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-col md:flex-row gap-3 justify-between items-center">
            
            <div className="relative w-full md:w-80">
              <Search className="absolute left-3.5 top-2.5 w-4 h-4 text-slate-500" />
              <input
                type="text"
                placeholder="Search accounts by name, email..."
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
                className="w-full bg-slate-950 border border-slate-850 focus:border-amber-500 rounded-xl pl-10 pr-4 py-2 text-xs text-white focus:outline-none placeholder-slate-600"
              />
            </div>

            <div className="flex gap-1.5 self-end md:self-auto shrink-0">
              {[
                { label: 'All Roles', value: 'ALL' },
                { label: 'Customers', value: 'CUSTOMER' },
                { label: 'Managers', value: 'RESTAURANT_MANAGER' },
                { label: 'Platform Admins', value: 'ADMIN' }
              ].map(r => (
                <button
                  key={r.value}
                  onClick={() => setUserRoleFilter(r.value)}
                  className={`px-3 py-1.5 rounded-lg text-[10px] font-bold tracking-wide transition-all cursor-pointer ${
                    userRoleFilter === r.value
                      ? 'bg-amber-500 text-slate-950'
                      : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-850'
                  }`}
                >
                  {r.label}
                </button>
              ))}
            </div>

          </div>

          {/* Users Table / Directory */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-300">
                <thead className="bg-slate-950 text-slate-400 font-bold uppercase text-[9px] tracking-wider border-b border-slate-850">
                  <tr>
                    <th className="py-3 px-5">Internal ID</th>
                    <th className="py-3 px-5">Name / Contact</th>
                    <th className="py-3 px-5">Permission Role</th>
                    <th className="py-3 px-5">Created Date</th>
                    <th className="py-3 px-5">Access Status</th>
                    <th className="py-3 px-5 text-right">Toggles Control</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-850">
                  {filteredUsers.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-slate-500 text-xs">No registered accounts match filter.</td>
                    </tr>
                  ) : (
                    filteredUsers.map(user => (
                      <tr key={user.id} className="hover:bg-slate-850/40 transition-colors">
                        <td className="py-3.5 px-5 font-mono text-slate-500 text-[10px]">
                          {user.id}
                        </td>
                        <td className="py-3.5 px-5">
                          <div className="font-bold text-white">{user.name}</div>
                          <div className="text-[10px] text-slate-400 font-mono mt-0.5">{user.email}</div>
                        </td>
                        <td className="py-3.5 px-5">
                          <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${
                            user.role === 'ADMIN' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/10' :
                            user.role === 'RESTAURANT_MANAGER' ? 'bg-blue-500/10 text-blue-400 border border-blue-500/10' :
                            'bg-slate-950 text-slate-400 border border-slate-800'
                          }`}>
                            {user.role}
                          </span>
                        </td>
                        <td className="py-3.5 px-5 text-slate-400 font-mono text-[10px]">
                          {new Date(user.createdAt).toLocaleDateString()}
                        </td>
                        <td className="py-3.5 px-5">
                          <span className={`inline-flex items-center gap-1.5 text-[10px] font-bold ${
                            user.isActive ? 'text-emerald-400' : 'text-red-400'
                          }`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${user.isActive ? 'bg-emerald-400' : 'bg-red-400'}`} />
                            {user.isActive ? "Authorized Active" : "Suspended Lock"}
                          </span>
                        </td>
                        <td className="py-3.5 px-5 text-right">
                          {user.role === 'ADMIN' ? (
                            <span className="text-[10px] text-slate-600 italic">Core Admin Immutable</span>
                          ) : (
                            <button
                              onClick={() => handleToggleUserActive(user.id, user.isActive)}
                              className={`p-1.5 rounded-lg border text-xs cursor-pointer inline-flex items-center gap-1 transition-all ${
                                user.isActive 
                                  ? 'bg-slate-950 hover:bg-red-950/20 text-red-400 border-slate-800 hover:border-red-500/20' 
                                  : 'bg-emerald-950/10 hover:bg-emerald-950/30 text-emerald-400 border-emerald-900/30'
                              }`}
                              title={user.isActive ? "Ban account" : "Activate account"}
                            >
                              {user.isActive ? (
                                <>
                                  <Lock className="w-3 h-3" />
                                  <span className="text-[9px] font-bold">Lock Account</span>
                                </>
                              ) : (
                                <>
                                  <Unlock className="w-3 h-3" />
                                  <span className="text-[9px] font-bold">Unlock</span>
                                </>
                              )}
                            </button>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

        </div>
      )}

      {/* --- TAB: RESTAURANT STATUSES --- */}
      {activeTab === 'restaurants' && (
        <div className="space-y-4">
          
          {/* Quick Filter */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex justify-between items-center">
            <span className="text-xs font-bold text-white uppercase tracking-wider">Merchant Outlets</span>
            <div className="relative w-72">
              <Search className="absolute left-3.5 top-2.5 w-4 h-4 text-slate-500" />
              <input
                type="text"
                placeholder="Filter by brand name, location..."
                value={restSearch}
                onChange={(e) => setRestSearch(e.target.value)}
                className="w-full bg-slate-950 border border-slate-850 focus:border-amber-500 rounded-xl pl-10 pr-4 py-2 text-xs text-white focus:outline-none placeholder-slate-600"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredRestaurants.length === 0 ? (
              <div className="col-span-full bg-slate-900 border border-slate-800 rounded-2xl p-12 text-center text-slate-500 text-xs">
                No registered merchant restaurants fit filter.
              </div>
            ) : (
              filteredRestaurants.map(rest => (
                <div key={rest.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex flex-col justify-between gap-4">
                  <div>
                    <div className="flex justify-between items-start gap-2 mb-2">
                      <h4 className="font-extrabold text-white text-sm flex items-center gap-1.5">
                        <Building className="w-4 h-4 text-amber-500 shrink-0" />
                        {rest.name}
                      </h4>
                      <span className={`text-[9px] font-bold px-2 py-0.5 rounded ${
                        rest.isActive ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400'
                      }`}>
                        {rest.isActive ? "Delivering" : "Suspended"}
                      </span>
                    </div>
                    <p className="text-[10px] text-slate-400 leading-normal mb-3">{rest.address}</p>
                    <span className="block text-[10px] text-slate-500">
                      Merchant Manager: <strong className="text-slate-300">{rest.ownerName}</strong>
                    </span>
                  </div>

                  <div className="pt-3 border-t border-slate-850 flex items-center justify-between gap-2">
                    <span className="text-[10px] text-slate-400 font-mono">ID: {rest.id}</span>
                    
                    <button
                      onClick={() => handleToggleRestActive(rest.id, rest.isActive)}
                      className={`px-3 py-1.5 rounded-lg border text-[10px] font-bold transition-colors cursor-pointer ${
                        rest.isActive
                          ? 'bg-slate-950 hover:bg-red-950/20 text-red-400 border-slate-850 hover:border-red-500/20'
                          : 'bg-emerald-950/10 hover:bg-emerald-950/30 text-emerald-400 border-emerald-900/30'
                      }`}
                    >
                      {rest.isActive ? "Deactivate suspended" : "Approve & List"}
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

        </div>
      )}

      {/* --- TAB: GLOBAL CONFIGURATIONS --- */}
      {activeTab === 'settings' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          <form onSubmit={handleSaveSettings} className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-2 flex items-center gap-2">
              <Sliders className="w-4.5 h-4.5 text-amber-500" />
              Platform Variables
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Delivery Flat Fee ($)</label>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={platformSettings.deliveryBaseRate}
                  onChange={(e) => setPlatformSettings(prev => ({ ...prev, deliveryBaseRate: parseFloat(e.target.value) }))}
                  className="w-full bg-slate-950 border border-slate-800 focus:border-amber-500 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none placeholder-slate-700 font-mono"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Platform Commission Rate (%)</label>
                <input
                  type="number"
                  step="0.1"
                  required
                  value={platformSettings.platformCommissionRate}
                  onChange={(e) => setPlatformSettings(prev => ({ ...prev, platformCommissionRate: parseFloat(e.target.value) }))}
                  className="w-full bg-slate-950 border border-slate-800 focus:border-amber-500 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none placeholder-slate-700 font-mono"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Local Food Tax multiplier (%)</label>
                <input
                  type="number"
                  step="0.1"
                  required
                  value={platformSettings.taxRate}
                  onChange={(e) => setPlatformSettings(prev => ({ ...prev, taxRate: parseFloat(e.target.value) }))}
                  className="w-full bg-slate-950 border border-slate-800 focus:border-amber-500 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none placeholder-slate-700 font-mono"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Guest Checkouts Allowed</label>
                <select
                  value={platformSettings.allowGuestCheckouts ? 'true' : 'false'}
                  onChange={(e) => setPlatformSettings(prev => ({ ...prev, allowGuestCheckouts: e.target.value === 'true' }))}
                  className="w-full bg-slate-950 border border-slate-800 text-xs text-white rounded-xl py-2.5 px-3 focus:outline-none"
                >
                  <option value="true">Enable guest session orders</option>
                  <option value="false">Require authenticated register</option>
                </select>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-850 flex items-center justify-between">
              <div>
                <span className="block text-xs font-bold text-white">Emergency Maintenance Mode</span>
                <p className="text-[10px] text-slate-400 mt-1 leading-normal">
                  Lockout platform-wide checkouts to upgrade system database structures.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setPlatformSettings(prev => ({ ...prev, maintenanceMode: !prev.maintenanceMode }))}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                  platformSettings.maintenanceMode 
                    ? 'bg-red-600 text-white' 
                    : 'bg-slate-950 border border-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                {platformSettings.maintenanceMode ? "Maintenance On" : "Maintenance Off"}
              </button>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                className="w-full sm:w-auto px-6 py-3 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-slate-950 font-black rounded-xl text-xs transition-all cursor-pointer"
              >
                Save Platforms Parameters
              </button>
            </div>
          </form>

          {/* Quick guide panel */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 h-fit space-y-4">
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
              <Activity className="w-4 h-4 text-amber-500" />
              System Status
            </h4>

            <div className="space-y-3.5 text-xs">
              <div className="p-3 bg-slate-950 rounded-xl border border-slate-850">
                <span className="block text-[10px] font-bold text-slate-500 uppercase">Seeding status</span>
                <span className="text-emerald-400 font-bold block mt-1 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                  Synced Core Database
                </span>
              </div>

              <div className="p-3 bg-slate-950 rounded-xl border border-slate-850">
                <span className="block text-[10px] font-bold text-slate-500 uppercase">External integrations</span>
                <span className="text-amber-500 font-bold block mt-1 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                  Neon Cloud Mock Simulator
                </span>
              </div>
            </div>
          </div>

        </div>
      )}

      {/* --- TAB: MENU APPROVALS --- */}
      {activeTab === 'approvals' && (
        <div className="space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Clock className="w-5 h-5 text-amber-500" />
                Pending Menu Modification Requests
              </h3>
              <p className="text-xs text-slate-400 mt-1">
                Review and decide on menu edits (Create category, Create dish, Edit dish, Delete dish) requested by restaurant admins.
              </p>
            </div>
            <button
              onClick={loadAdminData}
              className="self-start sm:self-auto bg-slate-850 hover:bg-slate-800 text-slate-300 px-4 py-2 rounded-xl text-xs flex items-center gap-2 cursor-pointer transition-colors border border-slate-800"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Refresh Queue</span>
            </button>
          </div>

          {changeRequests.length === 0 ? (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-16 text-center text-slate-500 text-xs">
              No menu approvals have been logged in the system history yet.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {changeRequests.slice().reverse().map((req) => {
                return (
                  <div 
                    key={req.id} 
                    className={`bg-slate-900 border rounded-2xl p-5 transition-all ${
                      req.status === 'PENDING' 
                        ? 'border-amber-500/30 shadow-lg shadow-amber-500/5' 
                        : 'border-slate-800/80 opacity-80'
                    }`}
                  >
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-4 border-b border-slate-850">
                      <div className="flex items-center gap-3">
                        <span className="text-[10px] font-mono font-bold text-amber-500 bg-amber-500/10 py-1 px-2.5 rounded border border-amber-500/15">
                          {req.id}
                        </span>
                        <div>
                          <h4 className="text-sm font-bold text-white">
                            {req.restaurantName} <span className="text-slate-500 text-xs font-normal">by {req.requesterName}</span>
                          </h4>
                          <span className="block text-[10px] text-slate-500 mt-0.5">
                            Submitted: {new Date(req.createdAt).toLocaleString()}
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-950 text-slate-400 border border-slate-850 uppercase">
                          {req.itemType}
                        </span>
                        <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded uppercase ${
                          req.action === 'CREATE' ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/10' :
                          req.action === 'UPDATE' ? 'bg-blue-500/15 text-blue-400 border border-blue-500/10' :
                          'bg-red-500/15 text-red-400 border border-red-500/10'
                        }`}>
                          {req.action}
                        </span>
                        <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${
                          req.status === 'PENDING' ? 'bg-amber-500/10 text-amber-500 border-amber-500/20' :
                          req.status === 'APPROVED' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' :
                          'bg-red-500/10 text-red-400 border-red-500/20'
                        }`}>
                          {req.status}
                        </span>
                      </div>
                    </div>

                    {/* Request details */}
                    <div className="py-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <span className="block text-[10px] text-slate-500 uppercase font-bold tracking-wider">Proposed Item Data</span>
                        <div className="bg-slate-950 p-4 rounded-xl border border-slate-850">
                          <div className="flex gap-3">
                            {req.itemData?.imageUrl && (
                              <img src={req.itemData.imageUrl} referrerPolicy="no-referrer" alt="" className="w-12 h-12 rounded-lg object-cover bg-slate-900 shrink-0 border border-slate-800" />
                            )}
                            <div className="min-w-0 flex-1">
                              <h5 className="font-bold text-white text-xs truncate">{req.itemData?.name || "N/A"}</h5>
                              {req.itemData?.price !== undefined && (
                                <p className="text-amber-400 font-mono text-[11px] font-bold mt-0.5">${parseFloat(req.itemData.price).toFixed(2)}</p>
                              )}
                              {req.itemData?.description && (
                                <p className="text-[10px] text-slate-400 mt-1 line-clamp-2 leading-relaxed">{req.itemData.description}</p>
                              )}
                              {req.itemData?.isAvailable !== undefined && (
                                <span className={`inline-block text-[9px] font-semibold px-1.5 py-0.5 rounded mt-1.5 ${
                                  req.itemData.isAvailable ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400'
                                }`}>
                                  {req.itemData.isAvailable ? 'In stock' : 'Out of stock'}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-col justify-between">
                        <div>
                          <span className="block text-[10px] text-slate-500 uppercase font-bold tracking-wider mb-2">Request Context</span>
                          <div className="text-xs text-slate-300 space-y-1.5">
                            <div>Category ID: <span className="font-mono bg-slate-950 text-slate-400 px-1.5 py-0.5 rounded border border-slate-850 text-[10px]">{req.categoryId || req.itemId || 'None'}</span></div>
                            {req.itemId && <div>Target Item ID: <span className="font-mono bg-slate-950 text-slate-400 px-1.5 py-0.5 rounded border border-slate-850 text-[10px]">{req.itemId}</span></div>}
                          </div>
                        </div>

                        {/* Actions for PENDING status */}
                        {req.status === 'PENDING' ? (
                          <div className="mt-4 pt-3 border-t border-slate-850/50 space-y-3">
                            <input
                              type="text"
                              id={`comment-${req.id}`}
                              placeholder="Feedback / notes (required for rejection)"
                              className="w-full bg-slate-950 border border-slate-850 focus:border-amber-500 rounded-xl px-3 py-2 text-xs text-white focus:outline-none placeholder-slate-700"
                            />
                            <div className="flex gap-2">
                              <button
                                onClick={() => {
                                  const input = document.getElementById(`comment-${req.id}`) as HTMLInputElement;
                                  handleRejectRequest(req.id, input?.value || "Rejected by Admin.");
                                }}
                                className="flex-1 py-2 rounded-xl bg-red-600/10 hover:bg-red-600 text-red-400 hover:text-white font-bold text-xs border border-red-500/25 transition-all cursor-pointer"
                              >
                                Reject Change
                              </button>
                              <button
                                onClick={() => {
                                  const input = document.getElementById(`comment-${req.id}`) as HTMLInputElement;
                                  handleApproveRequest(req.id, input?.value || "Approved by Admin.");
                                }}
                                className="flex-1 py-2 rounded-xl bg-emerald-600 text-slate-950 font-black text-xs hover:bg-emerald-500 transition-all cursor-pointer"
                              >
                                Approve & Publish
                              </button>
                            </div>
                          </div>
                        ) : (
                          <div className="mt-4 p-3 bg-slate-950 rounded-xl border border-slate-850 text-xs text-slate-400">
                            <div className="font-semibold text-slate-300 flex items-center gap-1">
                              <span>Decision:</span>
                              <span className={req.status === 'APPROVED' ? 'text-emerald-400' : 'text-red-400'}>{req.status}</span>
                            </div>
                            <p className="italic text-[11px] text-slate-500 mt-1 font-mono">"{req.reviewComment}"</p>
                            {req.reviewedAt && (
                              <span className="block text-[9px] text-slate-500 mt-1 font-mono">Timestamp: {new Date(req.reviewedAt).toLocaleString()}</span>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

    </div>
  );
}
