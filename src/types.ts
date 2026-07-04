/**
 * QuickBite Shared Type Declarations
 */

export enum UserRole {
  CUSTOMER = 'CUSTOMER',
  RESTAURANT_MANAGER = 'RESTAURANT_MANAGER',
  ADMIN = 'ADMIN'
}

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  isActive: boolean;
  createdAt: string;
}

export interface Restaurant {
  id: string;
  name: string;
  description: string;
  logoUrl: string;
  isActive: boolean;
  ownerId: string;
  rating?: number;
}

export interface MenuCategory {
  id: string;
  restaurantId: string;
  name: string;
}

export interface MenuItem {
  id: string;
  categoryId: string;
  name: string;
  description: string;
  price: number;
  imageUrl: string;
  isAvailable: boolean;
}

export enum OrderStatus {
  PLACED = 'PLACED',
  CONFIRMED = 'CONFIRMED',
  PREPARING = 'PREPARING',
  READY = 'READY',
  DISPATCHED = 'DISPATCHED',
  ARRIVED = 'ARRIVED',
  DELIVERED = 'DELIVERED',
  CANCELLED = 'CANCELLED'
}

export interface OrderItem {
  id: string;
  orderId: string;
  menuItemId: string;
  name: string; // convenient cached name
  quantity: number;
  unitPrice: number;
  notes?: string;
}

export interface Order {
  id: string;
  customerId: string;
  customerName?: string;
  restaurantId: string;
  restaurantName?: string;
  status: OrderStatus;
  totalAmount: number;
  deliveryAddress: string;
  items: OrderItem[];
  createdAt: string;
  updatedAt: string;
  paymentStatus?: 'PENDING' | 'SUCCESS' | 'FAILED';
}

export interface Payment {
  id: string;
  orderId: string;
  method: string;
  status: 'PENDING' | 'SUCCESS' | 'FAILED';
  amount: number;
  paidAt: string;
}

export interface Review {
  id: string;
  orderId: string;
  customerId: string;
  customerName: string;
  restaurantId: string;
  rating: number; // 1-5
  deliveryRating?: number; // 1-5
  comment: string;
  createdAt: string;
}

export interface Notification {
  id: string;
  userId: string;
  type: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

export interface PlatformStats {
  userCount: number;
  restaurantCount: number;
  orderCount: number;
  totalSales: number;
  salesByDate: { date: string; amount: number }[];
  popularItems: { name: string; salesCount: number }[];
}

export interface MenuChangeRequest {
  id: string;
  restaurantId: string;
  restaurantName: string;
  requesterId: string;
  requesterName: string;
  action: 'CREATE' | 'UPDATE' | 'DELETE';
  itemType: 'ITEM' | 'CATEGORY';
  itemId?: string; // for update/delete
  categoryId?: string; // category association
  itemData: {
    categoryId?: string;
    name: string;
    description?: string;
    price?: number;
    imageUrl?: string;
    isAvailable?: boolean;
  };
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  createdAt: string;
  reviewedAt?: string;
  reviewComment?: string;
}

