import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';

// Hardcoded in-memory tables matching Java repositories
const users = [
  { id: "u-1", name: "Alex Customer", email: "customer@quickbite.com", phone: "+1 (555) 123-4567", role: "CUSTOMER", isActive: true, createdAt: "2026-06-04T08:00:00.000Z" },
  { id: "u-2", name: "Chef Mario (Bistro)", email: "manager@quickbite.com", phone: "+1 (555) 987-6543", role: "RESTAURANT_MANAGER", isActive: true, createdAt: "2026-05-04T08:00:00.000Z" },
  { id: "u-3", name: "Sarah Admin", email: "admin@quickbite.com", phone: "+1 (555) 000-1111", role: "ADMIN", isActive: true, createdAt: "2026-04-04T08:00:00.000Z" },
  { id: "u-4", name: "Kenji Sato (Sushi)", email: "sushi.manager@quickbite.com", phone: "+1 (555) 444-5555", role: "RESTAURANT_MANAGER", isActive: true, createdAt: "2026-05-19T08:00:00.000Z" },
  { id: "u-5", name: "Giovanni Rossi (Pizza)", email: "pizza.manager@quickbite.com", phone: "+1 (555) 777-8888", role: "RESTAURANT_MANAGER", isActive: true, createdAt: "2026-05-24T08:00:00.000Z" }
];

const userPasswords: Record<string, string> = {
  "customer@quickbite.com": "password",
  "manager@quickbite.com": "password",
  "admin@quickbite.com": "password",
  "sushi.manager@quickbite.com": "password",
  "pizza.manager@quickbite.com": "password"
};

const sessions: Record<string, typeof users[0]> = {
  "mock-token-customer": users[0],
  "mock-token-manager": users[1],
  "mock-token-admin": users[2]
};

const restaurants = [
  { id: "r-1", name: "Burger Bistro", description: "Gourmet fire-grilled craft burgers, thick golden fries, and artisanal hand-spun milkshakes.", logoUrl: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400&auto=format&fit=crop&q=80", isActive: true, ownerId: "u-2" },
  { id: "r-2", name: "Sushi Master", description: "Premium fresh sushi rolls, authentic master-crafted sashimi, and piping-hot custom bowls of ramen.", logoUrl: "https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=400&auto=format&fit=crop&q=80", isActive: true, ownerId: "u-4" },
  { id: "r-3", name: "Pizza Palace", description: "Traditional stone-baked wood-fired Neapolitan pizzas, freshly stuffed calzones, and rich pastas.", logoUrl: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=400&auto=format&fit=crop&q=80", isActive: true, ownerId: "u-5" }
];

const categories = [
  { id: "c-1", restaurantId: "r-1", name: "Popular Burgers" },
  { id: "c-2", restaurantId: "r-1", name: "Sizzling Sides" },
  { id: "c-3", restaurantId: "r-1", name: "Cold Beverages" },
  { id: "c-4", restaurantId: "r-2", name: "Sushi Rolls" },
  { id: "c-5", restaurantId: "r-2", name: "Signature Bowls" },
  { id: "c-6", restaurantId: "r-3", name: "Classic Pizzas" },
  { id: "c-7", restaurantId: "r-3", name: "Appetizers" }
];

const menuItems = [
  { id: "m-1", categoryId: "c-1", name: "The Classic Cheeseburger", description: "Premium Angus beef patty, cheddar cheese, crisp lettuce, vine-ripened tomatoes, and house bistro sauce.", price: 12.99, imageUrl: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400&auto=format&fit=crop&q=80", isAvailable: true },
  { id: "m-2", categoryId: "c-1", name: "Smokey BBQ Bacon Burger", description: "Double patty, crispy smoked bacon, sharp cheddar, caramelised onions, and tangy hickory barbecue sauce.", price: 15.49, imageUrl: "https://images.unsplash.com/photo-1553979459-d2229ba7433b?w=400&auto=format&fit=crop&q=80", isAvailable: true },
  { id: "m-3", categoryId: "c-2", name: "Crispy Garlic Truffle Fries", description: "Hand-cut Idaho potatoes tossed in premium truffle oil, freshly grated parmesan cheese, and parsley.", price: 6.99, imageUrl: "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=400&auto=format&fit=crop&q=80", isAvailable: true },
  { id: "m-4", categoryId: "c-3", name: "Salted Caramel Shake", description: "Artisanal vanilla bean ice cream blended with homemade sea salted caramel drizzle and whipped cream.", price: 5.99, imageUrl: "https://images.unsplash.com/photo-1572490122747-3968b75cc699?w=400&auto=format&fit=crop&q=80", isAvailable: true },
  { id: "m-5", categoryId: "c-4", name: "Spicy Tuna Roll", description: "Fresh yellowfin tuna, spicy mayo sauce, cucumber, green onion, and toasted sesame wrap.", price: 13.99, imageUrl: "https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=400&auto=format&fit=crop&q=80", isAvailable: true },
  { id: "m-6", categoryId: "c-4", name: "Dragon Tempura Roll", description: "Crispy shrimp tempura, cucumber inside, topped with fresh avocado, premium unagi eel, and savory unagi sauce.", price: 16.99, imageUrl: "https://images.unsplash.com/photo-1611143669185-af224c5e3252?w=400&auto=format&fit=crop&q=80", isAvailable: true },
  { id: "m-7", categoryId: "c-5", name: "Tonkotsu Master Ramen", description: "Rich pork bone broth simmered for 24 hours, custom wheat noodles, pork chashu, soft nitamago egg, and bamboo shoots.", price: 14.99, imageUrl: "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=400&auto=format&fit=crop&q=80", isAvailable: true },
  { id: "m-8", categoryId: "c-6", name: "Margherita Semplice", description: "San Marzano tomatoes, fresh buffalo mozzarella, fragrant sweet basil, and a generous drizzle of extra virgin olive oil.", price: 11.99, imageUrl: "https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=400&auto=format&fit=crop&q=80", isAvailable: true },
  { id: "m-9", categoryId: "c-6", name: "Spicy Diavola Pizza", description: "Fiery Calabrian salami, pepperoni, fresh mozzarella, tomato sauce, and homemade chili-infused honey.", price: 14.99, imageUrl: "https://images.unsplash.com/photo-1534308983496-4fabb1a015ee?w=400&auto=format&fit=crop&q=80", isAvailable: true },
  { id: "m-10", categoryId: "c-7", name: "Wood-Fired Garlic Knots", description: "Freshly baked dough knots brushed with sweet garlic butter, garden herbs, and served with rich warm marinara dipping sauce.", price: 5.49, imageUrl: "https://images.unsplash.com/photo-1544982503-9f984c14501a?w=400&auto=format&fit=crop&q=80", isAvailable: true }
];

const orders: any[] = [
  {
    id: "o-1",
    restaurantId: "r-1",
    restaurantName: "Burger Bistro",
    customerId: "u-1",
    customerName: "Alex Customer",
    status: "DELIVERED",
    totalAmount: 35.47,
    deliveryAddress: "123 Main St, New York, NY 10001",
    createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    items: [
      { id: "oi-1", name: "The Classic Cheeseburger", quantity: 2, unitPrice: 12.99, notes: "No onions please" },
      { id: "oi-2", name: "Crispy Garlic Truffle Fries", quantity: 1, unitPrice: 6.99, notes: "" }
    ]
  }
];

const notifications: any[] = [
  { id: "n-1", userId: "u-1", title: "Welcome to QuickBite!", message: "Explore local craft food from top professional chefs near you.", isRead: false, createdAt: new Date().toISOString() }
];

const reviews: any[] = [];
const changeRequests: any[] = [
  {
    id: "mcr-1",
    restaurantId: "r-1",
    restaurantName: "Burger Bistro",
    requesterId: "u-2",
    requesterName: "Chef Mario (Bistro)",
    action: "CREATE",
    itemType: "ITEM",
    categoryId: "c-1",
    itemData: {
      categoryId: "c-1",
      name: "Truffle Bacon Double",
      description: "Two premium beef patties, heavy crispy bacon, melted Swiss, and shaved black truffle oil.",
      price: 18.99,
      imageUrl: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400&auto=format&fit=crop&q=80",
      isAvailable: true
    },
    status: "PENDING",
    createdAt: new Date().toISOString()
  }
];

let platformSettings = {
  id: "settings-1",
  deliveryBaseRate: 2.50,
  platformCommissionRate: 12.0,
  taxRate: 5.0,
  allowGuestCheckouts: true,
  maintenanceMode: false
};

// Helper to authenticate session token
const authenticate = (req: any, res: any, next: any) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: "Missing or invalid token" });
  }
  const token = authHeader.split(' ')[1];
  const user = sessions[token];
  if (!user) {
    return res.status(401).json({ error: "Invalid session token" });
  }
  req.user = user;
  next();
};

async function startServer() {
  const app = express();
  app.use(express.json());
  const PORT = 3000;

  // ---------------- AUTH API ----------------
  app.post("/api/auth/register", (req, res) => {
    const { name, email, password, phone, role } = req.body;
    if (!name || !email || !password || !phone) {
      return res.status(400).json({ error: "All fields are required" });
    }
    const emailLower = email.toLowerCase().trim();
    if (users.find(u => u.email.toLowerCase() === emailLower)) {
      return res.status(400).json({ error: "Email is already registered" });
    }
    const newUser = {
      id: `u-${users.length + 1}`,
      name,
      email: emailLower,
      phone,
      role: role || "CUSTOMER",
      isActive: true,
      createdAt: new Date().toISOString()
    };
    users.push(newUser);
    userPasswords[emailLower] = password;
    const token = `mock-token-${newUser.id}`;
    sessions[token] = newUser;
    res.status(201).json({ token, user: newUser });
  });

  app.post("/api/auth/login", (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required" });
    }
    const emailLower = email.toLowerCase().trim();
    const user = users.find(u => u.email.toLowerCase() === emailLower);
    if (!user || userPasswords[emailLower] !== password) {
      return res.status(400).json({ error: "Invalid email or password" });
    }
    const token = `mock-token-${user.id}`;
    sessions[token] = user;
    res.json({ token, user });
  });

  // ---------------- RESTAURANTS API ----------------
  app.get("/api/restaurants", (req, res) => {
    res.json(restaurants);
  });

  app.get("/api/restaurants/:id/menu", (req, res) => {
    const restId = req.params.id;
    const rest = restaurants.find(r => r.id === restId);
    if (!rest) return res.status(404).json({ error: "Restaurant not found" });

    const restCats = categories.filter(c => c.restaurantId === restId);
    const catIds = restCats.map(c => c.id);
    const restItems = menuItems.filter(item => catIds.includes(item.categoryId));

    res.json({
      restaurant: rest,
      categories: restCats,
      items: restItems,
      rating: 4.5
    });
  });

  // Create restaurant category
  app.post("/api/restaurants/:id/categories", authenticate, (req, res) => {
    const restId = req.params.id;
    const { name } = req.body;
    if (!name) return res.status(400).json({ error: "Category name is required" });
    const newCat = {
      id: `c-${categories.length + 1}`,
      restaurantId: restId,
      name
    };
    categories.push(newCat);
    res.status(201).json(newCat);
  });

  // Create menu item
  app.post("/api/restaurants/:id/items", authenticate, (req, res) => {
    const { categoryId, name, description, price, imageUrl, isAvailable } = req.body;
    if (!categoryId || !name || price === undefined) {
      return res.status(400).json({ error: "Category, Name, and Price are required" });
    }
    const newItem = {
      id: `m-${menuItems.length + 1}`,
      categoryId,
      name,
      description: description || "",
      price: parseFloat(price) || 0.0,
      imageUrl: imageUrl || "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&auto=format&fit=crop&q=80",
      isAvailable: isAvailable !== false
    };
    menuItems.push(newItem);
    res.status(201).json(newItem);
  });

  // Update menu item
  app.put("/api/restaurants/:id/items/:itemId", authenticate, (req, res) => {
    const itemId = req.params.itemId;
    const idx = menuItems.findIndex(m => m.id === itemId);
    if (idx === -1) return res.status(404).json({ error: "Menu item not found" });

    const { categoryId, name, description, price, imageUrl, isAvailable } = req.body;
    menuItems[idx] = {
      ...menuItems[idx],
      categoryId: categoryId || menuItems[idx].categoryId,
      name: name || menuItems[idx].name,
      description: description !== undefined ? description : menuItems[idx].description,
      price: price !== undefined ? parseFloat(price) : menuItems[idx].price,
      imageUrl: imageUrl !== undefined ? imageUrl : menuItems[idx].imageUrl,
      isAvailable: isAvailable !== undefined ? isAvailable : menuItems[idx].isAvailable
    };
    res.json(menuItems[idx]);
  });

  // Delete menu item
  app.delete("/api/restaurants/:id/items/:itemId", authenticate, (req, res) => {
    const itemId = req.params.itemId;
    const idx = menuItems.findIndex(m => m.id === itemId);
    if (idx === -1) return res.status(404).json({ error: "Menu item not found" });
    menuItems.splice(idx, 1);
    res.json({ success: true });
  });

  // ---------------- ORDERS API ----------------
  app.post("/api/orders", authenticate, (req: any, res) => {
    const { restaurantId, items, totalAmount, deliveryAddress } = req.body;
    if (!restaurantId || !items || !totalAmount || !deliveryAddress) {
      return res.status(400).json({ error: "All checkout fields are required" });
    }
    const rest = restaurants.find(r => r.id === restaurantId);
    const newOrder = {
      id: `o-${orders.length + 1}`,
      restaurantId,
      restaurantName: rest ? rest.name : "QuickBite Restaurant",
      customerId: req.user.id,
      customerName: req.user.name,
      status: "PLACED",
      totalAmount: parseFloat(totalAmount),
      deliveryAddress,
      createdAt: new Date().toISOString(),
      items: items.map((it: any, i: number) => ({
        id: `oi-${orders.length + 1}-${i}`,
        name: it.item.name,
        quantity: it.quantity,
        unitPrice: it.item.price,
        notes: it.notes || ""
      }))
    };
    orders.push(newOrder);

    // Create tracking notification for customer
    notifications.push({
      id: `n-${notifications.length + 1}`,
      userId: req.user.id,
      title: "Order Placed Successfully!",
      message: `Your order from ${newOrder.restaurantName} is placed and awaiting restaurant confirmation.`,
      isRead: false,
      createdAt: new Date().toISOString()
    });

    res.status(201).json(newOrder);
  });

  app.get("/api/orders/customer/:userId", authenticate, (req, res) => {
    const custOrders = orders.filter(o => o.customerId === req.params.userId);
    res.json(custOrders);
  });

  app.get("/api/orders/restaurant/:restaurantId", authenticate, (req, res) => {
    const restOrders = orders.filter(o => o.restaurantId === req.params.restaurantId);
    res.json(restOrders);
  });

  app.get("/api/orders/admin", authenticate, (req, res) => {
    res.json(orders);
  });

  app.patch("/api/orders/:id/status", authenticate, (req, res) => {
    const orderId = req.params.id;
    const { status } = req.body;
    const order = orders.find(o => o.id === orderId);
    if (!order) return res.status(404).json({ error: "Order not found" });

    order.status = status;

    // Create notification
    notifications.push({
      id: `n-${notifications.length + 1}`,
      userId: order.customerId,
      title: `Order Status Updated: ${status}`,
      message: `Your order from ${order.restaurantName} is now ${status.toLowerCase()}.`,
      isRead: false,
      createdAt: new Date().toISOString()
    });

    res.json(order);
  });

  app.patch("/api/orders/:id/confirm-receipt", authenticate, (req, res) => {
    const orderId = req.params.id;
    const order = orders.find(o => o.id === orderId);
    if (!order) return res.status(404).json({ error: "Order not found" });

    order.status = "DELIVERED";

    // Create notification
    notifications.push({
      id: `n-${notifications.length + 1}`,
      userId: order.customerId,
      title: "Delivery Confirmed!",
      message: `You have successfully received your order from ${order.restaurantName}.`,
      isRead: false,
      createdAt: new Date().toISOString()
    });

    res.json(order);
  });

  // ---------------- NOTIFICATIONS API ----------------
  app.get("/api/notifications/me", authenticate, (req: any, res) => {
    const userNotifs = notifications.filter(n => n.userId === req.user.id);
    res.json(userNotifs.reverse());
  });

  app.post("/api/notifications/read-all", authenticate, (req: any, res) => {
    notifications.forEach(n => {
      if (n.userId === req.user.id) n.isRead = true;
    });
    res.json({ success: true });
  });

  // ---------------- REVIEWS API ----------------
  app.post("/api/reviews", authenticate, (req: any, res) => {
    const { orderId, rating, deliveryRating, comment } = req.body;
    const order = orders.find(o => o.id === orderId);
    if (!order) return res.status(404).json({ error: "Order not found" });

    const newReview = {
      id: `rv-${reviews.length + 1}`,
      orderId,
      restaurantId: order.restaurantId,
      customerId: req.user.id,
      customerName: req.user.name,
      rating: parseFloat(rating) || 5,
      deliveryRating: parseFloat(deliveryRating) || 5,
      comment: comment || "",
      createdAt: new Date().toISOString()
    };
    reviews.push(newReview);
    res.status(201).json(newReview);
  });

  app.get("/api/reviews", (req, res) => {
    res.json(reviews);
  });

  app.get("/api/restaurants/:id/reviews", (req, res) => {
    const restReviews = reviews.filter(r => r.restaurantId === req.params.id);
    res.json(restReviews);
  });

  // ---------------- SINGLE ORDER API ----------------
  app.get("/api/orders/:id", authenticate, (req: any, res) => {
    const orderId = req.params.id;
    const order = orders.find(o => o.id === orderId);
    if (!order) return res.status(404).json({ error: "Order not found" });
    res.json(order);
  });

  // ---------------- PAYMENTS API ----------------
  app.post("/api/payments/mock", authenticate, (req: any, res) => {
    const { orderId, method, paymentMethod } = req.body;
    const pMethod = method || paymentMethod || "Credit Card";
    if (!orderId) {
      return res.status(400).json({ error: "Order ID is required" });
    }
    const order = orders.find(o => o.id === orderId);
    if (!order) {
      return res.status(404).json({ error: "Order not found" });
    }

    order.status = "CONFIRMED";
    order.paymentStatus = "SUCCESS";

    const payment = {
      id: `pay-${Math.floor(Math.random() * 9000) + 1000}`,
      orderId,
      method: pMethod,
      status: "SUCCESS",
      amount: order.totalAmount,
      paidAt: new Date().toISOString()
    };

    notifications.push({
      id: `n-${notifications.length + 1}`,
      userId: order.customerId,
      title: "Payment Confirmed!",
      message: `Your payment of $${order.totalAmount.toFixed(2)} for order from ${order.restaurantName} is successful.`,
      isRead: false,
      createdAt: new Date().toISOString()
    });

    res.json({
      success: true,
      payment,
      order
    });
  });

  // ---------------- RESTAURANT SALES REPORT API ----------------
  app.get("/api/restaurant/:restaurantId/reports/sales", authenticate, (req: any, res) => {
    const restId = req.params.restaurantId;
    const restOrders = orders.filter(o => o.restaurantId === restId);
    const deliveredOrders = restOrders.filter(o => o.status === "DELIVERED");
    
    const totalSales = deliveredOrders.reduce((sum, o) => sum + o.totalAmount, 0);
    const orderCount = restOrders.length;
    
    const salesByDate = [
      { date: "Mon", amount: 120 },
      { date: "Tue", amount: 150 },
      { date: "Wed", amount: 180 },
      { date: "Thu", amount: deliveredOrders.length > 0 ? totalSales : 90 },
      { date: "Fri", amount: 220 },
      { date: "Sat", amount: 310 },
      { date: "Sun", amount: 250 }
    ];
    
    const popularItems = [
      { name: "The Classic Cheeseburger", salesCount: 15 },
      { name: "Crispy Garlic Truffle Fries", salesCount: 12 },
      { name: "Margherita Semplice", salesCount: 8 }
    ];

    res.json({
      totalSales,
      orderCount,
      salesByDate,
      popularItems
    });
  });

  // ---------------- MENU ITEMS AND CHANGE REQUESTS API ----------------
  app.post("/api/menu-items", authenticate, (req: any, res) => {
    const { categoryId, name, description, price, imageUrl, isAvailable } = req.body;
    if (!categoryId || !name || price === undefined) {
      return res.status(400).json({ error: "Category, Name, and Price are required" });
    }
    
    const cat = categories.find(c => c.id === categoryId);
    if (!cat) return res.status(404).json({ error: "Category not found" });
    const rest = restaurants.find(r => r.id === cat.restaurantId);
    if (!rest) return res.status(404).json({ error: "Restaurant not found" });

    const newRequest = {
      id: `mcr-${changeRequests.length + 1}`,
      restaurantId: rest.id,
      restaurantName: rest.name,
      requesterId: req.user.id,
      requesterName: req.user.name,
      action: "CREATE",
      itemType: "ITEM",
      categoryId: categoryId,
      itemData: {
        categoryId,
        name,
        description: description || "",
        price: parseFloat(price) || 0,
        imageUrl: imageUrl || "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&auto=format&fit=crop&q=80",
        isAvailable: isAvailable !== false
      },
      status: "PENDING",
      createdAt: new Date().toISOString()
    };
    changeRequests.push(newRequest);

    notifications.push({
      id: `n-${notifications.length + 1}`,
      userId: "u-3",
      title: "New Change Request",
      message: `New menu item request for "${name}" at "${rest.name}" is pending approval.`,
      isRead: false,
      createdAt: new Date().toISOString()
    });

    res.status(201).json({
      pendingApproval: true,
      message: `Menu change request for "${name}" submitted for approval.`,
      request: newRequest
    });
  });

  app.put("/api/menu-items/:itemId", authenticate, (req: any, res) => {
    const itemId = req.params.itemId;
    const item = menuItems.find(i => i.id === itemId);
    if (!item) return res.status(404).json({ error: "Menu item not found" });

    const { categoryId, name, description, price, imageUrl, isAvailable } = req.body;
    const targetCatId = categoryId || item.categoryId;
    const cat = categories.find(c => c.id === targetCatId);
    if (!cat) return res.status(404).json({ error: "Category not found" });
    const rest = restaurants.find(r => r.id === cat.restaurantId);
    if (!rest) return res.status(404).json({ error: "Restaurant not found" });

    const newRequest = {
      id: `mcr-${changeRequests.length + 1}`,
      restaurantId: rest.id,
      restaurantName: rest.name,
      requesterId: req.user.id,
      requesterName: req.user.name,
      action: "UPDATE",
      itemType: "ITEM",
      itemId: itemId,
      categoryId: targetCatId,
      itemData: {
        categoryId: targetCatId,
        name: name || item.name,
        description: description !== undefined ? description : item.description,
        price: price !== undefined ? parseFloat(price) : item.price,
        imageUrl: imageUrl !== undefined ? imageUrl : item.imageUrl,
        isAvailable: isAvailable !== undefined ? isAvailable : item.isAvailable
      },
      status: "PENDING",
      createdAt: new Date().toISOString()
    };
    changeRequests.push(newRequest);

    notifications.push({
      id: `n-${notifications.length + 1}`,
      userId: "u-3",
      title: "Menu Update Request",
      message: `Menu update request for "${item.name}" at "${rest.name}" is pending approval.`,
      isRead: false,
      createdAt: new Date().toISOString()
    });

    res.json({
      pendingApproval: true,
      message: `Update request for "${item.name}" submitted for approval.`,
      request: newRequest
    });
  });

  app.delete("/api/menu-items/:itemId", authenticate, (req: any, res) => {
    const itemId = req.params.itemId;
    const item = menuItems.find(i => i.id === itemId);
    if (!item) return res.status(404).json({ error: "Menu item not found" });

    const cat = categories.find(c => c.id === item.categoryId);
    if (!cat) return res.status(404).json({ error: "Category not found" });
    const rest = restaurants.find(r => r.id === cat.restaurantId);
    if (!rest) return res.status(404).json({ error: "Restaurant not found" });

    const newRequest = {
      id: `mcr-${changeRequests.length + 1}`,
      restaurantId: rest.id,
      restaurantName: rest.name,
      requesterId: req.user.id,
      requesterName: req.user.name,
      action: "DELETE",
      itemType: "ITEM",
      itemId: itemId,
      categoryId: item.categoryId,
      itemData: {
        name: item.name
      },
      status: "PENDING",
      createdAt: new Date().toISOString()
    };
    changeRequests.push(newRequest);

    notifications.push({
      id: `n-${notifications.length + 1}`,
      userId: "u-3",
      title: "Menu Item Deletion Request",
      message: `Deletion request for "${item.name}" at "${rest.name}" is pending approval.`,
      isRead: false,
      createdAt: new Date().toISOString()
    });

    res.json({
      pendingApproval: true,
      message: `Deletion request for "${item.name}" submitted for approval.`,
      request: newRequest
    });
  });

  app.get("/api/menu-change-requests", authenticate, (req: any, res) => {
    if (req.user.role === "ADMIN") {
      res.json(changeRequests);
    } else {
      const ownedRests = restaurants.filter(r => r.ownerId === req.user.id).map(r => r.id);
      const filtered = changeRequests.filter(cr => ownedRests.includes(cr.restaurantId));
      res.json(filtered);
    }
  });

  app.post("/api/menu-change-requests/:id/approve", authenticate, (req: any, res) => {
    if (req.user.role !== "ADMIN") {
      return res.status(403).json({ error: "Only admins can approve requests" });
    }
    const { id } = req.params;
    const { reviewComment } = req.body;
    const changeReq = changeRequests.find(r => r.id === id);
    if (!changeReq) return res.status(404).json({ error: "Change request not found" });

    changeReq.status = "APPROVED";
    changeReq.reviewComment = reviewComment || "Approved by Administrator";
    changeReq.reviewedAt = new Date().toISOString();

    if (changeReq.itemType === "ITEM") {
      if (changeReq.action === "CREATE") {
        const newItem = {
          id: changeReq.itemId || `m-${menuItems.length + 1}`,
          categoryId: changeReq.itemData.categoryId,
          name: changeReq.itemData.name,
          description: changeReq.itemData.description || "",
          price: changeReq.itemData.price || 0.0,
          imageUrl: changeReq.itemData.imageUrl || "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&auto=format&fit=crop&q=80",
          isAvailable: changeReq.itemData.isAvailable !== false
        };
        menuItems.push(newItem);
      } else if (changeReq.action === "UPDATE") {
        const idx = menuItems.findIndex(item => item.id === changeReq.itemId);
        if (idx !== -1) {
          menuItems[idx] = {
            ...menuItems[idx],
            categoryId: changeReq.itemData.categoryId || menuItems[idx].categoryId,
            name: changeReq.itemData.name || menuItems[idx].name,
            description: changeReq.itemData.description !== undefined ? changeReq.itemData.description : menuItems[idx].description,
            price: changeReq.itemData.price !== undefined ? changeReq.itemData.price : menuItems[idx].price,
            imageUrl: changeReq.itemData.imageUrl !== undefined ? changeReq.itemData.imageUrl : menuItems[idx].imageUrl,
            isAvailable: changeReq.itemData.isAvailable !== undefined ? changeReq.itemData.isAvailable : menuItems[idx].isAvailable
          };
        }
      } else if (changeReq.action === "DELETE") {
        const idx = menuItems.findIndex(item => item.id === changeReq.itemId);
        if (idx !== -1) {
          menuItems.splice(idx, 1);
        }
      }
    } else if (changeReq.itemType === "CATEGORY") {
      if (changeReq.action === "CREATE") {
        const newCat = {
          id: changeReq.categoryId || `c-${categories.length + 1}`,
          restaurantId: changeReq.restaurantId,
          name: changeReq.itemData.name
        };
        categories.push(newCat);
      }
    }

    notifications.push({
      id: `n-${notifications.length + 1}`,
      userId: changeReq.requesterId,
      title: "Menu Change Approved",
      message: `Your request to ${changeReq.action.toLowerCase()} ${changeReq.itemType.toLowerCase()} "${changeReq.itemData.name || 'item'}" was approved.`,
      isRead: false,
      createdAt: new Date().toISOString()
    });

    res.json(changeReq);
  });

  app.post("/api/menu-change-requests/:id/reject", authenticate, (req: any, res) => {
    if (req.user.role !== "ADMIN") {
      return res.status(403).json({ error: "Only admins can reject requests" });
    }
    const { id } = req.params;
    const { reviewComment } = req.body;
    const changeReq = changeRequests.find(r => r.id === id);
    if (!changeReq) return res.status(404).json({ error: "Change request not found" });

    changeReq.status = "REJECTED";
    changeReq.reviewComment = reviewComment || "Rejected by Administrator";
    changeReq.reviewedAt = new Date().toISOString();

    notifications.push({
      id: `n-${notifications.length + 1}`,
      userId: changeReq.requesterId,
      title: "Menu Change Rejected",
      message: `Your request to ${changeReq.action.toLowerCase()} ${changeReq.itemType.toLowerCase()} "${changeReq.itemData.name || 'item'}" was rejected. Comment: ${changeReq.reviewComment}`,
      isRead: false,
      createdAt: new Date().toISOString()
    });

    res.json(changeReq);
  });

  // ---------------- NOTIFICATION READ PATCH API ----------------
  app.patch("/api/notifications/:id/read", authenticate, (req: any, res) => {
    const notifId = req.params.id;
    const notif = notifications.find(n => n.id === notifId);
    if (!notif) return res.status(404).json({ error: "Notification not found" });
    notif.isRead = true;
    res.json(notif);
  });

  // ---------------- ADMIN API ----------------
  app.get("/api/admin/users", authenticate, (req: any, res) => {
    res.json(users);
  });

  app.patch("/api/admin/users/:id/status", authenticate, (req: any, res) => {
    const userId = req.params.id;
    const { isActive } = req.body;
    const user = users.find(u => u.id === userId);
    if (!user) return res.status(404).json({ error: "User not found" });
    user.isActive = isActive;
    res.json(user);
  });

  app.get("/api/admin/restaurants", authenticate, (req: any, res) => {
    res.json(restaurants);
  });

  app.patch("/api/admin/restaurants/:id/status", authenticate, (req: any, res) => {
    const restId = req.params.id;
    const { isActive } = req.body;
    const rest = restaurants.find(r => r.id === restId);
    if (!rest) return res.status(404).json({ error: "Restaurant not found" });
    rest.isActive = isActive;
    res.json(rest);
  });

  app.get("/api/admin/settings", authenticate, (req: any, res) => {
    res.json(platformSettings);
  });

  app.put("/api/admin/settings", authenticate, (req: any, res) => {
    platformSettings = {
      ...platformSettings,
      ...req.body
    };
    res.json(platformSettings);
  });

  app.get("/api/admin/stats", authenticate, (req: any, res) => {
    const totalRevenue = orders.filter(o => o.status === "DELIVERED").reduce((sum, o) => sum + o.totalAmount, 0);
    res.json({
      totalSales: totalRevenue,
      totalRevenue: totalRevenue,
      userCount: users.length,
      totalCustomers: users.filter(u => u.role === "CUSTOMER").length,
      restaurantCount: restaurants.length,
      totalRestaurants: restaurants.length,
      orderCount: orders.length,
      totalOrders: orders.length,
      activeCooks: 8
    });
  });

  // ---------------- VITE MIDDLEWARE ----------------
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
