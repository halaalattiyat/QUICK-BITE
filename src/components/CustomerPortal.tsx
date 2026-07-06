import React, { useState, useEffect } from 'react';
import { 
  Restaurant, 
  MenuCategory, 
  MenuItem, 
  Order, 
  OrderStatus, 
  OrderItem, 
  Review 
} from '../types';
import { 
  Search, 
  ArrowRight, 
  MapPin, 
  CreditCard, 
  CheckCircle, 
  Plus, 
  Minus, 
  Trash2, 
  Clock, 
  Star, 
  Utensils, 
  MessageSquare, 
  ChevronRight, 
  Sparkles, 
  ShieldAlert,
  ShoppingBag,
  Printer
} from 'lucide-react';

const getStatusProgressPercent = (status: string) => {
  switch (status) {
    case 'PLACED': return 5;
    case 'CONFIRMED': return 20;
    case 'PREPARING': return 40;
    case 'READY': return 60;
    case 'DISPATCHED': return 80;
    case 'ARRIVED': return 95;
    case 'DELIVERED': return 100;
    default: return 0;
  }
};

interface CustomerPortalProps {
  token: string | null;
  user: any;
  cart: { item: MenuItem; quantity: number; notes: string }[];
  onUpdateCart: (cart: { item: MenuItem; quantity: number; notes: string }[]) => void;
  onSelectViewCart: () => void;
  onOpenLogin: () => void;
  currentViewOverride?: string;
}

export default function CustomerPortal({ 
  token, 
  user,
  cart, 
  onUpdateCart, 
  onSelectViewCart,
  onOpenLogin,
  currentViewOverride
}: CustomerPortalProps) {
  // Navigation states: 'home' | 'menu' | 'cart' | 'checkout' | 'tracking' | 'history'
  const [activeTab, setActiveTab] = useState<'home' | 'menu' | 'cart' | 'checkout' | 'tracking' | 'history'>('home');
  
  // Data lists
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [selectedRestId, setSelectedRestId] = useState<string | null>(null);
  const [currentRest, setCurrentRest] = useState<Restaurant | null>(null);
  const [categories, setCategories] = useState<MenuCategory[]>([]);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [ordersHistory, setOrdersHistory] = useState<Order[]>([]);
  
  // Filtering & Search
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<string>('all');
  
  // Modals & Active selections
  const [selectedItem, setSelectedItem] = useState<MenuItem | null>(null);
  const [customNotes, setCustomNotes] = useState('');
  const [customQty, setCustomQty] = useState(1);
  const [activeTrackId, setActiveTrackId] = useState<string | null>(null);
  const [trackingOrder, setTrackingOrder] = useState<Order | null>(null);
  
  // Review form states
  const [reviewOrderId, setReviewOrderId] = useState<string | null>(null);
  const [reviewRating, setReviewRating] = useState(5); // Food rating
  const [deliveryRating, setDeliveryRating] = useState(5); // Delivery rating
  const [reviewComment, setReviewComment] = useState('');

  // Checkout forms
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardHolder, setCardHolder] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [printOrder, setPrintOrder] = useState<Order | null>(null);

  const triggerSuccess = (msg: string) => {
    setSuccessMsg(msg);
    const timer = setTimeout(() => {
      setSuccessMsg(null);
    }, 4500);
    return () => clearTimeout(timer);
  };

  // Sync tab overrides from navbar cart triggers
  useEffect(() => {
    if (currentViewOverride === 'cart') {
      setActiveTab('cart');
    }
  }, [currentViewOverride]);

  // Load basic restaurant list
  const loadRestaurants = async () => {
    try {
      const response = await fetch('/api/restaurants');
      if (response.ok) {
        const data = await response.json();
        setRestaurants(data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Load order history
  const loadOrderHistory = async () => {
    if (!token) return;
    try {
      // Decode user ID safely or list all belonging to active session
      const meRes = await fetch('/api/notifications/me', { headers: { Authorization: `Bearer ${token}` } });
      const myNotifs = await meRes.json();
      const firstNotif = myNotifs[0];
      const userId = firstNotif ? firstNotif.userId : "u-1"; // fallback to standard customer seed

      const response = await fetch(`/api/orders/customer/${userId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setOrdersHistory(data);
        
        // Auto-select latest active order for polling if none is tracking
        if (!activeTrackId) {
          const active = data.find(
            (o: any) => o.status !== 'DELIVERED' && o.status !== 'CANCELLED'
          );
          if (active) {
            setActiveTrackId(active.id);
            setTrackingOrder(active);
          }
        }
      }
    } catch (err) {
      console.error("Error loading order history", err);
    }
  };

  useEffect(() => {
    loadRestaurants();
    loadOrderHistory();
  }, [token, activeTab]);

  // Handle restaurant selection -> load menu categories & items
  const handleSelectRestaurant = async (restId: string) => {
    setSelectedRestId(restId);
    setLoading(true);
    setErrorMsg(null);
    try {
      const response = await fetch(`/api/restaurants/${restId}/menu`);
      if (response.ok) {
        const data = await response.json();
        setCurrentRest(data.restaurant);
        setCategories(data.categories);
        setMenuItems(data.items);
        setActiveCategory('all');
        setActiveTab('menu');
      } else {
        throw new Error("Unable to retrieve menu details for this restaurant.");
      }
    } catch (err: any) {
      setErrorMsg(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Cart operations
  const handleAddToCart = (item: MenuItem, qty: number, notes: string) => {
    const existingIndex = cart.findIndex(c => c.item.id === item.id && c.notes === notes);
    let updatedCart = [...cart];
    
    if (existingIndex !== -1) {
      updatedCart[existingIndex].quantity += qty;
    } else {
      updatedCart.push({ item, quantity: qty, notes });
    }
    
    onUpdateCart(updatedCart);
    setSelectedItem(null);
    setCustomNotes('');
    setCustomQty(1);
    
    triggerSuccess(`Successfully added ${qty}x ${item.name} to your cart!`);
  };

  const handleAdjustQuantity = (index: number, delta: number) => {
    let updatedCart = [...cart];
    updatedCart[index].quantity += delta;
    if (updatedCart[index].quantity <= 0) {
      updatedCart.splice(index, 1);
    }
    onUpdateCart(updatedCart);
  };

  const handleRemoveCartItem = (index: number) => {
    let updatedCart = [...cart];
    updatedCart.splice(index, 1);
    onUpdateCart(updatedCart);
  };

  // Mathematical pricing calculations
  const calculateCartTotals = () => {
    const subtotal = cart.reduce((sum, c) => sum + (c.item.price * c.quantity), 0);
    const deliveryFee = subtotal > 0 ? 2.50 : 0;
    const tax = parseFloat((subtotal * 0.05).toFixed(2));
    const grandTotal = parseFloat((subtotal + deliveryFee + tax).toFixed(2));
    return { subtotal, deliveryFee, tax, grandTotal };
  };

  const totals = calculateCartTotals();

  // Create Order from Cart
  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!deliveryAddress) {
      setErrorMsg("Please specify a delivery address.");
      return;
    }
    if (cart.length === 0) {
      setErrorMsg("Your shopping cart is currently empty.");
      return;
    }

    setLoading(true);
    setErrorMsg(null);

    try {
      // 1. Submit Order to get PLACED state
      const orderPayload = {
        restaurantId: currentRest?.id || restaurants[0]?.id || 'r-1',
        deliveryAddress,
        totalAmount: totals.grandTotal,
        items: cart.map(c => ({
          item: {
            name: c.item.name,
            price: c.item.price
          },
          quantity: c.quantity,
          notes: c.notes
        }))
      };

      const orderResponse = await fetch('/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(orderPayload)
      });

      const orderData = await orderResponse.json();
      if (!orderResponse.ok) {
        throw new Error(orderData.message || "Failed to create order.");
      }

      const createdOrderId = orderData.id;

      // 2. Mock payment authorization to transition order to CONFIRMED
      const payResponse = await fetch('/api/payments/mock', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          orderId: createdOrderId,
          method: 'Credit Card'
        })
      });

      const payData = await payResponse.json();
      if (!payResponse.ok) {
        throw new Error(payData.message || "Mock payment failed. Order placed but unpaid.");
      }

      // 3. Clear Cart & redirect to tracking
      onUpdateCart([]);
      setActiveTrackId(createdOrderId);
      setTrackingOrder(payData.order);
      triggerSuccess("🎉 Order placed and payment authorized successfully! Welcome to live tracking.");
      setActiveTab('tracking');

      // Clear input fields
      setCardNumber('');
      setCardHolder('');
      setCardExpiry('');
      setCardCvv('');

    } catch (err: any) {
      setErrorMsg(err.message || "An error occurred during order checkout.");
    } finally {
      setLoading(false);
    }
  };

  // Polling tracker for real-time order status checks
  useEffect(() => {
    if (!activeTrackId) return;

    const checkOrderStatus = async () => {
      try {
        const res = await fetch(`/api/orders/${activeTrackId}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (res.ok) {
          const updated = await res.json();
          setTrackingOrder(updated);
        }
      } catch (err) {
        console.error("Tracking status sync issue:", err);
      }
    };

    checkOrderStatus();
    const interval = setInterval(checkOrderStatus, 4000); // short-poll every 4s
    return () => clearInterval(interval);
  }, [activeTrackId, token]);

  // Review Submissions
  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewOrderId) return;

    setLoading(true);
    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          orderId: reviewOrderId,
          rating: reviewRating,
          deliveryRating: deliveryRating,
          comment: reviewComment
        })
      });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Failed to submit review");
      }

      setReviewOrderId(null);
      setReviewComment('');
      setReviewRating(5);
      setDeliveryRating(5);
      
      // Close active tracking screen that was open
      setActiveTrackId(null);
      setTrackingOrder(null);
      setActiveTab('history'); // Switch to order history page
      
      triggerSuccess("🎉 Thank you! Your feedback & ratings have been recorded successfully.");
      loadOrderHistory();
    } catch (err: any) {
      setErrorMsg(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Advance Order simulator (extremely useful for showcasing transitions in AI Studio preview)
  const handleSimulateAdvanceStatus = async () => {
    if (!trackingOrder) return;
    
    let nextStatus: OrderStatus | null = null;
    const current = trackingOrder.status;

    if (current === OrderStatus.PLACED) nextStatus = OrderStatus.CONFIRMED;
    else if (current === OrderStatus.CONFIRMED) nextStatus = OrderStatus.PREPARING;
    else if (current === OrderStatus.PREPARING) nextStatus = OrderStatus.READY;
    else if (current === OrderStatus.READY) nextStatus = OrderStatus.DISPATCHED;
    else if (current === OrderStatus.DISPATCHED) nextStatus = OrderStatus.ARRIVED;
    else if (current === OrderStatus.ARRIVED) nextStatus = OrderStatus.DELIVERED;

    if (!nextStatus) return;

    try {
      // If nextStatus is DELIVERED, let's call the confirm-receipt endpoint to mimic customer action
      const url = nextStatus === OrderStatus.DELIVERED 
        ? `/api/orders/${trackingOrder.id}/confirm-receipt` 
        : `/api/orders/${trackingOrder.id}/status`;
      
      const method = nextStatus === OrderStatus.DELIVERED ? 'PATCH' : 'PATCH';
      const body = nextStatus === OrderStatus.DELIVERED ? undefined : JSON.stringify({ status: nextStatus });

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body
      });
      if (res.ok) {
        const updated = await res.json();
        
        if (nextStatus === OrderStatus.DELIVERED) {
          const finishedId = trackingOrder.id;
          // Close active tracking screen that was open
          setActiveTrackId(null);
          setTrackingOrder(null);
          setActiveTab('history');
          
          setReviewOrderId(finishedId);
          setReviewComment('');
          setReviewRating(5);
          setDeliveryRating(5);
          triggerSuccess("🎉 Order Delivered! Enjoy your food and please rate your experience!");
        } else {
          setTrackingOrder(updated);
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Helper filters for items
  const filteredItems = menuItems.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          item.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = activeCategory === 'all' || item.categoryId === activeCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <>
      <div className="py-6 px-4 lg:px-8 max-w-7xl mx-auto min-h-[80vh] print:hidden">
      
      {/* Alert Banners */}
      {successMsg && (
        <div className="fixed bottom-6 right-6 z-50 bg-emerald-900/90 backdrop-blur-md text-emerald-300 border border-emerald-500/30 py-3 px-5 rounded-xl shadow-2xl flex items-center gap-2.5 animate-bounce">
          <CheckCircle className="w-5 h-5 text-emerald-400" />
          <span className="text-sm font-medium">{successMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="bg-red-950/40 border border-red-900/50 text-red-400 p-4 rounded-xl text-xs flex gap-2.5 mb-6">
          <ShieldAlert className="w-5 h-5 shrink-0" />
          <div>
            <span className="font-bold">Execution Error:</span>
            <p className="mt-0.5">{errorMsg}</p>
          </div>
        </div>
      )}

      {/* Customer Sub-Navbar */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-800 pb-4 mb-6">
        <button
          onClick={() => setActiveTab('home')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
            activeTab === 'home' ? 'bg-amber-500/10 text-amber-500 border border-amber-500/20' : 'text-slate-400 hover:text-white'
          }`}
        >
          Explore Restaurants
        </button>
        {selectedRestId && (
          <button
            onClick={() => handleSelectRestaurant(selectedRestId)}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
              activeTab === 'menu' ? 'bg-amber-500/10 text-amber-500 border border-amber-500/20' : 'text-slate-400 hover:text-white'
            }`}
          >
            Browse Menu
          </button>
        )}
        <button
          onClick={() => setActiveTab('cart')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
            activeTab === 'cart' ? 'bg-amber-500/10 text-amber-500 border border-amber-500/20' : 'text-slate-400 hover:text-white'
          }`}
        >
          My Cart
          {cart.length > 0 && <span className="w-2 h-2 rounded-full bg-amber-500 inline-block"></span>}
        </button>
        {cart.length > 0 && (
          <button
            onClick={() => setActiveTab('checkout')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
              activeTab === 'checkout' ? 'bg-amber-500/10 text-amber-500 border border-amber-500/20' : 'text-slate-400 hover:text-white'
            }`}
          >
            Checkout Form
          </button>
        )}
        {activeTrackId && (
          <button
            onClick={() => setActiveTab('tracking')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
              activeTab === 'tracking' ? 'bg-amber-500/10 text-amber-500 border border-amber-500/20' : 'text-slate-400 hover:text-white'
            }`}
          >
            Live Tracking
          </button>
        )}
        <button
          onClick={() => { setActiveTab('history'); loadOrderHistory(); }}
          className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
            activeTab === 'history' ? 'bg-amber-500/10 text-amber-500 border border-amber-500/20' : 'text-slate-400 hover:text-white'
          }`}
        >
          Order History
        </button>
      </div>

      {/* Persistent Dynamic Active Order Progress Banner */}
      {(() => {
        const activeOrder = ordersHistory.find(
          o => o.status !== 'DELIVERED' && o.status !== 'CANCELLED'
        );
        if (!user || !activeOrder) return null;

        const progressPercent = getStatusProgressPercent(activeOrder.status);

        return (
          <div className="bg-gradient-to-r from-slate-900 via-amber-950/15 to-slate-900 border border-amber-500/20 rounded-2xl p-4 md:p-5 mb-8 shadow-xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-48 h-full bg-gradient-to-l from-amber-500/5 to-transparent pointer-events-none"></div>
            
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              {/* Left side: status details */}
              <div className="flex items-center gap-3.5">
                <div className="w-10 h-10 rounded-full bg-amber-500/10 border border-amber-500/20 flex items-center justify-center shrink-0">
                  <Clock className="w-5 h-5 text-amber-500 animate-pulse" />
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[10px] text-amber-500 font-mono font-bold uppercase tracking-wider bg-amber-500/10 px-2 py-0.5 rounded">
                      Active Order #{activeOrder.id}
                    </span>
                    <span className="text-slate-500 text-xs hidden sm:inline">&bull;</span>
                    <span className="text-xs text-white font-bold">{activeOrder.restaurantName}</span>
                  </div>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-xs text-slate-400">Current Step:</span>
                    <span className="text-xs text-amber-400 font-extrabold capitalize bg-amber-500/10 px-2 py-0.5 rounded">
                      {activeOrder.status.toLowerCase().replace('_', ' ')}
                    </span>
                  </div>
                </div>
              </div>

              {/* Middle: Slim mini progress bar */}
              <div className="flex-1 max-w-md w-full">
                <div className="flex items-center justify-between text-[10px] text-slate-400 mb-1.5 font-semibold px-1">
                  <span>Cooking Prep</span>
                  <span>Out for Delivery</span>
                  <span>Arrived</span>
                </div>
                <div className="relative w-full h-2 bg-slate-950 rounded-full overflow-hidden border border-slate-800">
                  <div 
                    className="absolute top-0 left-0 h-full bg-gradient-to-r from-amber-500 to-emerald-500 rounded-full transition-all duration-700 ease-out"
                    style={{ width: `${progressPercent}%` }}
                  ></div>
                </div>
              </div>

              {/* Right side: Action button */}
              <button
                onClick={() => {
                  setActiveTrackId(activeOrder.id);
                  setTrackingOrder(activeOrder);
                  setActiveTab('tracking');
                }}
                className="bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-black px-4 py-2.5 rounded-xl transition-all flex items-center gap-1.5 shrink-0 shadow-lg shadow-amber-500/10 cursor-pointer self-start lg:self-center"
              >
                <span>Track Details</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
              </button>
            </div>
          </div>
        );
      })()}

      {/* --- Tab Content: EXPLORE HOME --- */}
      {activeTab === 'home' && (
        <div>
          {/* Welcome Billboard */}
          <div className="relative rounded-2xl bg-gradient-to-r from-slate-900 to-slate-800 border border-slate-800 overflow-hidden mb-8 p-8 md:p-12">
            <div className="absolute top-0 right-0 w-80 h-full bg-gradient-to-l from-amber-500/10 to-transparent pointer-events-none"></div>
            <div className="max-w-xl">
              <span className="inline-flex items-center gap-1 bg-amber-500/10 text-amber-500 px-3 py-1 rounded-full text-xs font-semibold mb-4">
                <Sparkles className="w-3.5 h-3.5" />
                Featured Launch Promos
              </span>
              <h2 className="text-3xl md:text-4xl font-extrabold text-white leading-tight">
                Satisfy Your Cravings <span className="text-amber-500">In A Quick Bite!</span>
              </h2>
              <p className="text-slate-400 mt-2 text-sm leading-relaxed">
                Order gourmet street-crafted dishes, hand-spun shakes, stone-baked pizzas, or fresh premium sushi, delivered to your doorstep in minutes.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <button 
                  onClick={() => handleSelectRestaurant('r-1')} 
                  className="bg-amber-500 hover:bg-amber-600 text-slate-950 px-5 py-2.5 rounded-xl font-bold text-xs transition-all flex items-center gap-1.5 shadow-lg shadow-amber-500/10 cursor-pointer"
                >
                  <span>Order Burgers</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
                <button 
                  onClick={() => handleSelectRestaurant('r-2')} 
                  className="bg-slate-800 hover:bg-slate-700 text-white px-5 py-2.5 rounded-xl font-bold text-xs transition-all flex items-center gap-1.5 border border-slate-700 cursor-pointer"
                >
                  <span>Sushi Specialist</span>
                </button>
              </div>
            </div>
          </div>

          {/* Restaurant Cards */}
          <h3 className="text-xl font-bold text-white mb-6">Select a Registered Restaurant</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {restaurants.map((r) => (
              <div 
                key={r.id}
                onClick={() => handleSelectRestaurant(r.id)}
                className="bg-slate-900 border border-slate-800/80 rounded-2xl overflow-hidden hover:border-amber-500/50 transition-all duration-200 group cursor-pointer hover:shadow-xl hover:shadow-black/30"
              >
                <div className="relative h-48 overflow-hidden bg-slate-800">
                  <img 
                    src={r.logoUrl} 
                    alt={r.name} 
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950 to-transparent"></div>
                  <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between">
                    <span className="bg-amber-500 text-slate-950 font-bold px-2.5 py-1 text-[10px] rounded-lg shadow-md flex items-center gap-1">
                      <Star className="w-3 h-3 fill-current" />
                      {r.rating || 4.5}
                    </span>
                    <span className="text-[10px] bg-slate-900/80 backdrop-blur-md text-slate-300 py-1 px-2.5 rounded-lg border border-slate-800 font-semibold">
                      20-30 min delivery
                    </span>
                  </div>
                </div>

                <div className="p-5">
                  <h4 className="text-lg font-bold text-white group-hover:text-amber-400 transition-colors flex items-center justify-between">
                    {r.name}
                    <ChevronRight className="w-4 h-4 text-slate-500 group-hover:text-amber-400" />
                  </h4>
                  <p className="text-slate-400 text-xs mt-1.5 leading-relaxed truncate">
                    {r.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* --- Tab Content: MENU SELECTION --- */}
      {activeTab === 'menu' && currentRest && (
        <div>
          {/* Restaurant header */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 mb-8 flex flex-col md:flex-row gap-6 items-center">
            <img 
              src={currentRest.logoUrl} 
              alt={currentRest.name} 
              referrerPolicy="no-referrer"
              className="w-24 h-24 rounded-2xl object-cover border border-slate-800 shrink-0"
            />
            <div className="text-center md:text-left flex-1">
              <div className="flex flex-col md:flex-row md:items-center gap-2">
                <h2 className="text-2xl font-bold text-white">{currentRest.name}</h2>
                <span className="bg-amber-500/10 text-amber-500 text-[10px] font-bold px-2 py-0.5 rounded-full self-center border border-amber-500/10 flex items-center gap-1">
                  <Star className="w-3 h-3 fill-current" />
                  {currentRest.rating || 4.5} rating
                </span>
              </div>
              <p className="text-slate-400 text-xs mt-1 leading-relaxed max-w-xl">
                {currentRest.description}
              </p>
              <button 
                onClick={() => setActiveTab('home')}
                className="text-xs text-amber-500 hover:underline mt-2 inline-flex items-center gap-1 cursor-pointer"
              >
                &larr; Return to restaurant list
              </button>
            </div>
          </div>

          {/* Filtering and Search widgets */}
          <div className="flex flex-col md:flex-row gap-4 justify-between items-center mb-6">
            <div className="flex items-center gap-2 overflow-x-auto w-full md:w-auto pb-2 md:pb-0">
              <button
                onClick={() => setActiveCategory('all')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap cursor-pointer ${
                  activeCategory === 'all' 
                    ? 'bg-amber-500 text-slate-950' 
                    : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
                }`}
              >
                All Dishes
              </button>
              {categories.map(c => (
                <button
                  key={c.id}
                  onClick={() => setActiveCategory(c.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap cursor-pointer ${
                    activeCategory === c.id 
                      ? 'bg-amber-500 text-slate-950' 
                      : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
                  }`}
                >
                  {c.name}
                </button>
              ))}
            </div>

            <div className="relative w-full md:w-72">
              <Search className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
              <input
                type="text"
                placeholder="Search food by name..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 focus:border-amber-500 rounded-xl pl-9 pr-4 py-2 text-xs text-white focus:outline-none placeholder-slate-600"
              />
            </div>
          </div>

          {/* Menu Items Grid */}
          {filteredItems.length === 0 ? (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-12 text-center text-slate-500 text-sm">
              No food items found matching your current filters or search query.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredItems.map(item => (
                <div 
                  key={item.id}
                  className={`bg-slate-900 border rounded-2xl overflow-hidden p-4 flex flex-col justify-between transition-all relative ${
                    item.isAvailable ? 'border-slate-800/80 hover:border-amber-500/30' : 'border-slate-900 opacity-60'
                  }`}
                >
                  <div>
                    <div className="relative h-44 rounded-xl overflow-hidden bg-slate-800 mb-4">
                      <img 
                        src={item.imageUrl} 
                        alt={item.name} 
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                      {!item.isAvailable && (
                        <div className="absolute inset-0 bg-black/70 flex items-center justify-center">
                          <span className="bg-red-500 text-white font-bold px-3 py-1 rounded text-xs">SOLD OUT</span>
                        </div>
                      )}
                    </div>

                    <div className="flex justify-between items-start gap-2">
                      <h4 className="font-bold text-white text-base">{item.name}</h4>
                      <span className="text-amber-500 font-mono font-bold text-sm shrink-0">${item.price.toFixed(2)}</span>
                    </div>
                    <p className="text-slate-400 text-xs mt-1.5 leading-relaxed line-clamp-2">
                      {item.description}
                    </p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-850 flex items-center justify-between">
                    <span className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider">
                      {item.isAvailable ? "Instock" : "Unavailable"}
                    </span>
                    {item.isAvailable && (
                      <button
                        onClick={() => { setSelectedItem(item); setCustomQty(1); }}
                        className="bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold px-3.5 py-1.5 rounded-lg text-xs flex items-center gap-1 cursor-pointer transition-colors"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add to Cart</span>
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Modal for adding item to cart (with notes and qty) */}
          {selectedItem && (
            <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
              <div className="bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl w-full max-w-md p-6 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
                <div className="flex justify-between items-start mb-4">
                  <h3 className="text-lg font-bold text-white">Customize & Add</h3>
                  <button 
                    onClick={() => setSelectedItem(null)}
                    className="text-slate-500 hover:text-white text-xs cursor-pointer"
                  >
                    Close
                  </button>
                </div>

                <div className="flex gap-4 mb-4">
                  <img 
                    src={selectedItem.imageUrl} 
                    alt={selectedItem.name} 
                    className="w-20 h-20 rounded-xl object-cover bg-slate-800"
                  />
                  <div>
                    <h4 className="font-bold text-white">{selectedItem.name}</h4>
                    <span className="text-amber-400 font-mono font-bold text-sm">${selectedItem.price.toFixed(2)}</span>
                    <p className="text-[10px] text-slate-500 leading-relaxed mt-1 line-clamp-2">{selectedItem.description}</p>
                  </div>
                </div>

                <div className="space-y-4 pt-2">
                  {/* Quantity selector */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-1.5">Quantity</label>
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => setCustomQty(prev => Math.max(1, prev - 1))}
                        className="w-8 h-8 rounded-lg bg-slate-850 hover:bg-slate-800 text-white flex items-center justify-center cursor-pointer font-bold border border-slate-800"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="font-bold text-base text-white w-6 text-center">{customQty}</span>
                      <button
                        type="button"
                        onClick={() => setCustomQty(prev => prev + 1)}
                        className="w-8 h-8 rounded-lg bg-slate-850 hover:bg-slate-800 text-white flex items-center justify-center cursor-pointer font-bold border border-slate-800"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Special Custom Notes */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-1">Preparation Notes (Optional)</label>
                    <textarea
                      placeholder="e.g. No onion, extra sauce, dressing on the side..."
                      value={customNotes}
                      onChange={(e) => setCustomNotes(e.target.value)}
                      rows={2}
                      maxLength={100}
                      className="w-full bg-slate-950 border border-slate-800 focus:border-amber-500 rounded-lg p-2.5 text-xs text-white focus:outline-none placeholder-slate-700"
                    />
                  </div>
                </div>

                <div className="mt-6 flex gap-3 pt-3 border-t border-slate-850">
                  <button
                    onClick={() => setSelectedItem(null)}
                    className="flex-1 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold rounded-lg text-xs transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() => handleAddToCart(selectedItem, customQty, customNotes)}
                    className="flex-1 py-2.5 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-slate-950 font-bold rounded-lg text-xs transition-all cursor-pointer"
                  >
                    Add - ${(selectedItem.price * customQty).toFixed(2)}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* --- Tab Content: CART --- */}
      {activeTab === 'cart' && (
        <div>
          <h2 className="text-2xl font-bold text-white mb-6">Your Shopping Cart</h2>
          {cart.length === 0 ? (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-12 text-center text-slate-400 flex flex-col items-center gap-3">
              <ShoppingBag className="w-12 h-12 text-slate-600 mb-2" />
              <p className="text-base font-semibold">Your cart is currently empty.</p>
              <p className="text-xs text-slate-500">Add delicious appetizers or main courses from any restaurant menu.</p>
              <button
                onClick={() => setActiveTab('home')}
                className="mt-4 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold px-4 py-2 rounded-xl text-xs transition-colors cursor-pointer"
              >
                Go Explore Restaurants
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Cart items list */}
              <div className="lg:col-span-2 space-y-4">
                {cart.map((itemObj, idx) => (
                  <div 
                    key={idx} 
                    className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex gap-4 items-center justify-between"
                  >
                    <img 
                      src={itemObj.item.imageUrl} 
                      alt={itemObj.item.name} 
                      className="w-16 h-16 rounded-xl object-cover bg-slate-800"
                    />
                    <div className="flex-1 min-w-0">
                      <h4 className="font-bold text-white text-sm truncate">{itemObj.item.name}</h4>
                      <p className="text-slate-400 font-mono text-xs mt-0.5">${itemObj.item.price.toFixed(2)} each</p>
                      {itemObj.notes && (
                        <span className="inline-block bg-slate-800 text-[10px] text-amber-500 px-2 py-0.5 rounded font-medium mt-1">
                          Notes: "{itemObj.notes}"
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-4">
                      {/* Quantity editor */}
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleAdjustQuantity(idx, -1)}
                          className="w-7 h-7 bg-slate-850 hover:bg-slate-850 text-slate-300 rounded flex items-center justify-center cursor-pointer border border-slate-800 font-bold"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="font-bold text-sm text-white w-4 text-center">{itemObj.quantity}</span>
                        <button
                          onClick={() => handleAdjustQuantity(idx, 1)}
                          className="w-7 h-7 bg-slate-850 hover:bg-slate-850 text-slate-300 rounded flex items-center justify-center cursor-pointer border border-slate-800 font-bold"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>

                      {/* Line price total */}
                      <span className="font-bold text-sm text-white font-mono w-16 text-right">
                        ${(itemObj.item.price * itemObj.quantity).toFixed(2)}
                      </span>

                      {/* Trash action */}
                      <button
                        onClick={() => handleRemoveCartItem(idx)}
                        className="text-slate-500 hover:text-red-400 p-1.5 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
                        title="Remove item"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Cart Summary */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 h-fit">
                <h3 className="text-base font-bold text-white mb-4 pb-2 border-b border-slate-800">Order Summary</h3>
                
                <div className="space-y-3 text-xs mb-6">
                  <div className="flex justify-between text-slate-400">
                    <span>Subtotal</span>
                    <span className="font-mono">${totals.subtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-slate-400">
                    <span>Estimated Delivery Fee</span>
                    <span className="font-mono">${totals.deliveryFee.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-slate-400">
                    <span>VAT & Sales Tax (5%)</span>
                    <span className="font-mono">${totals.tax.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-white font-bold text-sm pt-2 border-t border-slate-800">
                    <span>Estimated Total</span>
                    <span className="text-amber-500 font-mono">${totals.grandTotal.toFixed(2)}</span>
                  </div>
                </div>

                <button
                  onClick={() => setActiveTab('checkout')}
                  className="w-full bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-slate-950 font-bold py-3 rounded-xl text-xs transition-all shadow-lg shadow-amber-500/10 cursor-pointer text-center block"
                >
                  Proceed to Checkout Form
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* --- Tab Content: CHECKOUT & PAYMENT --- */}
      {activeTab === 'checkout' && (
        <div>
          <h2 className="text-2xl font-bold text-white mb-6">Secure Order Checkout</h2>
          {!user ? (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-12 text-center text-slate-400 flex flex-col items-center gap-4 max-w-lg mx-auto">
              <ShoppingBag className="w-12 h-12 text-amber-500 mb-2" />
              <h3 className="text-lg font-bold text-white">Sign In to Complete Your Order</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                You can browse restaurants and build your cart as a guest. Please log in or create an account to finalize your secure delivery address, process simulated payments, and watch live status updates.
              </p>
              <button
                type="button"
                onClick={onOpenLogin}
                className="mt-4 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold px-6 py-2.5 rounded-xl text-xs transition-colors cursor-pointer shadow-lg shadow-amber-500/15"
              >
                Sign In or Register
              </button>
            </div>
          ) : (
            <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* Delivery address & credit card */}
            <div className="lg:col-span-2 space-y-6">
              
              {/* Delivery info */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
                <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4 flex items-center gap-2 text-amber-500">
                  <MapPin className="w-4.5 h-4.5" />
                  Delivery Details
                </h3>
                
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">Full Delivery Street Address</label>
                  <input
                    type="text"
                    required
                    placeholder="123 Main Street, Suite 404, Metropolia"
                    value={deliveryAddress}
                    onChange={(e) => setDeliveryAddress(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 focus:border-amber-500 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none placeholder-slate-700"
                  />
                  <p className="text-[10px] text-slate-500 mt-1.5">Orders will be simulated as dispatched instantly to this location.</p>
                </div>
              </div>

              {/* Secure Payment details */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
                <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4 flex items-center gap-2 text-amber-500">
                  <CreditCard className="w-4.5 h-4.5" />
                  Mock Authorize Payment (Simulation Only)
                </h3>

                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-1">Card Number</label>
                    <input
                      type="text"
                      required
                      placeholder="4000 1234 5678 9010"
                      maxLength={19}
                      value={cardNumber}
                      onChange={(e) => setCardNumber(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 focus:border-amber-500 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none placeholder-slate-700 font-mono"
                    />
                  </div>

                  <div className="grid grid-cols-3 gap-4">
                    <div className="col-span-2">
                      <label className="block text-xs font-semibold text-slate-400 mb-1">Card Holder Name</label>
                      <input
                        type="text"
                        required
                        placeholder="ALEX CUSTOMER"
                        value={cardHolder}
                        onChange={(e) => setCardHolder(e.target.value.toUpperCase())}
                        className="w-full bg-slate-950 border border-slate-800 focus:border-amber-500 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none placeholder-slate-700"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-400 mb-1">Expiry Date</label>
                      <input
                        type="text"
                        required
                        placeholder="MM/YY"
                        maxLength={5}
                        value={cardExpiry}
                        onChange={(e) => setCardExpiry(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 focus:border-amber-500 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none placeholder-slate-700 font-mono"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Price confirmation box */}
            <div>
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 sticky top-24">
                <h3 className="text-base font-bold text-white mb-4 pb-2 border-b border-slate-800">Review Bill</h3>
                
                <div className="space-y-3 text-xs mb-6">
                  {cart.map((cartItem, cIdx) => (
                    <div key={cIdx} className="flex justify-between text-slate-400">
                      <span className="truncate max-w-[150px]">{cartItem.quantity}x {cartItem.item.name}</span>
                      <span className="font-mono">${(cartItem.item.price * cartItem.quantity).toFixed(2)}</span>
                    </div>
                  ))}
                  <div className="border-t border-slate-800 pt-3 flex justify-between text-slate-400">
                    <span>Subtotal</span>
                    <span className="font-mono">${totals.subtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-slate-400">
                    <span>Estimated Delivery</span>
                    <span className="font-mono">${totals.deliveryFee.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-slate-400">
                    <span>Tax Rate (5%)</span>
                    <span className="font-mono">${totals.tax.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-white font-bold text-sm pt-2 border-t border-slate-800">
                    <span>Amount Due</span>
                    <span className="text-amber-500 font-mono">${totals.grandTotal.toFixed(2)}</span>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading || cart.length === 0}
                  className="w-full bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-slate-950 font-bold py-3.5 rounded-xl text-xs transition-all shadow-lg shadow-amber-500/10 cursor-pointer text-center block"
                >
                  {loading ? (
                    <span className="w-5 h-5 border-2 border-slate-950 border-t-transparent rounded-full animate-spin inline-block"></span>
                  ) : (
                    `Confirm Order & Pay $${totals.grandTotal.toFixed(2)}`
                  )}
                </button>
              </div>
            </div>

          </form>
          )}
        </div>
      )}

      {/* --- Tab Content: LIVE ORDER TRACKING --- */}
      {activeTab === 'tracking' && (
        <div className="max-w-2xl mx-auto">
          <h2 className="text-2xl font-bold text-white mb-2">Live Status Tracking</h2>
          <p className="text-xs text-slate-400 mb-8">
            Your tracking panel polls status updates from the kitchen in real-time. Feel free to wait or toggle dashboards to change status manually!
          </p>

          {trackingOrder ? (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 md:p-8">
              
              {/* Header block */}
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-800 mb-6">
                <div>
                  <span className="text-[10px] text-amber-500 font-mono font-bold tracking-wider uppercase bg-amber-500/10 py-1 px-2.5 rounded-md">
                    Active Order #{trackingOrder.id}
                  </span>
                  <h3 className="text-lg font-bold text-white mt-2">{trackingOrder.restaurantName}</h3>
                  <p className="text-[10px] text-slate-500 mt-1">Placed on {new Date(trackingOrder.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                </div>

                <div className="text-left md:text-right flex flex-col items-start md:items-end gap-2">
                  <div>
                    <span className="text-xs text-slate-400">Order Bill:</span>
                    <div className="text-xl font-mono font-extrabold text-amber-500">${trackingOrder.totalAmount.toFixed(2)}</div>
                  </div>
                  <button
                    onClick={() => {
                      setPrintOrder(trackingOrder);
                      setTimeout(() => window.print(), 100);
                    }}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-850 hover:bg-slate-800 text-slate-300 hover:text-white rounded-lg text-[11px] font-semibold border border-slate-750 cursor-pointer transition-colors shadow-sm"
                  >
                    <Printer className="w-3.5 h-3.5 text-amber-500" />
                    <span>Print Receipt</span>
                  </button>
                </div>
              </div>

              {/* Dynamic Horizontal Progress Stepper */}
              {trackingOrder.status === 'CANCELLED' ? (
                <div className="mb-10 p-4 bg-red-500/10 border border-red-500/20 rounded-xl flex items-center gap-3 text-red-400">
                  <ShieldAlert className="w-5 h-5 shrink-0" />
                  <div>
                    <h4 className="text-sm font-bold">This Order Has Been Cancelled</h4>
                    <p className="text-xs text-slate-400 mt-0.5">Please contact support or the restaurant for any details.</p>
                  </div>
                </div>
              ) : (
                <div className="mb-12 px-2 py-6 bg-slate-950/40 rounded-xl border border-slate-800/40">
                  <div className="relative flex items-center justify-between w-full">
                    {/* Background track line */}
                    <div className="absolute left-0 right-0 h-1 bg-slate-800 rounded pointer-events-none z-0"></div>
                    {/* Active filled line */}
                    <div 
                      className="absolute left-0 h-1 bg-gradient-to-r from-amber-500 to-emerald-500 rounded transition-all duration-700 ease-out z-0"
                      style={{ width: `${getStatusProgressPercent(trackingOrder.status)}%` }}
                    ></div>

                    {/* Step dots */}
                    {[
                      { key: 'PLACED', label: 'Placed' },
                      { key: 'CONFIRMED', label: 'Accepted' },
                      { key: 'PREPARING', label: 'Cooking' },
                      { key: 'READY', label: 'Ready' },
                      { key: 'DISPATCHED', label: 'Dispatched' },
                      { key: 'ARRIVED', label: 'Arrived' },
                      { key: 'DELIVERED', label: 'Delivered' }
                    ].map((step, idx) => {
                      const orderStatuses = ['PLACED', 'CONFIRMED', 'PREPARING', 'READY', 'DISPATCHED', 'ARRIVED', 'DELIVERED'];
                      const currentIdx = orderStatuses.indexOf(trackingOrder.status);
                      const isCompleted = idx < currentIdx;
                      const isActive = idx === currentIdx;

                      return (
                        <div key={step.key} className="relative flex flex-col items-center z-10">
                          <div className={`w-7 h-7 rounded-full flex items-center justify-center border-2 transition-all duration-300 ${
                            isCompleted 
                              ? 'bg-emerald-500 border-emerald-500 text-slate-950' 
                              : isActive 
                              ? 'bg-amber-500 border-amber-500 text-slate-950 ring-4 ring-amber-500/20 font-bold animate-pulse'
                              : 'bg-slate-900 border-slate-800 text-slate-500'
                          }`}>
                            {isCompleted ? (
                              <CheckCircle className="w-4 h-4 fill-current stroke-emerald-950" />
                            ) : (
                              <span className="text-[10px] font-mono">{idx + 1}</span>
                            )}
                          </div>
                          <span className={`text-[9px] md:text-[10px] font-semibold mt-2 text-center absolute -bottom-5 w-14 md:w-16 -translate-x-1/2 left-1/2 tracking-tight transition-colors duration-300 ${
                            isActive ? 'text-amber-500 font-bold' : isCompleted ? 'text-emerald-400' : 'text-slate-500'
                          }`}>
                            {step.label}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                  {/* Vertical buffer for label offset */}
                  <div className="h-4"></div>
                </div>
              )}

              {/* Status Timeline */}
              <div className="space-y-8 relative before:absolute before:left-3.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-800">
                
                {/* PLACED step */}
                <div className="flex gap-4 items-start relative z-10">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 border text-[10px] ${
                    ['PLACED', 'CONFIRMED', 'PREPARING', 'READY', 'DISPATCHED', 'ARRIVED', 'DELIVERED'].includes(trackingOrder.status)
                      ? 'bg-amber-500 border-amber-500 text-slate-950 font-bold'
                      : 'bg-slate-950 border-slate-800 text-slate-600'
                  }`}>
                    {['CONFIRMED', 'PREPARING', 'READY', 'DISPATCHED', 'ARRIVED', 'DELIVERED'].includes(trackingOrder.status) ? <CheckCircle className="w-5 h-5 fill-current" /> : "1"}
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-white">Order Received</h4>
                    <p className="text-[11px] text-slate-400 mt-0.5">Your receipt has been issued and queued in the kitchen.</p>
                  </div>
                </div>

                {/* CONFIRMED step */}
                <div className="flex gap-4 items-start relative z-10">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 border text-[10px] ${
                    ['CONFIRMED', 'PREPARING', 'READY', 'DISPATCHED', 'ARRIVED', 'DELIVERED'].includes(trackingOrder.status)
                      ? 'bg-amber-500 border-amber-500 text-slate-950 font-bold'
                      : 'bg-slate-950 border-slate-800 text-slate-600'
                  }`}>
                    {['PREPARING', 'READY', 'DISPATCHED', 'ARRIVED', 'DELIVERED'].includes(trackingOrder.status) ? <CheckCircle className="w-5 h-5 fill-current" /> : "2"}
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-white">Order Confirmed</h4>
                    <p className="text-[11px] text-slate-400 mt-0.5">Payment authorized successfully. Kitchen staff has accepted your order.</p>
                  </div>
                </div>

                {/* PREPARING step */}
                <div className="flex gap-4 items-start relative z-10">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 border text-[10px] ${
                    ['PREPARING', 'READY', 'DISPATCHED', 'ARRIVED', 'DELIVERED'].includes(trackingOrder.status)
                      ? 'bg-amber-500 border-amber-500 text-slate-950 font-bold'
                      : 'bg-slate-950 border-slate-800 text-slate-600'
                  }`}>
                    {['READY', 'DISPATCHED', 'ARRIVED', 'DELIVERED'].includes(trackingOrder.status) ? <CheckCircle className="w-5 h-5 fill-current" /> : "3"}
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-white">Preparing Food</h4>
                    <p className="text-[11px] text-slate-400 mt-0.5">Kitchen chefs are currently slicing and cooking your delicious choices.</p>
                  </div>
                </div>

                {/* READY step */}
                <div className="flex gap-4 items-start relative z-10">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 border text-[10px] ${
                    ['READY', 'DISPATCHED', 'ARRIVED', 'DELIVERED'].includes(trackingOrder.status)
                      ? 'bg-amber-500 border-amber-500 text-slate-950 font-bold'
                      : 'bg-slate-950 border-slate-800 text-slate-600'
                  }`}>
                    {['DISPATCHED', 'ARRIVED', 'DELIVERED'].includes(trackingOrder.status) ? <CheckCircle className="w-5 h-5 fill-current" /> : "4"}
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-white">Food Prepared & Packed</h4>
                    <p className="text-[11px] text-slate-400 mt-0.5">Items have been packed carefully inside insulated delivery thermal bags.</p>
                  </div>
                </div>

                {/* DISPATCHED step */}
                <div className="flex gap-4 items-start relative z-10">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 border text-[10px] ${
                    ['DISPATCHED', 'ARRIVED', 'DELIVERED'].includes(trackingOrder.status)
                      ? 'bg-amber-500 border-amber-500 text-slate-950 font-bold'
                      : 'bg-slate-950 border-slate-800 text-slate-600'
                  }`}>
                    {['ARRIVED', 'DELIVERED'].includes(trackingOrder.status) ? <CheckCircle className="w-5 h-5 fill-current" /> : "5"}
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-white">On the Way (Out for Delivery)</h4>
                    <p className="text-[11px] text-slate-400 mt-0.5">The delivery courier has picked up your food and is driving to your location.</p>
                  </div>
                </div>

                {/* ARRIVED step */}
                <div className="flex gap-4 items-start relative z-10">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 border text-[10px] ${
                    ['ARRIVED', 'DELIVERED'].includes(trackingOrder.status)
                      ? 'bg-amber-500 border-amber-500 text-slate-950 font-bold'
                      : 'bg-slate-950 border-slate-800 text-slate-600'
                  }`}>
                    {['DELIVERED'].includes(trackingOrder.status) ? <CheckCircle className="w-5 h-5 fill-current" /> : "6"}
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-white">Courier Arrived / Delivery Confirmed</h4>
                    <p className="text-[11px] text-slate-400 mt-0.5">The delivery courier is at your doorstep. Please receive and approve delivery!</p>
                  </div>
                </div>

                {/* DELIVERED step */}
                <div className="flex gap-4 items-start relative z-10">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 border text-[10px] ${
                    trackingOrder.status === 'DELIVERED'
                      ? 'bg-emerald-500 border-emerald-500 text-slate-950 font-bold'
                      : 'bg-slate-950 border-slate-800 text-slate-600'
                  }`}>
                    {trackingOrder.status === 'DELIVERED' ? <CheckCircle className="w-5 h-5 fill-current" /> : "7"}
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-white">Received & Delivered</h4>
                    <p className="text-[11px] text-slate-400 mt-0.5">You have confirmed receipt of the order. Bon Appétit!</p>
                  </div>
                </div>

              </div>

              {/* Order Items & Receipt Summary inside live tracking */}
              <div className="mt-10 p-6 bg-slate-950/50 border border-slate-800 rounded-2xl">
                <div className="flex items-center justify-between border-b border-slate-800/80 pb-4 mb-4">
                  <h4 className="text-sm font-bold text-white flex items-center gap-2">
                    <ShoppingBag className="w-4 h-4 text-amber-500" />
                    Items in your Order
                  </h4>
                  <button
                    onClick={() => {
                      setPrintOrder(trackingOrder);
                      setTimeout(() => window.print(), 100);
                    }}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-slate-200 hover:text-white rounded-lg text-xs font-semibold border border-slate-800 cursor-pointer transition-colors shadow-sm"
                  >
                    <Printer className="w-3.5 h-3.5 text-amber-500" />
                    <span>Print Receipt</span>
                  </button>
                </div>
                <div className="space-y-3">
                  {trackingOrder.items && trackingOrder.items.map((item, idx) => (
                    <div key={item.id || idx} className="flex justify-between items-start text-xs">
                      <div>
                        <span className="font-mono font-bold text-amber-500 bg-amber-500/10 px-1.5 py-0.5 rounded mr-2">
                          {item.quantity}x
                        </span>
                        <span className="text-slate-300 font-medium">{item.name}</span>
                        {item.notes && (
                          <span className="block text-[11px] text-slate-500 italic ml-8 mt-0.5">Note: {item.notes}</span>
                        )}
                      </div>
                      <span className="font-mono text-slate-400">${(item.unitPrice * item.quantity).toFixed(2)}</span>
                    </div>
                  ))}
                </div>
                <div className="border-t border-slate-800/80 pt-4 mt-4 flex flex-col gap-2 text-xs">
                  <div className="flex justify-between text-slate-400">
                    <span>Subtotal:</span>
                    <span className="font-mono">${(trackingOrder.totalAmount * 0.9).toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-slate-400">
                    <span>Delivery & Tax:</span>
                    <span className="font-mono">${(trackingOrder.totalAmount * 0.1).toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-white font-bold text-sm border-t border-slate-800/50 pt-2 mt-1">
                    <span>Total Bill:</span>
                    <span className="font-mono text-amber-500">${trackingOrder.totalAmount.toFixed(2)}</span>
                  </div>
                </div>
              </div>

              {/* Customer Receipt Action Box when ARRIVED */}
              {trackingOrder.status === 'ARRIVED' && (
                <div className="mt-8 p-5 bg-gradient-to-br from-amber-500/10 to-orange-500/10 border border-amber-500/30 rounded-2xl">
                  <h4 className="text-sm font-bold text-white mb-2 flex items-center gap-1.5">
                    <Sparkles className="w-4.5 h-4.5 text-amber-500 animate-pulse" />
                    Approve Food Delivery Receipt
                  </h4>
                  <p className="text-xs text-slate-300 leading-relaxed mb-4">
                    The delivery driver has arrived with your order. Please receive your food and confirm that it was delivered successfully to trigger reviews!
                  </p>
                  <button
                    onClick={async () => {
                      try {
                        setLoading(true);
                        const res = await fetch(`/api/orders/${trackingOrder.id}/confirm-receipt`, {
                          method: 'PATCH',
                          headers: {
                            'Content-Type': 'application/json',
                            'Authorization': `Bearer ${token}`
                          }
                        });
                        if (res.ok) {
                          const finishedId = trackingOrder.id;
                          
                          // Close active tracking screen that was open
                          setActiveTrackId(null);
                          setTrackingOrder(null);
                          setActiveTab('history');
                          
                          // Automatically open the review modal
                          setReviewOrderId(finishedId);
                          setReviewComment('');
                          setReviewRating(5);
                          setDeliveryRating(5);
                          triggerSuccess("🎉 Order Delivery Received & Confirmed successfully! Thank you!");
                        } else {
                          const data = await res.json();
                          setErrorMsg(data.message || "Failed to confirm receipt.");
                        }
                      } catch (err) {
                        setErrorMsg("Network error confirming delivery.");
                      } finally {
                        setLoading(false);
                      }
                    }}
                    className="w-full bg-amber-500 hover:bg-amber-600 text-slate-950 font-black py-3 rounded-xl text-xs transition-all shadow-lg shadow-amber-500/10 cursor-pointer"
                  >
                    Confirm Order Delivery Received! 👍
                  </button>
                </div>
              )}

              {/* Thank you & write review CTA if DELIVERED */}
              {trackingOrder.status === 'DELIVERED' && (
                <div className="mt-8 p-5 bg-emerald-950/20 border border-emerald-500/20 rounded-2xl text-center">
                  <h4 className="text-sm font-bold text-emerald-400 mb-2">Order Delivered Successfully!</h4>
                  <p className="text-xs text-slate-400 mb-4 animate-pulse">
                    Thank you for ordering with QuickBite! We would love to hear your feedback.
                  </p>
                  <button
                    onClick={() => {
                      setReviewOrderId(trackingOrder.id);
                      setReviewComment('');
                      setReviewRating(5);
                    }}
                    className="bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold py-2.5 px-5 rounded-xl text-xs cursor-pointer inline-flex items-center gap-1.5 transition-colors shadow-lg shadow-emerald-500/10"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>Rate & Review Food</span>
                  </button>
                </div>
              )}

              {/* Dev Simulation actions */}
              <div className="mt-8 pt-6 border-t border-slate-800 space-y-3">
                <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider text-center">AI Studio Sandbox Tools</p>
                <div className="flex flex-col md:flex-row gap-3">
                  {trackingOrder.status !== 'DELIVERED' && (
                    <button
                      onClick={handleSimulateAdvanceStatus}
                      className="flex-1 py-2 bg-slate-800 hover:bg-slate-700 hover:text-amber-400 text-white font-semibold rounded-xl text-[11px] transition-all border border-slate-700 cursor-pointer text-center"
                    >
                      Simulate Advance Status &rarr;
                    </button>
                  )}
                  <button
                    onClick={() => setActiveTab('history')}
                    className="flex-1 py-2 bg-slate-950 hover:bg-slate-900 text-slate-400 hover:text-white rounded-xl text-[11px] transition-all border border-slate-850 cursor-pointer text-center"
                  >
                    View All Past Orders
                  </button>
                </div>
              </div>

            </div>
          ) : (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-12 text-center text-slate-500">
              No orders currently in progress.
            </div>
          )}
        </div>
      )}

      {/* --- Tab Content: ORDER HISTORY --- */}
      {activeTab === 'history' && (
        <div>
          <h2 className="text-2xl font-bold text-white mb-6">Order History & Food Reviews</h2>
          {!user ? (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-12 text-center text-slate-400 flex flex-col items-center gap-4 max-w-lg mx-auto">
              <MessageSquare className="w-12 h-12 text-amber-500 mb-2" />
              <h3 className="text-lg font-bold text-white">Sign In to View Order History</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Log in to keep track of your active orders, view past receipts, and submit reviews for your favorite dishes.
              </p>
              <button
                type="button"
                onClick={onOpenLogin}
                className="mt-4 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold px-6 py-2.5 rounded-xl text-xs transition-colors cursor-pointer shadow-lg shadow-amber-500/15"
              >
                Sign In or Register
              </button>
            </div>
          ) : ordersHistory.length === 0 ? (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-12 text-center text-slate-500 text-sm">
              You haven't placed any orders yet. Go add items to your cart!
            </div>
          ) : (
            <div className="space-y-6">
              {ordersHistory.map(histOrder => (
                <div 
                  key={histOrder.id} 
                  className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-6"
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-3">
                      <span className="text-[10px] font-mono font-bold px-2 py-0.5 bg-slate-800 rounded text-slate-400">
                        Order #{histOrder.id}
                      </span>
                      <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                        histOrder.status === 'DELIVERED' 
                          ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/10' 
                          : histOrder.status === 'CANCELLED'
                          ? 'bg-red-500/10 text-red-500'
                          : 'bg-amber-500/10 text-amber-500 border border-amber-500/10'
                      }`}>
                        {histOrder.status}
                      </span>
                    </div>

                    <h3 className="font-bold text-white text-base mt-2">{histOrder.restaurantName}</h3>
                    
                    {/* Item tally */}
                    <p className="text-xs text-slate-400 mt-1">
                      {histOrder.items.map(oi => `${oi.quantity}x ${oi.name}`).join(', ')}
                    </p>
                    
                    <p className="text-[10px] text-slate-500 mt-1.5 flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      Ordered on {new Date(histOrder.createdAt).toLocaleDateString()} at {new Date(histOrder.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>

                  <div className="flex flex-col md:items-end justify-center shrink-0">
                    <span className="text-[10px] text-slate-500">Total Paid:</span>
                    <span className="text-base font-mono font-bold text-amber-500">${histOrder.totalAmount.toFixed(2)}</span>
                    
                    <div className="flex flex-wrap gap-2 mt-3 justify-start md:justify-end">
                      <button
                        onClick={() => {
                          setPrintOrder(histOrder);
                          setTimeout(() => window.print(), 100);
                        }}
                        className="bg-slate-800 hover:bg-slate-750 text-slate-300 hover:text-white font-semibold py-1.5 px-3 rounded-lg text-xs transition-colors flex items-center gap-1 cursor-pointer border border-slate-700/50"
                      >
                        <Printer className="w-3.5 h-3.5 text-amber-500" />
                        <span>Print Receipt</span>
                      </button>

                      {/* Write reviews modal trigger if DELIVERED */}
                      {histOrder.status === 'DELIVERED' && (
                        <button
                          onClick={() => { setReviewOrderId(histOrder.id); setReviewComment(''); setReviewRating(5); }}
                          className="bg-slate-800 hover:bg-slate-700 hover:text-amber-500 text-slate-300 font-semibold py-1.5 px-3 rounded-lg text-xs transition-colors flex items-center gap-1 cursor-pointer border border-slate-700/50"
                        >
                          <MessageSquare className="w-3.5 h-3.5" />
                          <span>Submit Review</span>
                        </button>
                      )}

                      {histOrder.status !== 'DELIVERED' && histOrder.status !== 'CANCELLED' && (
                        <button
                          onClick={() => { setActiveTrackId(histOrder.id); setActiveTab('tracking'); }}
                          className="bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold py-1.5 px-3 rounded-lg text-xs transition-colors flex items-center gap-1 cursor-pointer"
                        >
                          <Clock className="w-3.5 h-3.5" />
                          <span>Track Status</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Reviews submission modal */}
          {reviewOrderId && (
            <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
              <form onSubmit={handleSubmitReview} className="bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl w-full max-w-md p-6 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
                <div className="flex justify-between items-start mb-4">
                  <h3 className="text-base font-bold text-white flex items-center gap-2">
                    <Star className="w-5 h-5 text-amber-500 fill-current animate-bounce" />
                    Submit Order Feedback
                  </h3>
                  <button 
                    type="button"
                    onClick={() => setReviewOrderId(null)}
                    className="text-slate-500 hover:text-white text-xs cursor-pointer"
                  >
                    Close
                  </button>
                </div>

                <p className="text-[11px] text-slate-400 mb-4">
                  Please share your feedback for Order #{reviewOrderId}. Your ratings help us improve food quality and delivery service!
                </p>

                <div className="space-y-5">
                  {/* Food Quality Star selector */}
                  <div className="bg-slate-950/40 p-3 rounded-xl border border-slate-800/60">
                    <label className="block text-xs font-bold text-slate-300 mb-2 flex items-center justify-between">
                      <span>🍔 Food Quality Rating</span>
                      <span className="text-amber-400 text-[10px] font-mono">{reviewRating}/5</span>
                    </label>
                    <div className="flex items-center gap-2">
                      {[1, 2, 3, 4, 5].map((starNum) => (
                        <button
                          key={starNum}
                          type="button"
                          onClick={() => setReviewRating(starNum)}
                          className="p-1 cursor-pointer hover:scale-125 transition-all"
                        >
                          <Star className={`w-8 h-8 ${
                            starNum <= reviewRating ? 'text-amber-500 fill-amber-500' : 'text-slate-800'
                          }`} />
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Delivery Experience Star selector */}
                  <div className="bg-slate-950/40 p-3 rounded-xl border border-slate-800/60">
                    <label className="block text-xs font-bold text-slate-300 mb-2 flex items-center justify-between">
                      <span>⚡ Delivery Experience</span>
                      <span className="text-emerald-400 text-[10px] font-mono">{deliveryRating}/5</span>
                    </label>
                    <div className="flex items-center gap-2">
                      {[1, 2, 3, 4, 5].map((starNum) => (
                        <button
                          key={starNum}
                          type="button"
                          onClick={() => setDeliveryRating(starNum)}
                          className="p-1 cursor-pointer hover:scale-125 transition-all"
                        >
                          <Star className={`w-8 h-8 ${
                            starNum <= deliveryRating ? 'text-emerald-500 fill-emerald-500' : 'text-slate-800'
                          }`} />
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Comment */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-1">Detailed Comments & Suggestions</label>
                    <textarea
                      placeholder="Share your thoughts on food packaging, flavor, and delivery speed..."
                      required
                      value={reviewComment}
                      onChange={(e) => setReviewComment(e.target.value)}
                      rows={3}
                      className="w-full bg-slate-950 border border-slate-800 focus:border-amber-500 rounded-xl p-2.5 text-xs text-white focus:outline-none placeholder-slate-700"
                    />
                  </div>
                </div>

                <div className="mt-6 flex gap-3 pt-3 border-t border-slate-850">
                  <button
                    type="button"
                    onClick={() => setReviewOrderId(null)}
                    className="flex-1 py-2.5 bg-slate-850 hover:bg-slate-800 text-slate-300 font-semibold rounded-lg text-xs transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="flex-1 py-2.5 bg-gradient-to-r from-amber-500 to-emerald-500 hover:from-amber-600 hover:to-emerald-600 text-slate-950 font-bold rounded-lg text-xs transition-all cursor-pointer"
                  >
                    {loading ? (
                      <span className="w-5 h-5 border-2 border-slate-950 border-t-transparent rounded-full animate-spin"></span>
                    ) : "Post Feedback"}
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      )}

    </div>

    {/* Printable Receipt (Only visible in print mode) */}
    {printOrder && (
      <div className="hidden print:block bg-white text-slate-900 p-8 font-sans max-w-2xl mx-auto border border-slate-300 rounded-lg">
        <div className="text-center border-b-2 border-dashed border-slate-300 pb-4 mb-6">
          <h1 className="text-2xl font-black tracking-tight text-slate-950 uppercase">QuickBite Order Receipt</h1>
          <p className="text-xs text-slate-500 mt-0.5">Thank you for your order! Enjoy your delicious food.</p>
        </div>

        <div className="grid grid-cols-2 gap-4 text-xs mb-6 pb-6 border-b border-slate-200">
          <div>
            <span className="block text-slate-500 font-medium">ORDER ID</span>
            <span className="font-mono font-bold text-slate-900">#{printOrder.id}</span>
          </div>
          <div>
            <span className="block text-slate-500 font-medium">RESTAURANT</span>
            <span className="font-bold text-slate-900">{printOrder.restaurantName || "Partner Restaurant"}</span>
          </div>
          <div>
            <span className="block text-slate-500 font-medium">CUSTOMER</span>
            <span className="font-bold text-slate-900">{printOrder.customerName || user?.name || "QuickBite Customer"}</span>
          </div>
          <div>
            <span className="block text-slate-500 font-medium">ORDER DATE</span>
            <span className="font-medium text-slate-900">
              {new Date(printOrder.createdAt).toLocaleDateString()} at {new Date(printOrder.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </span>
          </div>
          <div className="col-span-2">
            <span className="block text-slate-500 font-medium">DELIVERY ADDRESS</span>
            <span className="font-medium text-slate-900">{printOrder.deliveryAddress}</span>
          </div>
        </div>

        <div className="mb-6">
          <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-3">Items Ordered</h3>
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-slate-300 text-slate-500 text-left">
                <th className="pb-2 font-semibold">Description</th>
                <th className="pb-2 text-center font-semibold w-16">Qty</th>
                <th className="pb-2 text-right font-semibold w-24">Price</th>
                <th className="pb-2 text-right font-semibold w-24">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {printOrder.items && printOrder.items.map((item, idx) => (
                <tr key={item.id || idx}>
                  <td className="py-2.5">
                    <span className="font-semibold text-slate-900">{item.name}</span>
                    {item.notes && (
                      <span className="block text-[11px] text-slate-400 italic">Note: {item.notes}</span>
                    )}
                  </td>
                  <td className="py-2.5 text-center text-slate-800">{item.quantity}</td>
                  <td className="py-2.5 text-right text-slate-800 font-mono">${item.unitPrice.toFixed(2)}</td>
                  <td className="py-2.5 text-right text-slate-900 font-mono font-bold">${(item.unitPrice * item.quantity).toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="border-t border-slate-200 pt-4 flex flex-col items-end gap-2 text-xs mb-8">
          <div className="flex justify-between w-64 text-slate-600">
            <span>Subtotal:</span>
            <span className="font-mono">${(printOrder.totalAmount * 0.9).toFixed(2)}</span>
          </div>
          <div className="flex justify-between w-64 text-slate-600">
            <span>Delivery & Service Fee:</span>
            <span className="font-mono">${(printOrder.totalAmount * 0.1).toFixed(2)}</span>
          </div>
          <div className="flex justify-between w-64 text-sm font-extrabold text-slate-950 border-t border-slate-300 pt-2 mt-1">
            <span>Total Paid Amount:</span>
            <span className="font-mono">${printOrder.totalAmount.toFixed(2)}</span>
          </div>
        </div>

        <div className="text-center text-[10px] text-slate-400 mt-12 border-t border-slate-200 pt-4">
          <p className="font-bold uppercase tracking-wider text-slate-500 mb-1">QuickBite Delivery Service</p>
          <p>Thank you for placing your order with us! Safe, Fresh, and Swift delivery always.</p>
          <p className="mt-1">For support or inquiries, please contact: support@quickbite.com</p>
        </div>
      </div>
    )}
  </>
);
}
