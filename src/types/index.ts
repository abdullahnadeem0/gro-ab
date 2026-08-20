export type ThemeOption = 'blue-white' | 'dark' | 'light-pro' | 'green-retail' | 'purple-pro' | 'theme-blue-white' | 'theme-dark' | 'theme-light-pro' | 'theme-green-retail' | 'theme-purple-pro';
export type ThemeMode = ThemeOption;

export type ProductStatus = 'in-stock' | 'low-stock' | 'out-of-stock';

export interface Product {
  id: string;
  name: string;
  sku: string;
  barcode: string;
  categoryId: string;
  categoryName: string;
  brand: string;
  unit: string; // e.g. 'kg', 'pack', 'pcs', 'liter', 'box'
  purchasePrice: number;
  sellingPrice: number;
  discount: number; // percentage
  tax: number; // percentage
  currentStock: number;
  minStock: number;
  maxStock: number;
  supplierId: string;
  supplierName: string;
  image: string;
  description: string;
  status: ProductStatus;
  createdAt: string;
  updatedAt: string;
}

export interface Category {
  id: string;
  name: string;
  description: string;
  image: string;
  iconName?: string;
  productCount: number;
  status: 'active' | 'inactive';
  createdAt: string;
}

export interface StockHistoryEntry {
  id: string;
  productId: string;
  productName: string;
  date: string;
  transactionType: 'purchase' | 'sale' | 'adjustment' | 'return' | 'transfer';
  quantity: number;
  previousStock: number;
  newStock: number;
  note: string;
  referenceNo?: string;
}

export interface SaleItem {
  productId: string;
  productName: string;
  sku: string;
  unitPrice: number;
  quantity: number;
  discount: number;
  tax: number;
  total: number;
  image?: string;
  unit?: string;
}

export interface Sale {
  id: string;
  invoiceNo: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  items: SaleItem[];
  subtotal: number;
  discountAmount: number;
  taxAmount: number;
  grandTotal: number;
  profitAmount: number;
  paymentMethod: 'cash' | 'card' | 'bank_transfer' | 'other';
  status: 'completed' | 'refunded' | 'pending';
  date: string;
  cashierName: string;
  notes?: string;
}

export interface PurchaseItem {
  productId: string;
  productName: string;
  quantity: number;
  costPrice: number;
  total: number;
  unit?: string;
}

export interface Purchase {
  id: string;
  purchaseNo: string;
  supplierId: string;
  supplierName: string;
  items: PurchaseItem[];
  totalAmount: number;
  paidAmount: number;
  dueAmount: number;
  paymentStatus: 'paid' | 'partial' | 'due';
  status: 'received' | 'pending' | 'cancelled';
  date: string;
  notes?: string;
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  email: string;
  address: string;
  totalPurchases: number;
  totalPaid: number;
  outstandingBalance: number;
  lastPurchaseDate: string;
  createdAt: string;
  notes?: string;
}

export interface Supplier {
  id: string;
  name: string;
  company: string;
  phone: string;
  email: string;
  address: string;
  totalPurchases: number;
  amountPaid: number;
  amountDue: number;
  status: 'active' | 'inactive';
  createdAt: string;
  category?: string;
}

export interface Income {
  id: string;
  source: string;
  description: string;
  amount: number;
  category: string;
  paymentMethod: string;
  date: string;
  status: 'received' | 'pending';
  referenceNo?: string;
}

export interface Expense {
  id: string;
  category: 'Rent' | 'Electricity' | 'Internet' | 'Salaries' | 'Transport' | 'Maintenance' | 'Marketing' | 'Supplies' | 'Packaging' | 'Other';
  description: string;
  amount: number;
  paymentMethod: string;
  date: string;
  status: 'paid' | 'pending';
  referenceNo?: string;
}

export interface Transaction {
  id: string;
  type: 'sale' | 'purchase' | 'income' | 'expense' | 'refund' | 'payment';
  reference: string;
  description: string;
  amount: number;
  method: string;
  date: string;
  status: 'completed' | 'pending' | 'failed';
}

export interface Employee {
  id: string;
  name: string;
  role: 'Owner' | 'Admin' | 'Manager' | 'Cashier' | 'Inventory Manager';
  email: string;
  phone: string;
  status: 'active' | 'inactive';
  joiningDate: string;
  avatar: string;
  shift: string;
  salary: number;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  type: 'low_stock' | 'sale' | 'purchase' | 'payment' | 'expense' | 'system';
  read: boolean;
  timestamp: string;
  link?: string;
}

export interface Brand {
  id: string;
  name: string;
  description: string;
  origin: string;
  productCount: number;
  status: 'active' | 'inactive';
  createdAt: string;
}

export interface Unit {
  id: string;
  name: string;
  code: string;
  allowDecimal: boolean;
  description: string;
}

export interface ActivityLog {
  id: string;
  user: string;
  userRole: string;
  action: string;
  module: string;
  details: string;
  timestamp: string;
  status: 'success' | 'warning' | 'info' | 'error';
  ipAddress: string;
}

export interface SalesReturn {
  id: string;
  returnNo: string;
  invoiceNo: string;
  customerId: string;
  customerName: string;
  date: string;
  items: {
    productId: string;
    productName: string;
    quantity: number;
    unitPrice: number;
    total: number;
  }[];
  totalRefundAmount: number;
  reason: string;
  status: 'completed' | 'pending' | 'rejected';
  refundMethod: 'cash' | 'store_credit' | 'original_payment';
}

export interface PurchaseReturn {
  id: string;
  returnNo: string;
  purchaseNo: string;
  supplierId: string;
  supplierName: string;
  date: string;
  items: {
    productId: string;
    productName: string;
    quantity: number;
    costPrice: number;
    total: number;
  }[];
  totalDebitAmount: number;
  reason: string;
  status: 'completed' | 'pending';
}

export interface RolePermission {
  role: 'Owner' | 'Admin' | 'Manager' | 'Cashier' | 'Inventory Manager';
  description: string;
  userCount: number;
  permissions: {
    category: string;
    rights: { id: string; name: string; granted: boolean }[];
  }[];
}

export interface UserProfile {
  name: string;
  email: string;
  phone: string;
  role: string;
  avatar: string;
  joinedDate: string;
}

export interface ShopSettings {
  shopName: string;
  shopLogo: string;
  phone: string;
  email: string;
  address: string;
  currency: string;
  currencySymbol: string;
  taxRate: number;
  discountDefault: number;
  lowStockThreshold: number;
  invoicePrefix: string;
  invoiceFooterText: string;
  theme: ThemeOption;
  compactMode: boolean;
}
