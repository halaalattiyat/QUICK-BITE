import { useState, useEffect } from 'react';
import { User, UserRole } from '../types';
// @ts-ignore
import logoUrl from '../assets/images/orange_delivery_logo_1783156139955.jpg';
import { 
  Bell, 
  ShoppingCart, 
  LogOut, 
  User as UserIcon, 
  Check, 
  Layers, 
  ChefHat, 
  ShieldCheck, 
  UtensilsCrossed 
} from 'lucide-react';

interface NavbarProps {
  user: User | null;
  token: string | null;
  cartCount: number;
  currentPortal: UserRole;
  onChangePortal: (portal: UserRole) => void;
  onLogout: () => void;
  onSelectCart: () => void;
  onOpenLogin: () => void;
  triggerNotificationCheck?: boolean;
}

export default function Navbar({
  user,
  token,
  cartCount,
  currentPortal,
  onChangePortal,
  onLogout,
  onSelectCart,
  onOpenLogin,
  triggerNotificationCheck
}: NavbarProps) {
  const [notifications, setNotifications] = useState<any[]>([]);
  const [showNotifMenu, setShowNotifMenu] = useState(false);

  // Load and refresh notifications from server
  const fetchNotifications = async () => {
    if (!token) return;
    try {
      const response = await fetch('/api/notifications/me', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setNotifications(data);
      }
    } catch (err) {
      console.error("Error loading notifications:", err);
    }
  };

  useEffect(() => {
    if (!token) {
      setNotifications([]);
      return;
    }
    fetchNotifications();
    
    // Poll notifications in backend every 5 seconds to keep synced
    const interval = setInterval(fetchNotifications, 5000);
    return () => clearInterval(interval);
  }, [token, triggerNotificationCheck]);

  const handleMarkAsRead = async (notifId: string) => {
    try {
      const response = await fetch(`/api/notifications/${notifId}/read`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (response.ok) {
        setNotifications(prev => 
          prev.map(n => n.id === notifId ? { ...n, isRead: true } : n)
        );
      }
    } catch (err) {
      console.error("Error marking notification read:", err);
    }
  };

  const handleReadAll = async () => {
    try {
      const response = await fetch('/api/notifications/read-all', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (response.ok) {
        setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const unreadCount = notifications.filter(n => !n.isRead).length;

  return (
    <header className="sticky top-0 z-50 bg-slate-900 border-b border-slate-800 shadow-lg px-4 lg:px-8 py-3.5">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        
        {/* Left: Brand Identity */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-white overflow-hidden shadow-md shadow-orange-500/10 border border-slate-800 p-0.5">
              <img 
                src={logoUrl} 
                alt="QuickBite Logo" 
                className="w-full h-full object-contain"
                referrerPolicy="no-referrer" 
              />
            </div>
            <div>
              <span className="font-sans font-bold text-xl tracking-tight text-white flex items-center gap-1.5">
                QuickBite <span className="text-xs py-0.5 px-2 bg-amber-500/10 text-amber-500 font-mono rounded-full font-normal">v1.0</span>
              </span>
              <p className="text-[10px] text-slate-400">Full-Stack Operations System</p>
            </div>
          </div>

          {/* Quick logout & mobile toggle indicators */}
          <div className="flex items-center gap-2 md:hidden">
            <button 
              onClick={onSelectCart}
              className="relative p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-white cursor-pointer"
            >
              <ShoppingCart className="w-4.5 h-4.5" />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-amber-500 text-slate-950 text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </button>
            {user ? (
              <button 
                onClick={onLogout}
                className="p-2 rounded-lg bg-slate-800 text-red-400 hover:bg-slate-700 cursor-pointer"
                title="Logout"
              >
                <LogOut className="w-4.5 h-4.5" />
              </button>
            ) : (
              <button 
                onClick={onOpenLogin}
                className="p-2 rounded-lg bg-amber-500 text-slate-950 hover:bg-amber-600 cursor-pointer font-bold text-xs"
                title="Sign In"
              >
                <UserIcon className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Right Side: Navigation Badges and Logout */}
        <div className="hidden md:flex items-center gap-4">
          
          {/* Active User Badge */}
          {user ? (
            <div className="flex items-center gap-2 bg-slate-800/60 border border-slate-800 py-1.5 px-3 rounded-xl">
              <div className="w-6 h-6 rounded-full bg-amber-500/10 text-amber-500 flex items-center justify-center text-xs">
                <UserIcon className="w-3.5 h-3.5" />
              </div>
              <div className="text-left">
                <span className="block text-xs font-semibold text-white truncate max-w-[120px]">{user.name}</span>
                <span className="block text-[9px] text-amber-500 tracking-wider font-mono font-medium">{user.role}</span>
              </div>
            </div>
          ) : (
            <button
              onClick={onOpenLogin}
              className="bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold px-4 py-2 rounded-xl text-xs flex items-center gap-1.5 cursor-pointer transition-all shadow-md shadow-amber-500/10"
            >
              <UserIcon className="w-3.5 h-3.5" />
              <span>Sign In</span>
            </button>
          )}

          {/* Notifications Dropdown Container */}
          {user && (
            <div className="relative">
              <button
                onClick={() => setShowNotifMenu(!showNotifMenu)}
                className="relative p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-all cursor-pointer"
              >
                <Bell className="w-4.5 h-4.5" />
                {unreadCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 bg-amber-500 w-2.5 h-2.5 rounded-full ring-2 ring-slate-800 pulse-amber"></span>
                )}
              </button>

              {showNotifMenu && (
                <div className="absolute right-0 mt-2.5 w-80 bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl z-50 overflow-hidden">
                  <div className="p-3 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
                    <span className="text-xs font-bold text-white flex items-center gap-2">
                      System Alerts 
                      {unreadCount > 0 && <span className="bg-amber-500/10 text-amber-500 text-[9px] py-0.5 px-1.5 rounded">{unreadCount} new</span>}
                    </span>
                    {unreadCount > 0 && (
                      <button onClick={handleReadAll} className="text-[10px] text-amber-500 hover:text-amber-400 font-semibold cursor-pointer">
                        Mark all read
                      </button>
                    )}
                  </div>

                  <div className="max-h-64 overflow-y-auto divide-y divide-slate-850">
                    {notifications.length === 0 ? (
                      <div className="p-6 text-center text-xs text-slate-500">
                        No alerts or notifications yet.
                      </div>
                    ) : (
                      notifications.map((notif) => (
                        <div 
                          key={notif.id} 
                          onClick={() => !notif.isRead && handleMarkAsRead(notif.id)}
                          className={`p-3 text-xs transition-colors hover:bg-slate-800 cursor-pointer flex gap-2.5 items-start ${!notif.isRead ? 'bg-slate-850/30' : ''}`}
                        >
                          <div className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${!notif.isRead ? 'bg-amber-500' : 'bg-slate-600'}`}></div>
                          <div className="flex-1">
                            <p className={`text-slate-300 leading-relaxed ${!notif.isRead ? 'font-medium text-white' : ''}`}>
                              {notif.message}
                            </p>
                            <span className="text-[9px] text-slate-500 font-mono mt-1 block">
                              {new Date(notif.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Cart Quick Access */}
          {currentPortal === UserRole.CUSTOMER && (
            <button
              onClick={onSelectCart}
              className="relative p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-all cursor-pointer flex items-center gap-1.5 border border-slate-700/50"
            >
              <ShoppingCart className="w-4.5 h-4.5" />
              {cartCount > 0 && (
                <span className="bg-amber-500 text-slate-950 text-xs font-bold px-1.5 py-0.5 rounded-md min-w-[20px] text-center">
                  {cartCount}
                </span>
              )}
            </button>
          )}

          {/* Logout Trigger */}
          {user && (
            <button
              onClick={onLogout}
              className="p-2.5 rounded-xl bg-slate-800 text-red-400 hover:bg-red-500/10 hover:text-red-300 border border-slate-700/50 transition-all cursor-pointer"
              title="Sign Out"
            >
              <LogOut className="w-4.5 h-4.5" />
            </button>
          )}

        </div>

      </div>
    </header>
  );
}
