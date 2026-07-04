import React, { useState, useEffect } from 'react';
import { User, UserRole } from './types';
import Navbar from './components/Navbar';
import AuthScreen from './components/AuthScreen';
import CustomerPortal from './components/CustomerPortal';
import RestaurantDashboard from './components/RestaurantDashboard';
import AdminDashboard from './components/AdminDashboard';

export default function App() {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('qb_token'));
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('qb_user');
    return saved ? JSON.parse(saved) : null;
  });

  const [currentPortal, setCurrentPortal] = useState<UserRole>(UserRole.CUSTOMER);
  const [showAuth, setShowAuth] = useState(false);
  
  // Shopping Cart state
  const [cart, setCart] = useState<{ item: any; quantity: number; notes: string }[]>([]);
  
  // View overrides to synchronize tab switching between Navbar and Portal
  const [viewOverride, setViewOverride] = useState<string | undefined>(undefined);
  const [triggerNotifSync, setTriggerNotifSync] = useState(false);

  // Role-specific access is handled purely by the login process
  const handleAuthSuccess = (newToken: string, newUser: User) => {
    setToken(newToken);
    setUser(newUser);
    localStorage.setItem('qb_token', newToken);
    localStorage.setItem('qb_user', JSON.stringify(newUser));
    setShowAuth(false);

    if (newUser.role === UserRole.ADMIN) {
      setCurrentPortal(UserRole.ADMIN);
    } else if (newUser.role === UserRole.RESTAURANT_MANAGER) {
      setCurrentPortal(UserRole.RESTAURANT_MANAGER);
    } else {
      setCurrentPortal(UserRole.CUSTOMER);
    }
  };

  const handleLogout = () => {
    setToken(null);
    setUser(null);
    setCart([]);
    localStorage.removeItem('qb_token');
    localStorage.removeItem('qb_user');
    setCurrentPortal(UserRole.CUSTOMER);
  };

  const handleSelectCart = () => {
    setCurrentPortal(UserRole.CUSTOMER);
    setViewOverride('cart');
    // Clear override after transition is initiated
    setTimeout(() => setViewOverride(undefined), 100);
  };

  // Count items in shopping cart
  const cartCount = cart.reduce((total, c) => total + c.quantity, 0);

  // Render AuthScreen if user explicitly clicked Sign In
  if (showAuth) {
    return (
      <AuthScreen 
        onAuthSuccess={handleAuthSuccess} 
        onCancel={() => setShowAuth(false)}
      />
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      <Navbar
        user={user}
        token={token}
        cartCount={cartCount}
        currentPortal={currentPortal}
        onChangePortal={(portal) => {
          setCurrentPortal(portal);
          setViewOverride(undefined);
        }}
        onLogout={handleLogout}
        onSelectCart={handleSelectCart}
        onOpenLogin={() => setShowAuth(true)}
        triggerNotificationCheck={triggerNotifSync}
      />

      <main className="flex-1 w-full bg-slate-950">
        {currentPortal === UserRole.CUSTOMER && (
          <CustomerPortal
            token={token}
            user={user}
            cart={cart}
            onUpdateCart={(updatedCart) => {
              setCart(updatedCart);
              setTriggerNotifSync(prev => !prev); // Ping navbar notification fetcher
            }}
            onSelectViewCart={handleSelectCart}
            onOpenLogin={() => setShowAuth(true)}
            currentViewOverride={viewOverride}
          />
        )}

        {currentPortal === UserRole.RESTAURANT_MANAGER && token && (
          <RestaurantDashboard token={token} user={user!} />
        )}

        {currentPortal === UserRole.ADMIN && token && (
          <AdminDashboard token={token} />
        )}
      </main>

      {/* Main footer layout */}
      <footer className="bg-slate-900 border-t border-slate-850 py-6 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <span>&copy; 2026 QuickBite Inc. All Rights Reserved. Built with React & Express.</span>
          <div className="flex gap-4">
            <span className="hover:text-slate-300">Privacy Protocol</span>
            <span>&bull;</span>
            <span className="hover:text-slate-300">Compliance & Fees</span>
            <span>&bull;</span>
            <span className="hover:text-slate-300">API Specifications</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
