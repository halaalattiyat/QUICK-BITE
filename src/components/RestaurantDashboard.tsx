import React, { useState, useEffect } from 'react';
import { 
  Restaurant, 
  MenuCategory, 
  MenuItem, 
  Order, 
  OrderStatus, 
  OrderItem,
  User,
  UserRole
} from '../types';
import { 
  ChefHat, 
  ClipboardList, 
  Plus, 
  Edit, 
  Trash2, 
  CheckCircle, 
  Clock, 
  DollarSign, 
  BarChart2, 
  FolderPlus, 
  AlertCircle, 
  TrendingUp, 
  Package,
  Eye,
  Check,
  X,
  RefreshCw,
  ArrowRight
} from 'lucide-react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell
} from 'recharts';

interface RestaurantDashboardProps {
  token: string;
  user: User;
}

export default function RestaurantDashboard({ token, user }: RestaurantDashboardProps) {
  // Navigation tabs
  const [activeTab, setActiveTab] = useState<'orders' | 'menu' | 'reports'>('orders');

  // Restaurant details
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [activeRestId, setActiveRestId] = useState<string>('r-1'); // default to first seeded rest
  const [currentRest, setCurrentRest] = useState<Restaurant | null>(null);

  // Lists
  const [orders, setOrders] = useState<Order[]>([]);
  const [categories, setCategories] = useState<MenuCategory[]>([]);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [changeRequests, setChangeRequests] = useState<any[]>([]);
  
  // Analytics State
  const [stats, setStats] = useState<{
    totalSales: number;
    orderCount: number;
    popularItems: { name: string; salesCount: number }[];
    salesByDate: { date: string; amount: number }[];
  } | null>(null);

  // Selection states for modals
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [isEditingItem, setIsEditingItem] = useState<boolean>(false);
  const [itemForm, setItemForm] = useState<{
    id?: string;
    categoryId: string;
    name: string;
    description: string;
    price: string;
    imageUrl: string;
    isAvailable: boolean;
  }>({
    categoryId: '',
    name: '',
    description: '',
    price: '',
    imageUrl: '',
    isAvailable: true
  });

  // Adding category
  const [newCategoryName, setNewCategoryName] = useState('');
  const [showCatForm, setShowCatForm] = useState(false);

  // Filter orders
  const [orderStatusFilter, setOrderStatusFilter] = useState<string>('ALL');

  // UI state
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Load basic user restaurants
  const fetchUserRestaurants = async () => {
    try {
      const res = await fetch('/api/restaurants');
      if (res.ok) {
        const data = await res.json();
        setRestaurants(data);
        if (data.length > 0) {
          // Select manager's first restaurant by default
          const found = data.find((r: Restaurant) => r.ownerId === user.id) || data[0];
          setActiveRestId(found.id);
          setCurrentRest(found);
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchUserRestaurants();
  }, [user]);

  // Main data sync based on selected restaurant ID
  const syncDashboardData = async () => {
    if (!activeRestId) return;
    setLoading(true);
    try {
      // 1. Menu and categories
      const menuRes = await fetch(`/api/restaurants/${activeRestId}/menu`);
      if (menuRes.ok) {
        const data = await menuRes.json();
        setCategories(data.categories);
        setMenuItems(data.items);
        if (data.categories.length > 0 && !itemForm.categoryId) {
          setItemForm(prev => ({ ...prev, categoryId: data.categories[0].id }));
        }
      }

      // 2. Orders
      const ordersRes = await fetch(`/api/orders/restaurant/${activeRestId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (ordersRes.ok) {
        const data = await ordersRes.json();
        setOrders(data);
        
        // Update selected order if open
        if (selectedOrder) {
          const updatedSelected = data.find((o: Order) => o.id === selectedOrder.id);
          if (updatedSelected) setSelectedOrder(updatedSelected);
        }
      }

      // 3. Analytics
      const statsRes = await fetch(`/api/restaurant/${activeRestId}/reports/sales`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (statsRes.ok) {
        const data = await statsRes.json();
        setStats(data);
      }

      // 4. Menu Change Requests
      const reqRes = await fetch('/api/menu-change-requests', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (reqRes.ok) {
        const reqData = await reqRes.json();
        setChangeRequests(reqData);
      }

    } catch (err) {
      console.error("Error syncing dashboard", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    syncDashboardData();
    // Poll orders & reports every 6 seconds to show dynamic status changes
    const interval = setInterval(syncDashboardData, 6000);
    return () => clearInterval(interval);
  }, [activeRestId, token]);

  const triggerAlert = (type: 'success' | 'error', msg: string) => {
    if (type === 'success') {
      setSuccessMsg(msg);
      setTimeout(() => setSuccessMsg(null), 3000);
    } else {
      setErrorMsg(msg);
      setTimeout(() => setErrorMsg(null), 4000);
    }
  };

  // Change order status
  const handleUpdateOrderStatus = async (orderId: string, status: OrderStatus) => {
    try {
      const res = await fetch(`/api/orders/${orderId}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ status })
      });
      const data = await res.json();
      if (res.ok) {
        triggerAlert('success', `Order #${orderId} has been successfully updated to ${status}.`);
        syncDashboardData();
      } else {
        triggerAlert('error', data.message || "Failed to update order status.");
      }
    } catch (err) {
      triggerAlert('error', "Network error updating order status.");
    }
  };

  // Create menu category
  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCategoryName.trim()) return;

    try {
      const res = await fetch(`/api/restaurants/${activeRestId}/categories`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ name: newCategoryName })
      });
      const data = await res.json();
      if (res.ok) {
        if (data.pendingApproval) {
          triggerAlert('success', data.message || `Creation request for category "${newCategoryName}" submitted.`);
        } else {
          triggerAlert('success', `Category "${newCategoryName}" created.`);
        }
        setNewCategoryName('');
        setShowCatForm(false);
        syncDashboardData();
      } else {
        triggerAlert('error', data.message || "Failed to create category.");
      }
    } catch (err) {
      triggerAlert('error', "Network error adding category.");
    }
  };

  // Add or Edit Menu Item
  const handleSaveMenuItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!itemForm.name || !itemForm.price || !itemForm.categoryId) {
      triggerAlert('error', "Name, Price, and Category are required.");
      return;
    }

    const priceNum = parseFloat(itemForm.price);
    if (isNaN(priceNum) || priceNum <= 0) {
      triggerAlert('error', "Please enter a valid positive price.");
      return;
    }

    const payload = {
      ...itemForm,
      price: priceNum
    };

    try {
      const isEdit = !!itemForm.id;
      const endpoint = isEdit ? `/api/menu-items/${itemForm.id}` : '/api/menu-items';
      const method = isEdit ? 'PUT' : 'POST';

      const res = await fetch(endpoint, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });
      
      const data = await res.json();
      if (res.ok) {
        if (data.pendingApproval) {
          triggerAlert('success', data.message || "Menu change request submitted for approval.");
        } else {
          triggerAlert('success', isEdit ? `Item "${itemForm.name}" updated.` : `New item "${itemForm.name}" created.`);
        }
        setIsEditingItem(false);
        setItemForm({
          categoryId: categories[0]?.id || '',
          name: '',
          description: '',
          price: '',
          imageUrl: '',
          isAvailable: true
        });
        syncDashboardData();
      } else {
        triggerAlert('error', data.message || "Failed to save item.");
      }
    } catch (err) {
      triggerAlert('error', "Network failure saving menu item.");
    }
  };

  // Delete menu item
  const handleDeleteItem = async (itemId: string) => {
    const item = menuItems.find(i => i.id === itemId);
    const itemName = item ? item.name : "this item";
    if (!window.confirm(`Are you sure you want to request deletion of "${itemName}"? This requires Admin approval.`)) return;

    try {
      const res = await fetch(`/api/menu-items/${itemId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) {
        if (data.pendingApproval) {
          triggerAlert('success', data.message || "Deletion request submitted for approval.");
        } else {
          triggerAlert('success', "Menu item successfully deleted.");
        }
        syncDashboardData();
      } else {
        triggerAlert('error', data.message || "Failed to delete item.");
      }
    } catch (err) {
      triggerAlert('error', "Network failure deleting menu item.");
    }
  };

  const handleOpenEditItem = (item: MenuItem) => {
    setItemForm({
      id: item.id,
      categoryId: item.categoryId,
      name: item.name,
      description: item.description,
      price: item.price.toString(),
      imageUrl: item.imageUrl,
      isAvailable: item.isAvailable
    });
    setIsEditingItem(true);
  };

  // Filter orders for display
  const displayedOrders = orders.filter(o => {
    if (orderStatusFilter === 'ALL') return true;
    if (orderStatusFilter === 'ACTIVE') return ['PLACED', 'CONFIRMED', 'PREPARING', 'READY'].includes(o.status);
    return o.status === orderStatusFilter;
  });

  return (
    <div className="py-6 px-4 lg:px-8 max-w-7xl mx-auto min-h-[80vh]">
      
      {/* Alert Modals */}
      {successMsg && (
        <div className="fixed bottom-6 right-6 z-50 bg-emerald-900/95 text-emerald-300 border border-emerald-500/30 py-3 px-5 rounded-xl shadow-2xl flex items-center gap-2.5 animate-bounce">
          <CheckCircle className="w-5 h-5 text-emerald-400" />
          <span className="text-sm font-semibold">{successMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="fixed bottom-6 right-6 z-50 bg-red-950/95 text-red-300 border border-red-900/40 py-3 px-5 rounded-xl shadow-2xl flex items-center gap-2.5">
          <AlertCircle className="w-5 h-5 text-red-400 shrink-0" />
          <span className="text-sm font-semibold">{errorMsg}</span>
        </div>
      )}

      {/* Header and Restaurant Selectors */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-850 pb-5 mb-6">
        <div>
          <h2 className="text-2xl font-bold text-white flex items-center gap-2.5">
            <ChefHat className="w-7 h-7 text-amber-500" />
            Kitchen Operations Center
          </h2>
          <p className="text-xs text-slate-400 mt-1">Manage food lists, streamline delivery steps, and track financial earnings.</p>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs font-semibold text-slate-400">Viewing Outlet:</span>
          <select
            value={activeRestId}
            onChange={(e) => {
              const selected = restaurants.find(r => r.id === e.target.value);
              if (selected) {
                setActiveRestId(selected.id);
                setCurrentRest(selected);
              }
            }}
            className="bg-slate-900 border border-slate-800 text-white rounded-xl py-2 px-3 text-xs focus:outline-none focus:border-amber-500"
          >
            {restaurants.map(r => (
              <option key={r.id} value={r.id}>{r.name}</option>
            ))}
          </select>

          <button 
            onClick={syncDashboardData} 
            className="p-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-400 hover:text-white cursor-pointer transition-colors"
            title="Force refresh data"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Primary Operations Tabs */}
      <div className="flex border-b border-slate-800 mb-6 gap-2">
        <button
          onClick={() => setActiveTab('orders')}
          className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold transition-all border-b-2 cursor-pointer ${
            activeTab === 'orders' 
              ? 'border-amber-500 text-amber-500' 
              : 'border-transparent text-slate-400 hover:text-white'
          }`}
        >
          <ClipboardList className="w-4 h-4" />
          <span>Kitchen Orders ({orders.filter(o => ['PLACED', 'CONFIRMED', 'PREPARING', 'READY'].includes(o.status)).length} active)</span>
        </button>

        <button
          onClick={() => setActiveTab('menu')}
          className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold transition-all border-b-2 cursor-pointer ${
            activeTab === 'menu' 
              ? 'border-amber-500 text-amber-500' 
              : 'border-transparent text-slate-400 hover:text-white'
          }`}
        >
          <Package className="w-4 h-4" />
          <span>Menu Designer</span>
        </button>

        <button
          onClick={() => setActiveTab('reports')}
          className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold transition-all border-b-2 cursor-pointer ${
            activeTab === 'reports' 
              ? 'border-amber-500 text-amber-500' 
              : 'border-transparent text-slate-400 hover:text-white'
          }`}
        >
          <BarChart2 className="w-4 h-4" />
          <span>Analytics Reports</span>
        </button>
      </div>

      {/* --- Tab Content: KITCHEN ORDERS --- */}
      {activeTab === 'orders' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Main Orders Feed (Left Columns) */}
          <div className="lg:col-span-2 space-y-4">
            
            {/* Filter controls */}
            <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-900 border border-slate-800 rounded-2xl p-4">
              <span className="text-xs font-bold text-white uppercase tracking-wider">Orders Feed</span>
              
              <div className="flex flex-wrap gap-1.5">
                {[
                  { label: 'All', value: 'ALL' },
                  { label: 'Active', value: 'ACTIVE' },
                  { label: 'Placed', value: OrderStatus.PLACED },
                  { label: 'Cooking', value: OrderStatus.PREPARING },
                  { label: 'Ready', value: OrderStatus.READY },
                  { label: 'Delivered', value: OrderStatus.DELIVERED }
                ].map(f => (
                  <button
                    key={f.value}
                    onClick={() => setOrderStatusFilter(f.value)}
                    className={`px-3 py-1.5 rounded-lg text-[10px] font-bold tracking-wide transition-all cursor-pointer ${
                      orderStatusFilter === f.value
                        ? 'bg-amber-500 text-slate-950'
                        : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Orders List */}
            {displayedOrders.length === 0 ? (
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-12 text-center text-slate-500 text-xs">
                No orders found under this filter right now.
              </div>
            ) : (
              displayedOrders.map(order => (
                <div 
                  key={order.id}
                  className={`bg-slate-900 border rounded-2xl p-5 hover:border-slate-700 transition-all ${
                    order.status === 'PLACED' ? 'border-amber-500/30 ring-1 ring-amber-500/10' : 'border-slate-800/80'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-850">
                    <div className="flex items-center gap-2.5">
                      <span className="text-xs font-mono font-bold text-amber-500 bg-amber-500/10 py-1 px-2.5 rounded">
                        #{order.id}
                      </span>
                      <div>
                        <h4 className="text-sm font-bold text-white">{order.customerName || "Customer"}</h4>
                        <span className="block text-[9px] text-slate-500 mt-0.5 font-mono">
                          Placed: {new Date(order.createdAt).toLocaleTimeString()}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-semibold text-slate-400 mr-2">Status:</span>
                      <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full ${
                        order.status === OrderStatus.PLACED ? 'bg-amber-500/10 text-amber-500 border border-amber-500/20' :
                        order.status === OrderStatus.CONFIRMED ? 'bg-blue-500/10 text-blue-400 border border-blue-500/20' :
                        order.status === OrderStatus.PREPARING ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 animate-pulse' :
                        order.status === OrderStatus.READY ? 'bg-purple-500/10 text-purple-400 border border-purple-500/20' :
                        order.status === OrderStatus.DISPATCHED ? 'bg-orange-500/10 text-orange-400 border border-orange-500/20 animate-pulse' :
                        order.status === OrderStatus.ARRIVED ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20' :
                        order.status === OrderStatus.DELIVERED ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-black' :
                        'bg-red-500/10 text-red-400 border border-red-500/20'
                      }`}>
                        {order.status === OrderStatus.DISPATCHED ? 'DISPATCHED' :
                         order.status === OrderStatus.ARRIVED ? 'ARRIVED (WAITING)' :
                         order.status}
                      </span>
                    </div>
                  </div>

                  {/* Summary items */}
                  <div className="py-4 space-y-1.5">
                    {order.items.map((item, idx) => (
                      <div key={idx} className="flex justify-between items-center text-xs">
                        <span className="text-slate-300 font-medium">
                          <strong className="text-white font-bold">{item.quantity}x</strong> {item.name}
                        </span>
                        {item.notes && (
                          <span className="text-[10px] bg-slate-950 text-amber-400 px-2 py-0.5 rounded italic">
                            "{item.notes}"
                          </span>
                        )}
                      </div>
                    ))}
                  </div>

                  {/* Operational Controls footer */}
                  <div className="pt-4 border-t border-slate-850 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="text-xs text-slate-400">
                      Address: <span className="text-slate-200 font-medium">{order.deliveryAddress}</span>
                    </div>

                    <div className="flex items-center gap-2 shrink-0 self-end sm:self-auto">
                      <button
                        onClick={() => setSelectedOrder(order)}
                        className="p-2 rounded-xl bg-slate-950 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-800 text-xs flex items-center gap-1 transition-colors cursor-pointer"
                        title="Inspect detail"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Inspect</span>
                      </button>

                      {/* Advancing controls */}
                      {order.status === OrderStatus.PLACED && (
                        <button
                          onClick={() => handleUpdateOrderStatus(order.id, OrderStatus.CONFIRMED)}
                          className="px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-[10px] flex items-center gap-1 cursor-pointer transition-colors"
                        >
                          <Check className="w-3 h-3" />
                          <span>Accept & Confirm</span>
                        </button>
                      )}

                      {order.status === OrderStatus.CONFIRMED && (
                        <button
                          onClick={() => handleUpdateOrderStatus(order.id, OrderStatus.PREPARING)}
                          className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-[10px] flex items-center gap-1 cursor-pointer transition-colors"
                        >
                          <ChefHat className="w-3 h-3" />
                          <span>Start Cooking</span>
                        </button>
                      )}

                      {order.status === OrderStatus.PREPARING && (
                        <button
                          onClick={() => handleUpdateOrderStatus(order.id, OrderStatus.READY)}
                          className="px-3 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-[10px] flex items-center gap-1 cursor-pointer transition-colors"
                        >
                          <Clock className="w-3 h-3" />
                          <span>Mark Packed Ready</span>
                        </button>
                      )}

                      {order.status === OrderStatus.READY && (
                        <button
                          onClick={() => handleUpdateOrderStatus(order.id, OrderStatus.DISPATCHED)}
                          className="px-3 py-1.5 rounded-xl bg-orange-600 hover:bg-orange-500 text-white font-bold text-[10px] flex items-center gap-1 cursor-pointer transition-colors"
                        >
                          <ArrowRight className="w-3 h-3" />
                          <span>Dispatch (طلع للطريق)</span>
                        </button>
                      )}

                      {order.status === OrderStatus.DISPATCHED && (
                        <button
                          onClick={() => handleUpdateOrderStatus(order.id, OrderStatus.ARRIVED)}
                          className="px-3 py-1.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-[10px] flex items-center gap-1 cursor-pointer transition-colors"
                        >
                          <CheckCircle className="w-3 h-3" />
                          <span>Confirm Arrival (وصل)</span>
                        </button>
                      )}

                      {order.status === OrderStatus.ARRIVED && (
                        <span className="text-[10px] text-slate-500 font-semibold bg-slate-950 py-1 px-2.5 rounded-md border border-slate-800">
                          Awaiting Customer Confirmation
                        </span>
                      )}

                      {/* Reject or Cancel order */}
                      {['PLACED', 'CONFIRMED', 'PREPARING'].includes(order.status) && (
                        <button
                          onClick={() => handleUpdateOrderStatus(order.id, OrderStatus.CANCELLED)}
                          className="p-2 rounded-xl hover:bg-red-500/10 text-red-400 border border-transparent hover:border-red-500/20 cursor-pointer"
                          title="Cancel order"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Quick Stats sidebar panel (Right Column) */}
          <div className="space-y-6">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">Outlet Performance</h3>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-slate-950 rounded-xl p-3 border border-slate-800">
                  <span className="block text-[10px] text-slate-500 font-semibold uppercase">Pending Bills</span>
                  <div className="text-lg font-mono font-bold text-amber-500 mt-1">
                    {orders.filter(o => ['PLACED', 'CONFIRMED', 'PREPARING', 'READY'].includes(o.status)).length} Active
                  </div>
                </div>

                <div className="bg-slate-950 rounded-xl p-3 border border-slate-800">
                  <span className="block text-[10px] text-slate-500 font-semibold uppercase">Delivered Orders</span>
                  <div className="text-lg font-mono font-bold text-emerald-500 mt-1">
                    {orders.filter(o => o.status === OrderStatus.DELIVERED).length} Complete
                  </div>
                </div>
              </div>

              <div className="mt-5 pt-4 border-t border-slate-850">
                <span className="block text-xs font-bold text-white mb-2">Simulated Order Pipeline</span>
                <p className="text-[10px] text-slate-400 leading-relaxed">
                  When you advance an order to <strong>Delivered</strong>, the customer's live tracking panel will automatically update, dispatching a standard sound alert & congratulations notification.
                </p>
              </div>
            </div>

            {/* Selected order detail panel */}
            {selectedOrder && (
              <div className="bg-slate-900 border border-amber-500/25 rounded-2xl p-5 shadow-xl shadow-amber-500/5">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <span className="text-[10px] font-mono font-bold text-amber-500 uppercase">Active Order Sheet</span>
                    <h4 className="font-bold text-white text-base">#{selectedOrder.id} Details</h4>
                  </div>
                  <button 
                    onClick={() => setSelectedOrder(null)} 
                    className="text-slate-500 hover:text-white text-xs cursor-pointer font-semibold"
                  >
                    Close
                  </button>
                </div>

                <div className="space-y-3.5 text-xs">
                  <div>
                    <span className="block text-[10px] text-slate-500 font-semibold uppercase">Receipt Total</span>
                    <div className="text-xl font-mono font-bold text-white mt-0.5">${selectedOrder.totalAmount.toFixed(2)}</div>
                  </div>

                  <div>
                    <span className="block text-[10px] text-slate-500 font-semibold uppercase">Delivery Address</span>
                    <p className="text-slate-300 font-medium mt-0.5">{selectedOrder.deliveryAddress}</p>
                  </div>

                  <div>
                    <span className="block text-[10px] text-slate-500 font-semibold uppercase">Customer Info</span>
                    <p className="text-slate-300 font-medium mt-0.5">{selectedOrder.customerName || "Anonymous User"}</p>
                  </div>

                  <div className="pt-2">
                    <span className="block text-[10px] text-slate-500 font-semibold uppercase mb-1.5">Dishes Checklist</span>
                    <div className="space-y-1.5 max-h-40 overflow-y-auto">
                      {selectedOrder.items.map((item, idx) => (
                        <div key={idx} className="bg-slate-950 p-2 rounded-lg border border-slate-850 flex justify-between items-start">
                          <div>
                            <span className="text-white font-bold">{item.quantity}x</span> <span className="text-slate-300">{item.name}</span>
                            {item.notes && <p className="text-[10px] text-amber-500 italic mt-0.5">"{item.notes}"</p>}
                          </div>
                          <span className="text-slate-400 font-mono text-[10px]">${(item.unitPrice * item.quantity).toFixed(2)}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

        </div>
      )}

      {/* --- Tab Content: MENU DESIGNER --- */}
      {activeTab === 'menu' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Menu items listing and category management (Left columns) */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Category drawer panel */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                  <TrendingUp className="w-4.5 h-4.5 text-amber-500" />
                  Menu Categories
                </h3>
                
                <button
                  onClick={() => setShowCatForm(!showCatForm)}
                  className="bg-slate-800 hover:bg-slate-700 text-white font-bold px-3 py-1.5 rounded-lg text-xs flex items-center gap-1.5 cursor-pointer transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Create Category</span>
                </button>
              </div>

              {showCatForm && (
                <form onSubmit={handleAddCategory} className="flex gap-2 mb-4 p-3 bg-slate-950 rounded-xl border border-slate-800">
                  <input
                    type="text"
                    required
                    placeholder="e.g. Sizzling Desserts"
                    value={newCategoryName}
                    onChange={(e) => setNewCategoryName(e.target.value)}
                    className="flex-1 bg-slate-900 border border-slate-800 focus:border-amber-500 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold px-4 rounded-lg text-xs cursor-pointer"
                  >
                    Save
                  </button>
                </form>
              )}

              <div className="flex flex-wrap gap-2">
                {categories.length === 0 ? (
                  <span className="text-xs text-slate-500">No categories created yet for this outlet.</span>
                ) : (
                  categories.map(c => (
                    <span 
                      key={c.id} 
                      className="bg-slate-950 text-slate-300 border border-slate-800 text-[10px] font-semibold py-1 px-2.5 rounded-lg shadow"
                    >
                      {c.name}
                    </span>
                  ))
                )}
              </div>
            </div>

            {/* Menu items cards grid */}
            <div>
              <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4">Active Food List ({menuItems.length})</h3>
              
              {menuItems.length === 0 ? (
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-12 text-center text-slate-500 text-xs">
                  This restaurant has no menu items registered. Use the panel on the right to add some delicious dishes!
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {menuItems.map(item => (
                    <div 
                      key={item.id} 
                      className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex gap-4 items-center justify-between"
                    >
                      <img 
                        src={item.imageUrl} 
                        alt={item.name} 
                        className="w-16 h-16 rounded-xl object-cover bg-slate-850 shrink-0"
                      />
                      
                      <div className="flex-1 min-w-0">
                        <div className="flex justify-between items-start gap-1">
                          <h4 className="font-bold text-white text-sm truncate">{item.name}</h4>
                          <span className="text-amber-400 font-mono font-bold text-xs shrink-0">${item.price.toFixed(2)}</span>
                        </div>
                        <p className="text-[10px] text-slate-400 mt-1 leading-relaxed line-clamp-1">{item.description}</p>
                        
                        <div className="mt-2 flex items-center gap-2">
                          <span className={`text-[9px] font-semibold px-2 py-0.5 rounded ${
                            item.isAvailable ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400'
                          }`}>
                            {item.isAvailable ? "Instock" : "Out of Stock"}
                          </span>
                          <span className="text-[9px] text-slate-500 font-mono">
                            {categories.find(c => c.id === item.categoryId)?.name || "Dishes"}
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-col gap-1.5 shrink-0 ml-1">
                        <button
                          onClick={() => handleOpenEditItem(item)}
                          className="p-1.5 rounded-lg bg-slate-950 hover:bg-slate-800 text-slate-400 hover:text-white border border-slate-850 cursor-pointer transition-colors"
                          title="Edit details"
                        >
                          <Edit className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDeleteItem(item.id)}
                          className="p-1.5 rounded-lg hover:bg-red-500/10 text-slate-400 hover:text-red-400 border border-transparent hover:border-red-500/10 cursor-pointer transition-colors"
                          title="Delete item"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

          </div>

          {/* Create or Edit Menu Item Form Panel (Right Column) */}
          <div>
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 sticky top-24">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-5 flex items-center gap-2">
                <FolderPlus className="w-4.5 h-4.5 text-amber-500" />
                {isEditingItem ? "Modify Menu Item" : "Add New Menu Item"}
              </h3>

              {categories.length === 0 ? (
                <div className="text-xs text-red-400 bg-red-950/40 p-4 rounded-xl border border-red-900/40">
                  Please create at least one category above before creating food dishes.
                </div>
              ) : (
                <form onSubmit={handleSaveMenuItem} className="space-y-4">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Dish Title</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Crispy Waffle Stack"
                      value={itemForm.name}
                      onChange={(e) => setItemForm(prev => ({ ...prev, name: e.target.value }))}
                      className="w-full bg-slate-950 border border-slate-800 focus:border-amber-500 rounded-xl px-3 py-2 text-xs text-white focus:outline-none placeholder-slate-700"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Menu Category</label>
                    <select
                      value={itemForm.categoryId}
                      onChange={(e) => setItemForm(prev => ({ ...prev, categoryId: e.target.value }))}
                      className="w-full bg-slate-950 border border-slate-800 text-xs text-white rounded-xl py-2 px-3 focus:outline-none"
                    >
                      {categories.map(c => (
                        <option key={c.id} value={c.id}>{c.name}</option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Price ($)</label>
                      <input
                        type="number"
                        step="0.01"
                        required
                        placeholder="e.g. 11.99"
                        value={itemForm.price}
                        onChange={(e) => setItemForm(prev => ({ ...prev, price: e.target.value }))}
                        className="w-full bg-slate-950 border border-slate-800 focus:border-amber-500 rounded-xl px-3 py-2 text-xs text-white focus:outline-none placeholder-slate-700 font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Availability</label>
                      <select
                        value={itemForm.isAvailable ? 'true' : 'false'}
                        onChange={(e) => setItemForm(prev => ({ ...prev, isAvailable: e.target.value === 'true' }))}
                        className="w-full bg-slate-950 border border-slate-800 text-xs text-white rounded-xl py-2 px-3 focus:outline-none"
                      >
                        <option value="true">In Stock</option>
                        <option value="false">Sold Out</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Image URL</label>
                    <input
                      type="url"
                      placeholder="https://images.unsplash.com/photo-..."
                      value={itemForm.imageUrl}
                      onChange={(e) => setItemForm(prev => ({ ...prev, imageUrl: e.target.value }))}
                      className="w-full bg-slate-950 border border-slate-800 focus:border-amber-500 rounded-xl px-3 py-2 text-xs text-white focus:outline-none placeholder-slate-700 text-slate-300"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Dish Description</label>
                    <textarea
                      placeholder="Indulgent gourmet description..."
                      value={itemForm.description}
                      onChange={(e) => setItemForm(prev => ({ ...prev, description: e.target.value }))}
                      rows={3}
                      className="w-full bg-slate-950 border border-slate-800 focus:border-amber-500 rounded-xl p-3 text-xs text-white focus:outline-none placeholder-slate-700"
                    />
                  </div>

                  <div className="flex gap-2 pt-2 border-t border-slate-850">
                    {isEditingItem && (
                      <button
                        type="button"
                        onClick={() => {
                          setIsEditingItem(false);
                          setItemForm({
                            categoryId: categories[0]?.id || '',
                            name: '',
                            description: '',
                            price: '',
                            imageUrl: '',
                            isAvailable: true
                          });
                        }}
                        className="flex-1 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold rounded-xl text-xs transition-colors cursor-pointer"
                      >
                        Cancel
                      </button>
                    )}
                    <button
                      type="submit"
                      className="flex-1 py-2.5 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-slate-950 font-bold rounded-xl text-xs transition-all cursor-pointer"
                    >
                      {isEditingItem ? "Update Dish" : "Create Dish"}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>

          {/* --- Menu Change Request tracking --- */}
          <div className="lg:col-span-3 bg-slate-900 border border-slate-800 rounded-2xl p-5 mt-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4 border-b border-slate-850 pb-3">
              <div>
                <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-amber-500" />
                  Menu Approvals Tracker
                </h3>
                <p className="text-[10px] text-slate-400 mt-1">
                  All menu categories and dishes created, edited, or deleted are queued as requests awaiting platform Manager approval.
                </p>
              </div>
              <button
                type="button"
                onClick={syncDashboardData}
                className="self-start sm:self-auto bg-slate-800 hover:bg-slate-750 text-slate-300 p-2 rounded-lg text-xs flex items-center gap-1.5 cursor-pointer transition-colors border border-slate-750"
                title="Refresh approvals list"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Sync Status</span>
              </button>
            </div>

            {changeRequests.length === 0 ? (
              <div className="text-center py-8 text-slate-500 text-xs">
                No menu changes submitted yet. Try creating or editing a dish to start an approval request!
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs text-slate-300">
                  <thead>
                    <tr className="border-b border-slate-850 text-slate-500 uppercase tracking-wider text-[9px] font-bold">
                      <th className="py-2.5 px-3">Req ID</th>
                      <th className="py-2.5 px-3">Item Type</th>
                      <th className="py-2.5 px-3">Action</th>
                      <th className="py-2.5 px-3">Details</th>
                      <th className="py-2.5 px-3">Status</th>
                      <th className="py-2.5 px-3">Submitted</th>
                      <th className="py-2.5 px-3">Admin Notes / Comments</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-850">
                    {changeRequests.slice().reverse().map((req) => (
                      <tr key={req.id} className="hover:bg-slate-950/30 transition-colors">
                        <td className="py-3 px-3 font-mono text-[10px] text-amber-500">{req.id}</td>
                        <td className="py-3 px-3">
                          <span className="bg-slate-950 px-2 py-0.5 rounded text-[9px] font-semibold text-slate-400 border border-slate-850">
                            {req.itemType}
                          </span>
                        </td>
                        <td className="py-3 px-3">
                          <span className={`px-2 py-0.5 rounded text-[9px] font-bold ${
                            req.action === 'CREATE' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                            req.action === 'UPDATE' ? 'bg-blue-500/10 text-blue-400 border border-blue-500/20' :
                            'bg-red-500/10 text-red-400 border border-red-500/20'
                          }`}>
                            {req.action}
                          </span>
                        </td>
                        <td className="py-3 px-3">
                          <div className="font-bold text-white text-xs">
                            {req.itemData?.name || "Dish Item"}
                          </div>
                          {req.itemData?.price !== undefined && (
                            <span className="text-[10px] text-slate-400 font-mono">Price: ${req.itemData.price.toFixed(2)}</span>
                          )}
                        </td>
                        <td className="py-3 px-3">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                            req.status === 'PENDING' ? 'bg-amber-500/10 text-amber-500 border-amber-500/20 animate-pulse' :
                            req.status === 'APPROVED' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' :
                            'bg-red-500/10 text-red-400 border-red-500/20'
                          }`}>
                            {req.status}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-[10px] text-slate-500 font-mono">
                          {new Date(req.createdAt).toLocaleString()}
                        </td>
                        <td className="py-3 px-3 text-[10px]">
                          {req.status !== 'PENDING' ? (
                            <div className="max-w-xs text-slate-400">
                              <span className="block font-semibold text-slate-300">Reviewed on {req.reviewedAt ? new Date(req.reviewedAt).toLocaleDateString() : 'N/A'}</span>
                              <span className="block text-[10px] italic text-slate-500">"{req.reviewComment}"</span>
                            </div>
                          ) : (
                            <span className="text-slate-500 italic">Pending Platform Review</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

        </div>
      )}

      {/* --- Tab Content: ANALYTICS REPORTS --- */}
      {activeTab === 'reports' && stats && (
        <div className="space-y-8">
          
          {/* Dashboard Numbers */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 relative overflow-hidden">
              <div className="absolute right-4 top-4 bg-amber-500/10 text-amber-500 p-2 rounded-xl">
                <DollarSign className="w-5 h-5" />
              </div>
              <span className="block text-xs font-bold text-slate-400 uppercase tracking-wider">Gross Restaurant Sales</span>
              <div className="text-3xl font-mono font-extrabold text-white mt-2">${stats.totalSales.toFixed(2)}</div>
              <p className="text-[10px] text-slate-500 mt-2">Aggregated from delivered completed orders.</p>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 relative overflow-hidden">
              <div className="absolute right-4 top-4 bg-amber-500/10 text-amber-500 p-2 rounded-xl">
                <ClipboardList className="w-5 h-5" />
              </div>
              <span className="block text-xs font-bold text-slate-400 uppercase tracking-wider">Total Orders Handled</span>
              <div className="text-3xl font-mono font-extrabold text-white mt-2">{stats.orderCount} Receipts</div>
              <p className="text-[10px] text-slate-500 mt-2">Completed and active invoice count.</p>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 relative overflow-hidden">
              <div className="absolute right-4 top-4 bg-amber-500/10 text-amber-500 p-2 rounded-xl">
                <TrendingUp className="w-5 h-5" />
              </div>
              <span className="block text-xs font-bold text-slate-400 uppercase tracking-wider">Platform Commission Fee</span>
              <div className="text-3xl font-mono font-extrabold text-white mt-2">12.0%</div>
              <p className="text-[10px] text-slate-500 mt-2">Deducted per order, managed by master admin.</p>
            </div>

          </div>

          {/* Recharts Charts Visualization Row */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            
            {/* Sales Volume by date chart */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-6 flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-amber-500" />
                Gross Sales Performance (By Weekday)
              </h3>

              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={stats.salesByDate} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#F2994A" stopOpacity={0.4}/>
                        <stop offset="95%" stopColor="#F2994A" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <XAxis 
                      dataKey="date" 
                      stroke="#475569" 
                      fontSize={11}
                      tickLine={false}
                    />
                    <YAxis 
                      stroke="#475569" 
                      fontSize={11}
                      tickLine={false}
                      axisLine={false}
                      tickFormatter={(v) => `$${v}`}
                    />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#1E293B', border: '1px solid #334155', borderRadius: '8px' }}
                      labelStyle={{ color: '#F8FAFC', fontWeight: 'bold' }}
                      itemStyle={{ color: '#F2994A' }}
                    />
                    <Area 
                      type="monotone" 
                      dataKey="amount" 
                      stroke="#F2994A" 
                      strokeWidth={2}
                      fillOpacity={1} 
                      fill="url(#colorSales)" 
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Popular items ranked */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-6 flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-amber-500" />
                Best Selling Items (By Volume)
              </h3>

              {stats.popularItems.length === 0 ? (
                <div className="h-64 flex items-center justify-center text-slate-500 text-xs">
                  No sales data recorded to compile popular item rankings yet.
                </div>
              ) : (
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={stats.popularItems} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                      <XAxis 
                        dataKey="name" 
                        stroke="#475569" 
                        fontSize={10}
                        tickLine={false}
                      />
                      <YAxis 
                        stroke="#475569" 
                        fontSize={11}
                        tickLine={false}
                        axisLine={false}
                        tickFormatter={(v) => `${v} qty`}
                      />
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#1E293B', border: '1px solid #334155', borderRadius: '8px' }}
                        itemStyle={{ color: '#F2994A' }}
                      />
                      <Bar dataKey="salesCount" fill="#F2994A" radius={[4, 4, 0, 0]}>
                        {stats.popularItems.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={index === 0 ? '#F2994A' : '#D97706'} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>

          </div>

        </div>
      )}

    </div>
  );
}
