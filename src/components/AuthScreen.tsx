import React, { useState } from 'react';
import { User, UserRole } from '../types';
import { LogIn, UserPlus, ShieldAlert, CheckCircle2, AlertCircle } from 'lucide-react';

interface AuthScreenProps {
  onAuthSuccess: (token: string, user: User) => void;
  onCancel?: () => void;
}

export default function AuthScreen({ onAuthSuccess, onCancel }: AuthScreenProps) {
  const [isLogin, setIsLogin] = useState(true);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState<UserRole>(UserRole.CUSTOMER);
  
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Quick Login Handler for testing convenience
  const handleQuickLogin = async (roleType: 'customer' | 'manager' | 'admin') => {
    setError(null);
    setLoading(true);
    
    let loginEmail = '';
    if (roleType === 'customer') loginEmail = 'customer@quickbite.com';
    else if (roleType === 'manager') loginEmail = 'manager@quickbite.com';
    else if (roleType === 'admin') loginEmail = 'admin@quickbite.com';

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: loginEmail, password: 'password' })
      });
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || 'Login failed');
      }

      onAuthSuccess(data.token, data.user);
    } catch (err: any) {
      setError(err.message || 'An error occurred during quick login');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    
    // Field validation
    if (!email || !password) {
      setError('Please fill in both email and password.');
      return;
    }
    if (!isLogin && (!name || !phone)) {
      setError('Name and phone number are required for registration.');
      return;
    }

    setLoading(true);

    try {
      const endpoint = isLogin ? '/api/auth/login' : '/api/auth/register';
      const payload = isLogin 
        ? { email, password }
        : { name, email, password, phone, role };

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Authentication failed');
      }

      if (isLogin) {
        onAuthSuccess(data.token, data.user);
      } else {
        setSuccess('Registration successful! Logging you in...');
        setTimeout(() => {
          onAuthSuccess(data.token, data.user);
        }, 1500);
      }
    } catch (err: any) {
      setError(err.message || 'An unexpected error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-950 p-4 relative overflow-hidden">
      {/* Visual decorative background glows */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl pointer-events-none"></div>

      {/* Main card panel */}
      <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl p-8 relative z-10">
        
        {/* Brand Banner */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-amber-500/15 text-amber-500 mb-3 pulse-amber">
            <span className="font-sans font-bold text-2xl tracking-wider">QB</span>
          </div>
          <h1 className="text-3xl font-bold text-white tracking-tight">QuickBite</h1>
          <p className="text-sm text-slate-400 mt-1">Smart Restaurant Ordering & Management System</p>
        </div>

        {/* Tab Controls */}
        <div className="flex border-b border-slate-800 mb-6">
          <button
            onClick={() => { setIsLogin(true); setError(null); }}
            className={`flex-1 pb-3 text-sm font-medium transition-colors ${
              isLogin ? 'text-amber-500 border-b-2 border-amber-500' : 'text-slate-400 hover:text-white'
            }`}
          >
            Sign In
          </button>
          <button
            onClick={() => { setIsLogin(false); setError(null); }}
            className={`flex-1 pb-3 text-sm font-medium transition-colors ${
              !isLogin ? 'text-amber-500 border-b-2 border-amber-500' : 'text-slate-400 hover:text-white'
            }`}
          >
            Create Account
          </button>
        </div>

        {/* Info alerts */}
        {error && (
          <div className="flex items-start gap-3 bg-red-950/40 border border-red-900/50 text-red-400 rounded-lg p-3 text-xs mb-5">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="flex items-start gap-3 bg-emerald-950/40 border border-emerald-900/50 text-emerald-400 rounded-lg p-3 text-xs mb-5">
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{success}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {!isLogin && (
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Full Name</label>
              <input
                type="text"
                placeholder="Alex Smith"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 focus:border-amber-500 rounded-xl px-4 py-2.5 text-sm text-white placeholder-slate-600 focus:outline-none transition-colors"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1">Email Address</label>
            <input
              type="email"
              placeholder="name@example.com"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 focus:border-amber-500 rounded-xl px-4 py-2.5 text-sm text-white placeholder-slate-600 focus:outline-none transition-colors"
            />
          </div>

          {!isLogin && (
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Phone Number</label>
              <input
                type="tel"
                placeholder="+1 (555) 000-0000"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 focus:border-amber-500 rounded-xl px-4 py-2.5 text-sm text-white placeholder-slate-600 focus:outline-none transition-colors"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1">Password</label>
            <input
              type="password"
              placeholder="••••••••"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 focus:border-amber-500 rounded-xl px-4 py-2.5 text-sm text-white placeholder-slate-600 focus:outline-none transition-colors"
            />
          </div>

          {!isLogin && (
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Account Role</label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as UserRole)}
                className="w-full bg-slate-950 border border-slate-800 focus:border-amber-500 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none transition-colors"
              >
                <option value={UserRole.CUSTOMER}>Customer Portal</option>
                <option value={UserRole.RESTAURANT_MANAGER}>Restaurant Manager</option>
                <option value={UserRole.ADMIN}>Platform Admin</option>
              </select>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-slate-950 font-semibold py-3 px-4 rounded-xl text-sm transition-all duration-150 transform active:scale-[0.98] flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-amber-500/10 mb-2"
          >
            {loading ? (
              <span className="w-5 h-5 border-2 border-slate-950 border-t-transparent rounded-full animate-spin"></span>
            ) : isLogin ? (
              <>
                <LogIn className="w-4 h-4" />
                <span>Sign In</span>
              </>
            ) : (
              <>
                <UserPlus className="w-4 h-4" />
                <span>Register Account</span>
              </>
            )}
          </button>

          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="w-full bg-slate-800 hover:bg-slate-750 text-slate-300 font-semibold py-2.5 px-4 rounded-xl text-xs transition-colors cursor-pointer border border-slate-700/50"
            >
              Cancel & Browse as Guest
            </button>
          )}
        </form>

        {/* Separator */}
        <div className="relative my-6 flex items-center justify-center">
          <div className="border-t border-slate-800 w-full absolute"></div>
          <span className="bg-slate-900 px-3 text-[10px] uppercase font-bold text-slate-500 tracking-wider relative z-10">
            For Developer Testing
          </span>
        </div>

        {/* Quick Test Logins */}
        <div className="grid grid-cols-3 gap-2">
          <button
            onClick={() => handleQuickLogin('customer')}
            className="flex flex-col items-center justify-center py-2 px-1.5 rounded-xl border border-slate-800 bg-slate-950 hover:bg-slate-900 hover:border-amber-500/30 text-xs transition-all text-slate-300"
          >
            <span className="font-semibold text-[10px] text-amber-400">Customer</span>
            <span className="text-[9px] text-slate-500 mt-0.5">Quick Go</span>
          </button>
          
          <button
            onClick={() => handleQuickLogin('manager')}
            className="flex flex-col items-center justify-center py-2 px-1.5 rounded-xl border border-slate-800 bg-slate-950 hover:bg-slate-900 hover:border-amber-500/30 text-xs transition-all text-slate-300"
          >
            <span className="font-semibold text-[10px] text-amber-400">Manager</span>
            <span className="text-[9px] text-slate-500 mt-0.5">Quick Go</span>
          </button>

          <button
            onClick={() => handleQuickLogin('admin')}
            className="flex flex-col items-center justify-center py-2 px-1.5 rounded-xl border border-slate-800 bg-slate-950 hover:bg-slate-900 hover:border-amber-500/30 text-xs transition-all text-slate-300"
          >
            <span className="font-semibold text-[10px] text-amber-400">Admin</span>
            <span className="text-[9px] text-slate-500 mt-0.5">Quick Go</span>
          </button>
        </div>

        <div className="text-center mt-6 text-[10px] text-slate-500">
          Default password is <code className="bg-slate-950 px-1 py-0.5 rounded text-slate-400 font-mono">password</code> for all testing accounts
        </div>

      </div>
    </div>
  );
}
