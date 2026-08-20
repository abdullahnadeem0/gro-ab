import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  Product,
  Category,
  Customer,
  Supplier,
  Sale,
  Purchase,
  Income,
  Expense,
  Transaction,
  Employee,
  NotificationItem,
  ShopSettings,
  StockHistoryEntry,
  ThemeOption,
  SaleItem,
  PurchaseItem,
  Brand,
  Unit,
  ActivityLog,
  SalesReturn,
  PurchaseReturn,
  RolePermission,
  UserProfile,
} from '../types';
import {
  initialSettings,
  initialCategories,
  initialProducts,
  initialCustomers,
  initialSuppliers,
  initialSales,
  initialPurchases,
  initialIncomes,
  initialExpenses,
  initialTransactions,
  initialEmployees,
  initialNotifications,
  initialStockHistory,
  initialBrands,
  initialUnits,
  initialSalesReturns,
  initialPurchaseReturns,
  initialActivityLogs,
  initialRolePermissions,
  initialUserProfile,
} from '../data/mockData';

interface AppContextType {
  // Theme & Settings
  theme: ThemeOption;
  setTheme: (theme: ThemeOption) => void;
  settings: ShopSettings;
  updateSettings: (newSettings: Partial<ShopSettings>) => void;
  userProfile: UserProfile;
  updateUserProfile: (profile: Partial<UserProfile>) => void;
  
  // Products
  products: Product[];
  addProduct: (productData: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>) => Product;
  updateProduct: (id: string, productData: Partial<Product>) => void;
  deleteProduct: (id: string) => void;
  adjustStock: (productId: string, adjustmentQty: number, type: 'adjustment' | 'transfer' | 'return', note: string) => void;
  quickRestock: (productId: string, restockQty: number) => void;

  // Brands & Units
  brands: Brand[];
  addBrand: (brand: Omit<Brand, 'id' | 'createdAt' | 'productCount'>) => Brand;
  updateBrand: (id: string, brandData: Partial<Brand>) => void;
  deleteBrand: (id: string) => void;
  units: Unit[];
  addUnit: (unit: Omit<Unit, 'id'>) => Unit;
  deleteUnit: (id: string) => void;

  // Categories
  categories: Category[];
  addCategory: (categoryData: Omit<Category, 'id' | 'createdAt' | 'productCount'>) => Category;
  updateCategory: (id: string, categoryData: Partial<Category>) => void;
  deleteCategory: (id: string) => void;

  // Customers
  customers: Customer[];
  addCustomer: (customerData: Omit<Customer, 'id' | 'createdAt' | 'totalPurchases' | 'totalPaid' | 'lastPurchaseDate'>) => Customer;
  updateCustomer: (id: string, customerData: Partial<Customer>) => void;
  deleteCustomer: (id: string) => void;

  // Suppliers
  suppliers: Supplier[];
  addSupplier: (supplierData: Omit<Supplier, 'id' | 'createdAt' | 'totalPurchases' | 'amountPaid'>) => Supplier;
  updateSupplier: (id: string, supplierData: Partial<Supplier>) => void;
  deleteSupplier: (id: string) => void;
  paySupplierDue: (supplierId: string, amount: number) => void;

  // Sales
  sales: Sale[];
  completeSale: (saleData: {
    customerId: string;
    customerName: string;
    customerPhone: string;
    items: SaleItem[];
    subtotal: number;
    discountAmount: number;
    taxAmount: number;
    grandTotal: number;
    paymentMethod: 'cash' | 'card' | 'bank_transfer' | 'other';
    notes?: string;
  }) => Sale;
  refundSale: (saleId: string, reason?: string) => void;
  salesReturns: SalesReturn[];
  addSalesReturn: (returnData: Omit<SalesReturn, 'id'>) => SalesReturn;

  // Purchases
  purchases: Purchase[];
  addPurchase: (purchaseData: {
    supplierId: string;
    supplierName: string;
    items: PurchaseItem[];
    totalAmount: number;
    paidAmount: number;
    notes?: string;
  }) => Purchase;
  purchaseReturns: PurchaseReturn[];
  addPurchaseReturn: (returnData: Omit<PurchaseReturn, 'id'>) => PurchaseReturn;

  // Finance
  incomes: Income[];
  addIncome: (incomeData: Omit<Income, 'id'>) => Income;
  deleteIncome: (id: string) => void;
  expenses: Expense[];
  addExpense: (expenseData: Omit<Expense, 'id'>) => Expense;
  deleteExpense: (id: string) => void;
  transactions: Transaction[];

  // Employees & Roles
  employees: Employee[];
  addEmployee: (employeeData: Omit<Employee, 'id'>) => Employee;
  updateEmployee: (id: string, employeeData: Partial<Employee>) => void;
  deleteEmployee: (id: string) => void;
  rolePermissions: RolePermission[];
  togglePermission: (roleName: string, categoryName: string, rightId: string) => void;

  // Activity Logs
  activityLogs: ActivityLog[];
  addActivityLog: (log: Omit<ActivityLog, 'id' | 'timestamp'>) => void;

  // Notifications
  notifications: NotificationItem[];
  markNotificationAsRead: (id: string) => void;
  markAllNotificationsAsRead: () => void;
  clearNotifications: () => void;

  // Stock History
  stockHistory: StockHistoryEntry[];

  // Global Search & UI
  isSearchOpen: boolean;
  setIsSearchOpen: (open: boolean) => void;
  sidebarCollapsed: boolean;
  setSidebarCollapsed: (collapsed: boolean | ((prev: boolean) => boolean)) => void;
  activeSaleReceipt: Sale | null;
  setActiveSaleReceipt: (sale: Sale | null) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Theme state
  const [theme, setThemeState] = useState<ThemeOption>(() => {
    const saved = localStorage.getItem('gm_theme');
    return (saved as ThemeOption) || 'blue-white';
  });

  // Settings state
  const [settings, setSettings] = useState<ShopSettings>(() => {
    const saved = localStorage.getItem('gm_settings');
    return saved ? JSON.parse(saved) : initialSettings;
  });

  // Products state
  const [products, setProducts] = useState<Product[]>(() => {
    const saved = localStorage.getItem('gm_products');
    return saved ? JSON.parse(saved) : initialProducts;
  });

  // Categories state
  const [categories, setCategories] = useState<Category[]>(() => {
    const saved = localStorage.getItem('gm_categories');
    return saved ? JSON.parse(saved) : initialCategories;
  });

  // Customers state
  const [customers, setCustomers] = useState<Customer[]>(() => {
    const saved = localStorage.getItem('gm_customers');
    return saved ? JSON.parse(saved) : initialCustomers;
  });

  // Suppliers state
  const [suppliers, setSuppliers] = useState<Supplier[]>(() => {
    const saved = localStorage.getItem('gm_suppliers');
    return saved ? JSON.parse(saved) : initialSuppliers;
  });

  // Sales state
  const [sales, setSales] = useState<Sale[]>(() => {
    const saved = localStorage.getItem('gm_sales');
    return saved ? JSON.parse(saved) : initialSales;
  });

  // Purchases state
  const [purchases, setPurchases] = useState<Purchase[]>(() => {
    const saved = localStorage.getItem('gm_purchases');
    return saved ? JSON.parse(saved) : initialPurchases;
  });

  // Income & Expenses
  const [incomes, setIncomes] = useState<Income[]>(() => {
    const saved = localStorage.getItem('gm_incomes');
    return saved ? JSON.parse(saved) : initialIncomes;
  });

  const [expenses, setExpenses] = useState<Expense[]>(() => {
    const saved = localStorage.getItem('gm_expenses');
    return saved ? JSON.parse(saved) : initialExpenses;
  });

  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    const saved = localStorage.getItem('gm_transactions');
    return saved ? JSON.parse(saved) : initialTransactions;
  });

  const [employees, setEmployees] = useState<Employee[]>(() => {
    const saved = localStorage.getItem('gm_employees');
    return saved ? JSON.parse(saved) : initialEmployees;
  });

  const [notifications, setNotifications] = useState<NotificationItem[]>(() => {
    const saved = localStorage.getItem('gm_notifications');
    return saved ? JSON.parse(saved) : initialNotifications;
  });

  const [stockHistory, setStockHistory] = useState<StockHistoryEntry[]>(() => {
    const saved = localStorage.getItem('gm_stock_history');
    return saved ? JSON.parse(saved) : initialStockHistory;
  });

  // Brands & Units
  const [brands, setBrands] = useState<Brand[]>(() => {
    const saved = localStorage.getItem('gm_brands');
    return saved ? JSON.parse(saved) : initialBrands;
  });

  const [units, setUnits] = useState<Unit[]>(() => {
    const saved = localStorage.getItem('gm_units');
    return saved ? JSON.parse(saved) : initialUnits;
  });

  // Returns
  const [salesReturns, setSalesReturns] = useState<SalesReturn[]>(() => {
    const saved = localStorage.getItem('gm_sales_returns');
    return saved ? JSON.parse(saved) : initialSalesReturns;
  });

  const [purchaseReturns, setPurchaseReturns] = useState<PurchaseReturn[]>(() => {
    const saved = localStorage.getItem('gm_purchase_returns');
    return saved ? JSON.parse(saved) : initialPurchaseReturns;
  });

  // Activity Logs & Roles
  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>(() => {
    const saved = localStorage.getItem('gm_activity_logs');
    return saved ? JSON.parse(saved) : initialActivityLogs;
  });

  const [rolePermissions, setRolePermissions] = useState<RolePermission[]>(() => {
    const saved = localStorage.getItem('gm_role_permissions');
    return saved ? JSON.parse(saved) : initialRolePermissions;
  });

  const [userProfile, setUserProfile] = useState<UserProfile>(() => {
    const saved = localStorage.getItem('gm_user_profile');
    return saved ? JSON.parse(saved) : initialUserProfile;
  });

  // UI States
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [activeSaleReceipt, setActiveSaleReceipt] = useState<Sale | null>(null);

  // Apply Theme to body
  useEffect(() => {
    document.body.className = `theme-${theme} font-sans antialiased text-slate-800 bg-slate-50 transition-colors duration-200`;
    localStorage.setItem('gm_theme', theme);
  }, [theme]);

  // Persist items
  useEffect(() => {
    localStorage.setItem('gm_settings', JSON.stringify(settings));
  }, [settings]);

  useEffect(() => {
    localStorage.setItem('gm_products', JSON.stringify(products));
  }, [products]);

  useEffect(() => {
    localStorage.setItem('gm_categories', JSON.stringify(categories));
  }, [categories]);

  useEffect(() => {
    localStorage.setItem('gm_customers', JSON.stringify(customers));
  }, [customers]);

  useEffect(() => {
    localStorage.setItem('gm_suppliers', JSON.stringify(suppliers));
  }, [suppliers]);

  useEffect(() => {
    localStorage.setItem('gm_sales', JSON.stringify(sales));
  }, [sales]);

  useEffect(() => {
    localStorage.setItem('gm_purchases', JSON.stringify(purchases));
  }, [purchases]);

  useEffect(() => {
    localStorage.setItem('gm_incomes', JSON.stringify(incomes));
  }, [incomes]);

  useEffect(() => {
    localStorage.setItem('gm_expenses', JSON.stringify(expenses));
  }, [expenses]);

  useEffect(() => {
    localStorage.setItem('gm_transactions', JSON.stringify(transactions));
  }, [transactions]);

  useEffect(() => {
    localStorage.setItem('gm_employees', JSON.stringify(employees));
  }, [employees]);

  useEffect(() => {
    localStorage.setItem('gm_notifications', JSON.stringify(notifications));
  }, [notifications]);

  useEffect(() => {
    localStorage.setItem('gm_stock_history', JSON.stringify(stockHistory));
  }, [stockHistory]);

  useEffect(() => {
    localStorage.setItem('gm_brands', JSON.stringify(brands));
  }, [brands]);

  useEffect(() => {
    localStorage.setItem('gm_units', JSON.stringify(units));
  }, [units]);

  useEffect(() => {
    localStorage.setItem('gm_sales_returns', JSON.stringify(salesReturns));
  }, [salesReturns]);

  useEffect(() => {
    localStorage.setItem('gm_purchase_returns', JSON.stringify(purchaseReturns));
  }, [purchaseReturns]);

  useEffect(() => {
    localStorage.setItem('gm_activity_logs', JSON.stringify(activityLogs));
  }, [activityLogs]);

  useEffect(() => {
    localStorage.setItem('gm_role_permissions', JSON.stringify(rolePermissions));
  }, [rolePermissions]);

  useEffect(() => {
    localStorage.setItem('gm_user_profile', JSON.stringify(userProfile));
  }, [userProfile]);

  useEffect(() => {
    localStorage.setItem('gm_stock_history', JSON.stringify(stockHistory));
  }, [stockHistory]);

  const setTheme = (newTheme: ThemeOption) => {
    setThemeState(newTheme);
    setSettings((prev) => ({ ...prev, theme: newTheme }));
  };

  const updateSettings = (newSettings: Partial<ShopSettings>) => {
    setSettings((prev) => ({ ...prev, ...newSettings }));
  };

  // Product Actions
  const addProduct = (productData: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>): Product => {
    const newId = `prod-${Date.now()}`;
    const today = new Date().toISOString().split('T')[0];
    const status =
      productData.currentStock <= 0
        ? 'out-of-stock'
        : productData.currentStock <= productData.minStock
        ? 'low-stock'
        : 'in-stock';

    const newProduct: Product = {
      ...productData,
      id: newId,
      status,
      createdAt: today,
      updatedAt: today,
    };

    setProducts((prev) => [newProduct, ...prev]);

    // Update Category count
    setCategories((prev) =>
      prev.map((c) => (c.id === productData.categoryId ? { ...c, productCount: c.productCount + 1 } : c))
    );

    // Add stock history
    const historyEntry: StockHistoryEntry = {
      id: `stk-${Date.now()}`,
      productId: newId,
      productName: productData.name,
      date: new Date().toLocaleString(),
      transactionType: 'purchase',
      quantity: productData.currentStock,
      previousStock: 0,
      newStock: productData.currentStock,
      note: 'Initial catalog stock opening entry',
    };
    setStockHistory((prev) => [historyEntry, ...prev]);

    return newProduct;
  };

  const updateProduct = (id: string, productData: Partial<Product>) => {
    setProducts((prev) =>
      prev.map((p) => {
        if (p.id === id) {
          const updated = { ...p, ...productData, updatedAt: new Date().toISOString().split('T')[0] };
          const minS = updated.minStock ?? p.minStock;
          const currS = updated.currentStock ?? p.currentStock;
          updated.status = currS <= 0 ? 'out-of-stock' : currS <= minS ? 'low-stock' : 'in-stock';
          return updated;
        }
        return p;
      })
    );
  };

  const deleteProduct = (id: string) => {
    const prod = products.find((p) => p.id === id);
    if (prod) {
      setCategories((prev) =>
        prev.map((c) => (c.id === prod.categoryId ? { ...c, productCount: Math.max(0, c.productCount - 1) } : c))
      );
    }
    setProducts((prev) => prev.filter((p) => p.id !== id));
  };

  const adjustStock = (productId: string, adjustmentQty: number, type: 'adjustment' | 'transfer' | 'return', note: string) => {
    setProducts((prev) =>
      prev.map((p) => {
        if (p.id === productId) {
          const newQty = Math.max(0, p.currentStock + adjustmentQty);
          const status = newQty <= 0 ? 'out-of-stock' : newQty <= p.minStock ? 'low-stock' : 'in-stock';

          const historyEntry: StockHistoryEntry = {
            id: `stk-${Date.now()}`,
            productId: p.id,
            productName: p.name,
            date: new Date().toLocaleString(),
            transactionType: type,
            quantity: adjustmentQty,
            previousStock: p.currentStock,
            newStock: newQty,
            note: note || `Stock ${type}`,
          };
          setStockHistory((h) => [historyEntry, ...h]);

          return { ...p, currentStock: newQty, status };
        }
        return p;
      })
    );
  };

  const quickRestock = (productId: string, restockQty: number) => {
    adjustStock(productId, restockQty, 'adjustment', `Quick shelf restock (+${restockQty})`);
  };

  // Category Actions
  const addCategory = (categoryData: Omit<Category, 'id' | 'createdAt' | 'productCount'>): Category => {
    const newCategory: Category = {
      ...categoryData,
      id: `cat-${Date.now()}`,
      productCount: 0,
      createdAt: new Date().toISOString().split('T')[0],
    };
    setCategories((prev) => [newCategory, ...prev]);
    return newCategory;
  };

  const updateCategory = (id: string, categoryData: Partial<Category>) => {
    setCategories((prev) => prev.map((c) => (c.id === id ? { ...c, ...categoryData } : c)));
  };

  const deleteCategory = (id: string) => {
    setCategories((prev) => prev.filter((c) => c.id !== id));
  };

  // Customer Actions
  const addCustomer = (
    customerData: Omit<Customer, 'id' | 'createdAt' | 'totalPurchases' | 'totalPaid' | 'lastPurchaseDate'>
  ): Customer => {
    const newCustomer: Customer = {
      ...customerData,
      id: `cust-${Date.now()}`,
      totalPurchases: 0,
      totalPaid: 0,
      outstandingBalance: customerData.outstandingBalance || 0,
      lastPurchaseDate: new Date().toISOString().split('T')[0],
      createdAt: new Date().toISOString().split('T')[0],
    };
    setCustomers((prev) => [newCustomer, ...prev]);
    return newCustomer;
  };

  const updateCustomer = (id: string, customerData: Partial<Customer>) => {
    setCustomers((prev) => prev.map((c) => (c.id === id ? { ...c, ...customerData } : c)));
  };

  const deleteCustomer = (id: string) => {
    setCustomers((prev) => prev.filter((c) => c.id !== id));
  };

  // Supplier Actions
  const addSupplier = (supplierData: Omit<Supplier, 'id' | 'createdAt' | 'totalPurchases' | 'amountPaid'>): Supplier => {
    const newSupplier: Supplier = {
      ...supplierData,
      id: `sup-${Date.now()}`,
      totalPurchases: 0,
      amountPaid: 0,
      amountDue: supplierData.amountDue || 0,
      createdAt: new Date().toISOString().split('T')[0],
    };
    setSuppliers((prev) => [newSupplier, ...prev]);
    return newSupplier;
  };

  const updateSupplier = (id: string, supplierData: Partial<Supplier>) => {
    setSuppliers((prev) => prev.map((s) => (s.id === id ? { ...s, ...supplierData } : s)));
  };

  const deleteSupplier = (id: string) => {
    setSuppliers((prev) => prev.filter((s) => s.id !== id));
  };

  const paySupplierDue = (supplierId: string, amount: number) => {
    setSuppliers((prev) =>
      prev.map((s) => {
        if (s.id === supplierId) {
          const newDue = Math.max(0, s.amountDue - amount);
          const newPaid = s.amountPaid + amount;
          return { ...s, amountDue: newDue, amountPaid: newPaid };
        }
        return s;
      })
    );

    // Record transaction
    const txn: Transaction = {
      id: `txn-${Date.now()}`,
      type: 'payment',
      reference: `PAY-SUP-${supplierId.slice(-4)}`,
      description: `Payment to supplier payable balance`,
      amount,
      method: 'Bank Transfer',
      date: new Date().toLocaleString(),
      status: 'completed',
    };
    setTransactions((prev) => [txn, ...prev]);
  };

  // Complete Sale Action
  const completeSale = (saleData: {
    customerId: string;
    customerName: string;
    customerPhone: string;
    items: SaleItem[];
    subtotal: number;
    discountAmount: number;
    taxAmount: number;
    grandTotal: number;
    paymentMethod: 'cash' | 'card' | 'bank_transfer' | 'other';
    notes?: string;
  }): Sale => {
    const invoiceNum = `INV-${Math.floor(10000 + Math.random() * 90000)}`;
    const now = new Date();
    const dateFormatted = `${now.toISOString().split('T')[0]} ${now.toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    })}`;

    // Calculate profit
    let totalCost = 0;
    saleData.items.forEach((item) => {
      const prod = products.find((p) => p.id === item.productId);
      if (prod) {
        totalCost += prod.purchasePrice * item.quantity;
      }
    });
    const profitAmount = Math.max(0, saleData.grandTotal - totalCost);

    const newSale: Sale = {
      id: `sale-${Date.now()}`,
      invoiceNo: invoiceNum,
      customerId: saleData.customerId,
      customerName: saleData.customerName,
      customerPhone: saleData.customerPhone,
      items: saleData.items,
      subtotal: saleData.subtotal,
      discountAmount: saleData.discountAmount,
      taxAmount: saleData.taxAmount,
      grandTotal: saleData.grandTotal,
      profitAmount,
      paymentMethod: saleData.paymentMethod,
      status: 'completed',
      date: dateFormatted,
      cashierName: 'Hamza Shafiq (Active Shift)',
      notes: saleData.notes,
    };

    // 1. Deduct Stock & Record Stock History
    saleData.items.forEach((item) => {
      setProducts((prev) =>
        prev.map((p) => {
          if (p.id === item.productId) {
            const newStock = Math.max(0, p.currentStock - item.quantity);
            const status = newStock <= 0 ? 'out-of-stock' : newStock <= p.minStock ? 'low-stock' : 'in-stock';
            return { ...p, currentStock: newStock, status };
          }
          return p;
        })
      );

      const historyEntry: StockHistoryEntry = {
        id: `stk-${Date.now()}-${item.productId}`,
        productId: item.productId,
        productName: item.productName,
        date: dateFormatted,
        transactionType: 'sale',
        quantity: -item.quantity,
        previousStock: 0, // dynamic
        newStock: 0,
        note: `POS Sale invoice ${invoiceNum}`,
        referenceNo: invoiceNum,
      };
      setStockHistory((prev) => [historyEntry, ...prev]);
    });

    // 2. Add Sale record
    setSales((prev) => [newSale, ...prev]);

    // 3. Update Customer stats
    if (saleData.customerId && saleData.customerId !== 'cust-6') {
      setCustomers((prev) =>
        prev.map((c) =>
          c.id === saleData.customerId
            ? {
                ...c,
                totalPurchases: c.totalPurchases + saleData.grandTotal,
                totalPaid: c.totalPaid + saleData.grandTotal,
                lastPurchaseDate: now.toISOString().split('T')[0],
              }
            : c
        )
      );
    }

    // 4. Add Transaction
    const txn: Transaction = {
      id: `txn-${Date.now()}`,
      type: 'sale',
      reference: invoiceNum,
      description: `POS Sale - ${saleData.customerName}`,
      amount: saleData.grandTotal,
      method:
        saleData.paymentMethod === 'cash'
          ? 'Cash'
          : saleData.paymentMethod === 'card'
          ? 'Credit/Debit Card'
          : saleData.paymentMethod === 'bank_transfer'
          ? 'Bank Transfer'
          : 'Other',
      date: dateFormatted,
      status: 'completed',
    };
    setTransactions((prev) => [txn, ...prev]);

    // 5. Add Notification
    const notif: NotificationItem = {
      id: `notif-${Date.now()}`,
      title: `New Sale Invoice ${invoiceNum}`,
      message: `Sale of Rs. ${saleData.grandTotal.toLocaleString()} completed for ${saleData.customerName}.`,
      type: 'sale',
      read: false,
      timestamp: 'Just now',
      link: '/sales',
    };
    setNotifications((prev) => [notif, ...prev]);

    return newSale;
  };

  const refundSale = (saleId: string, reason?: string) => {
    const sale = sales.find((s) => s.id === saleId);
    if (!sale) return;

    // Restore stock
    sale.items.forEach((item) => {
      adjustStock(item.productId, item.quantity, 'return', `Refund return for ${sale.invoiceNo}: ${reason || 'Customer Return'}`);
    });

    // Update Sale status
    setSales((prev) => prev.map((s) => (s.id === saleId ? { ...s, status: 'refunded' } : s)));

    // Add refund transaction
    const txn: Transaction = {
      id: `txn-${Date.now()}`,
      type: 'refund',
      reference: `REF-${sale.invoiceNo}`,
      description: `Refund for ${sale.invoiceNo} (${sale.customerName})`,
      amount: sale.grandTotal,
      method: sale.paymentMethod,
      date: new Date().toLocaleString(),
      status: 'completed',
    };
    setTransactions((prev) => [txn, ...prev]);
  };

  // Add Purchase Action
  const addPurchase = (purchaseData: {
    supplierId: string;
    supplierName: string;
    items: PurchaseItem[];
    totalAmount: number;
    paidAmount: number;
    notes?: string;
  }): Purchase => {
    const purchaseNum = `PO-${Math.floor(5000 + Math.random() * 5000)}`;
    const today = new Date().toISOString().split('T')[0];
    const dueAmount = Math.max(0, purchaseData.totalAmount - purchaseData.paidAmount);
    const paymentStatus = dueAmount === 0 ? 'paid' : purchaseData.paidAmount > 0 ? 'partial' : 'due';

    const newPurchase: Purchase = {
      id: `pur-${Date.now()}`,
      purchaseNo: purchaseNum,
      supplierId: purchaseData.supplierId,
      supplierName: purchaseData.supplierName,
      items: purchaseData.items,
      totalAmount: purchaseData.totalAmount,
      paidAmount: purchaseData.paidAmount,
      dueAmount,
      paymentStatus,
      status: 'received',
      date: today,
      notes: purchaseData.notes,
    };

    // 1. Add Stock & record history
    purchaseData.items.forEach((item) => {
      setProducts((prev) =>
        prev.map((p) => {
          if (p.id === item.productId) {
            const newStock = p.currentStock + item.quantity;
            const status = newStock <= 0 ? 'out-of-stock' : newStock <= p.minStock ? 'low-stock' : 'in-stock';
            return { ...p, currentStock: newStock, status, purchasePrice: item.costPrice || p.purchasePrice };
          }
          return p;
        })
      );

      const historyEntry: StockHistoryEntry = {
        id: `stk-${Date.now()}-${item.productId}`,
        productId: item.productId,
        productName: item.productName,
        date: new Date().toLocaleString(),
        transactionType: 'purchase',
        quantity: item.quantity,
        previousStock: 0,
        newStock: 0,
        note: `Purchase Order receive ${purchaseNum}`,
        referenceNo: purchaseNum,
      };
      setStockHistory((prev) => [historyEntry, ...prev]);
    });

    // 2. Add Purchase
    setPurchases((prev) => [newPurchase, ...prev]);

    // 3. Update Supplier balance
    setSuppliers((prev) =>
      prev.map((s) =>
        s.id === purchaseData.supplierId
          ? {
              ...s,
              totalPurchases: s.totalPurchases + purchaseData.totalAmount,
              amountPaid: s.amountPaid + purchaseData.paidAmount,
              amountDue: s.amountDue + dueAmount,
            }
          : s
      )
    );

    // 4. Record Transaction if paid
    if (purchaseData.paidAmount > 0) {
      const txn: Transaction = {
        id: `txn-${Date.now()}`,
        type: 'purchase',
        reference: purchaseNum,
        description: `Purchase Payment to ${purchaseData.supplierName}`,
        amount: purchaseData.paidAmount,
        method: 'Bank Transfer',
        date: new Date().toLocaleString(),
        status: 'completed',
      };
      setTransactions((prev) => [txn, ...prev]);
    }

    return newPurchase;
  };

  // Income Actions
  const addIncome = (incomeData: Omit<Income, 'id'>): Income => {
    const newIncome: Income = {
      ...incomeData,
      id: `inc-${Date.now()}`,
    };
    setIncomes((prev) => [newIncome, ...prev]);

    const txn: Transaction = {
      id: `txn-${Date.now()}`,
      type: 'income',
      reference: incomeData.referenceNo || `INC-${Date.now().toString().slice(-4)}`,
      description: incomeData.description,
      amount: incomeData.amount,
      method: incomeData.paymentMethod,
      date: incomeData.date,
      status: 'completed',
    };
    setTransactions((prev) => [txn, ...prev]);

    return newIncome;
  };

  const deleteIncome = (id: string) => {
    setIncomes((prev) => prev.filter((i) => i.id !== id));
  };

  // Expense Actions
  const addExpense = (expenseData: Omit<Expense, 'id'>): Expense => {
    const newExpense: Expense = {
      ...expenseData,
      id: `exp-${Date.now()}`,
    };
    setExpenses((prev) => [newExpense, ...prev]);

    const txn: Transaction = {
      id: `txn-${Date.now()}`,
      type: 'expense',
      reference: expenseData.referenceNo || `EXP-${Date.now().toString().slice(-4)}`,
      description: expenseData.description,
      amount: expenseData.amount,
      method: expenseData.paymentMethod,
      date: expenseData.date,
      status: 'completed',
    };
    setTransactions((prev) => [txn, ...prev]);

    return newExpense;
  };

  const deleteExpense = (id: string) => {
    setExpenses((prev) => prev.filter((e) => e.id !== id));
  };

  // Employee Actions
  const addEmployee = (employeeData: Omit<Employee, 'id'>): Employee => {
    const newEmp: Employee = {
      ...employeeData,
      id: `emp-${Date.now()}`,
    };
    setEmployees((prev) => [newEmp, ...prev]);
    return newEmp;
  };

  const updateEmployee = (id: string, employeeData: Partial<Employee>) => {
    setEmployees((prev) => prev.map((e) => (e.id === id ? { ...e, ...employeeData } : e)));
  };

  const deleteEmployee = (id: string) => {
    setEmployees((prev) => prev.filter((e) => e.id !== id));
  };

  // Notification Actions
  const markNotificationAsRead = (id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  };

  const markAllNotificationsAsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const clearNotifications = () => {
    setNotifications([]);
  };

  // Brand Actions
  const addBrand = (brandData: Omit<Brand, 'id' | 'createdAt' | 'productCount'>): Brand => {
    const newBrand: Brand = {
      ...brandData,
      id: `br-${Date.now()}`,
      productCount: 0,
      createdAt: new Date().toISOString().split('T')[0],
    };
    setBrands((prev) => [newBrand, ...prev]);
    return newBrand;
  };

  const updateBrand = (id: string, brandData: Partial<Brand>) => {
    setBrands((prev) => prev.map((b) => (b.id === id ? { ...b, ...brandData } : b)));
  };

  const deleteBrand = (id: string) => {
    setBrands((prev) => prev.filter((b) => b.id !== id));
  };

  // Unit Actions
  const addUnit = (unitData: Omit<Unit, 'id'>): Unit => {
    const newUnit: Unit = {
      ...unitData,
      id: `un-${Date.now()}`,
    };
    setUnits((prev) => [...prev, newUnit]);
    return newUnit;
  };

  const deleteUnit = (id: string) => {
    setUnits((prev) => prev.filter((u) => u.id !== id));
  };

  // Sales Returns
  const addSalesReturn = (returnData: Omit<SalesReturn, 'id'>): SalesReturn => {
    const newReturn: SalesReturn = {
      ...returnData,
      id: `ret-${Date.now()}`,
    };
    setSalesReturns((prev) => [newReturn, ...prev]);

    // Update product stock back
    returnData.items.forEach((item) => {
      adjustStock(item.productId, item.quantity, 'return', `Sales Return ${returnData.returnNo} for ${returnData.customerName}`);
    });

    // Record refund transaction
    const txn: Transaction = {
      id: `txn-${Date.now()}`,
      type: 'refund',
      reference: returnData.returnNo,
      description: `Sales Refund for ${returnData.customerName} (${returnData.reason})`,
      amount: returnData.totalRefundAmount,
      method: returnData.refundMethod === 'cash' ? 'Cash' : 'Store Credit',
      date: returnData.date,
      status: 'completed',
    };
    setTransactions((prev) => [txn, ...prev]);

    return newReturn;
  };

  // Purchase Returns
  const addPurchaseReturn = (returnData: Omit<PurchaseReturn, 'id'>): PurchaseReturn => {
    const newReturn: PurchaseReturn = {
      ...returnData,
      id: `pret-${Date.now()}`,
    };
    setPurchaseReturns((prev) => [newReturn, ...prev]);

    // Deduct stock for returned items
    returnData.items.forEach((item) => {
      adjustStock(item.productId, -item.quantity, 'return', `Supplier Return ${returnData.returnNo} to ${returnData.supplierName}`);
    });

    return newReturn;
  };

  // Activity Log Action
  const addActivityLog = (logData: Omit<ActivityLog, 'id' | 'timestamp'>) => {
    const newLog: ActivityLog = {
      ...logData,
      id: `log-${Date.now()}`,
      timestamp: new Date().toISOString().replace('T', ' ').slice(0, 19),
    };
    setActivityLogs((prev) => [newLog, ...prev]);
  };

  // Permissions Action
  const togglePermission = (roleName: string, categoryName: string, rightId: string) => {
    setRolePermissions((prev) =>
      prev.map((role) => {
        if (role.role !== roleName) return role;
        return {
          ...role,
          permissions: role.permissions.map((cat) => {
            if (cat.category !== categoryName) return cat;
            return {
              ...cat,
              rights: cat.rights.map((r) => (r.id === rightId ? { ...r, granted: !r.granted } : r)),
            };
          }),
        };
      })
    );
  };

  // User Profile Action
  const updateUserProfile = (profileData: Partial<UserProfile>) => {
    setUserProfile((prev) => ({ ...prev, ...profileData }));
  };

  return (
    <AppContext.Provider
      value={{
        theme,
        setTheme,
        settings,
        updateSettings,
        userProfile,
        updateUserProfile,
        products,
        addProduct,
        updateProduct,
        deleteProduct,
        adjustStock,
        quickRestock,
        brands,
        addBrand,
        updateBrand,
        deleteBrand,
        units,
        addUnit,
        deleteUnit,
        categories,
        addCategory,
        updateCategory,
        deleteCategory,
        customers,
        addCustomer,
        updateCustomer,
        deleteCustomer,
        suppliers,
        addSupplier,
        updateSupplier,
        deleteSupplier,
        paySupplierDue,
        sales,
        completeSale,
        refundSale,
        salesReturns,
        addSalesReturn,
        purchases,
        addPurchase,
        purchaseReturns,
        addPurchaseReturn,
        incomes,
        addIncome,
        deleteIncome,
        expenses,
        addExpense,
        deleteExpense,
        transactions,
        employees,
        addEmployee,
        updateEmployee,
        deleteEmployee,
        rolePermissions,
        togglePermission,
        activityLogs,
        addActivityLog,
        notifications,
        markNotificationAsRead,
        markAllNotificationsAsRead,
        clearNotifications,
        stockHistory,
        isSearchOpen,
        setIsSearchOpen,
        sidebarCollapsed,
        setSidebarCollapsed,
        activeSaleReceipt,
        setActiveSaleReceipt,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
