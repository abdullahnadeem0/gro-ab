import React, { useState, useRef } from 'react';
import {
  FiSearch,
  FiPlus,
  FiMinus,
  FiTrash2,
  FiCheck,
  FiPrinter,
  FiUserPlus,
  FiTag,
  FiPercent,
  FiShoppingBag,
  FiCreditCard,
  FiDollarSign,
  FiSmartphone,
  FiCheckCircle,
} from 'react-icons/fi';
import { useApp } from '../context/AppContext';
import { Product, SaleItem } from '../types';
import { Modal } from '../components/common/Modal';

export const POSPage: React.FC = () => {
  const {
    products,
    categories,
    customers,
    addCustomer,
    completeSale,
    settings,
    setActiveSaleReceipt,
  } = useApp();

  // Filter & Search states
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [barcodeQuery, setBarcodeQuery] = useState('');

  // Cart State
  const [cart, setCart] = useState<SaleItem[]>([]);
  const [selectedCustomerId, setSelectedCustomerId] = useState<string>('cust-6'); // Default walk-in
  const [overallDiscountPercent, setOverallDiscountPercent] = useState<number>(0);
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'card' | 'bank_transfer' | 'other'>('cash');
  const [orderNotes, setOrderNotes] = useState('');

  // Quick Customer Add Modal State
  const [isCustomerModalOpen, setIsCustomerModalOpen] = useState(false);
  const [newCustName, setNewCustName] = useState('');
  const [newCustPhone, setNewCustPhone] = useState('');
  const [newCustEmail, setNewCustEmail] = useState('');
  const [newCustAddress, setNewCustAddress] = useState('');

  // Sale Success Modal State
  const [lastCompletedSale, setLastCompletedSale] = useState<any | null>(null);
  const [isSuccessModalOpen, setIsSuccessModalOpen] = useState(false);

  const barcodeInputRef = useRef<HTMLInputElement>(null);

  // Filter products
  const filteredProducts = products.filter((p) => {
    const matchCat = selectedCategory === 'all' || p.categoryId === selectedCategory;
    const matchSearch =
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.sku.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.barcode.includes(searchQuery);
    return matchCat && matchSearch;
  });

  // Handle barcode Enter key
  const handleBarcodeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!barcodeQuery.trim()) return;

    const matched = products.find(
      (p) => p.barcode === barcodeQuery.trim() || p.sku.toLowerCase() === barcodeQuery.trim().toLowerCase()
    );

    if (matched) {
      addToCart(matched);
      setBarcodeQuery('');
    } else {
      alert(`No product found matching barcode / SKU: "${barcodeQuery}"`);
    }
  };

  // Add product to cart
  const addToCart = (product: Product) => {
    if (product.currentStock <= 0) {
      alert(`"${product.name}" is currently OUT OF STOCK.`);
      return;
    }

    setCart((prev) => {
      const existing = prev.find((item) => item.productId === product.id);
      if (existing) {
        if (existing.quantity >= product.currentStock) {
          alert(`Cannot add more. Only ${product.currentStock} ${product.unit} available in store.`);
          return prev;
        }
        return prev.map((item) =>
          item.productId === product.id
            ? {
                ...item,
                quantity: item.quantity + 1,
                total: (item.quantity + 1) * item.unitPrice,
              }
            : item
        );
      } else {
        const newItem: SaleItem = {
          productId: product.id,
          productName: product.name,
          sku: product.sku,
          unitPrice: product.sellingPrice,
          quantity: 1,
          discount: product.discount || 0,
          tax: product.tax || 0,
          total: product.sellingPrice,
          image: product.image,
          unit: product.unit,
        };
        return [...prev, newItem];
      }
    });
  };

  const updateQuantity = (productId: string, delta: number) => {
    const prod = products.find((p) => p.id === productId);
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.productId === productId) {
            const newQty = item.quantity + delta;
            if (prod && newQty > prod.currentStock) {
              alert(`Maximum stock available is ${prod.currentStock} ${prod.unit}.`);
              return item;
            }
            if (newQty <= 0) return null;
            return {
              ...item,
              quantity: newQty,
              total: newQty * item.unitPrice,
            };
          }
          return item;
        })
        .filter(Boolean) as SaleItem[]
    );
  };

  const removeFromCart = (productId: string) => {
    setCart((prev) => prev.filter((item) => item.productId !== productId));
  };

  const clearCart = () => {
    if (cart.length === 0) return;
    if (window.confirm('Are you sure you want to clear the entire cart?')) {
      setCart([]);
      setOverallDiscountPercent(0);
    }
  };

  // Cart calculations
  const subtotal = cart.reduce((acc, item) => acc + item.total, 0);
  const discountAmount = Math.round((subtotal * overallDiscountPercent) / 100);
  const taxRate = settings.taxRate || 0;
  const taxAmount = Math.round(((subtotal - discountAmount) * taxRate) / 100);
  const grandTotal = Math.max(0, subtotal - discountAmount + taxAmount);

  // Complete Sale execution
  const handleCheckout = () => {
    if (cart.length === 0) {
      alert('Cart is empty. Please add items to checkout.');
      return;
    }

    const currentCustomer = customers.find((c) => c.id === selectedCustomerId) || customers[0] || {
      id: 'cust-walkin',
      name: 'Walk-in Customer',
      phone: '+92 300 0000000',
    };

    const saleRecord = completeSale({
      customerId: currentCustomer.id,
      customerName: currentCustomer.name,
      customerPhone: currentCustomer.phone,
      items: cart,
      subtotal,
      discountAmount,
      taxAmount,
      grandTotal,
      paymentMethod,
      notes: orderNotes,
    });

    setLastCompletedSale(saleRecord);
    setIsSuccessModalOpen(true);

    // Reset cart
    setCart([]);
    setOverallDiscountPercent(0);
    setOrderNotes('');
  };

  // Quick Customer Create
  const handleCreateCustomer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCustName.trim() || !newCustPhone.trim()) {
      alert('Please provide customer name and phone number.');
      return;
    }

    const newCust = addCustomer({
      name: newCustName,
      phone: newCustPhone,
      email: newCustEmail || `${newCustName.toLowerCase().replace(/\s+/g, '')}@customer.local`,
      address: newCustAddress || 'Local Area',
      outstandingBalance: 0,
    });

    setSelectedCustomerId(newCust.id);
    setIsCustomerModalOpen(false);
    setNewCustName('');
    setNewCustPhone('');
    setNewCustEmail('');
    setNewCustAddress('');
  };

  return (
    <div className="flex flex-col lg:flex-row gap-6 h-[calc(100vh-6.5rem)] min-h-[680px]">
      {/* LEFT SECTION: Product Catalog, Filters & Search */}
      <div className="flex-1 flex flex-col bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
        {/* Search & Barcode Bar */}
        <div className="p-4 border-b border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/70 flex flex-col sm:flex-row gap-3">
          {/* Text Search */}
          <div className="relative flex-1">
            <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-sm" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search products by title or brand..."
              className="w-full pl-9 pr-4 py-2 text-xs bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-blue-600/30 text-slate-800 dark:text-white"
            />
          </div>

          {/* Barcode Scanner Input */}
          <form onSubmit={handleBarcodeSubmit} className="relative sm:w-64">
            <input
              ref={barcodeInputRef}
              type="text"
              value={barcodeQuery}
              onChange={(e) => setBarcodeQuery(e.target.value)}
              placeholder="Scan Barcode / SKU + Enter..."
              className="w-full pl-3 pr-8 py-2 text-xs font-mono bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-blue-600/30 text-slate-800 dark:text-white"
            />
            <button
              type="submit"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-blue-600 dark:text-blue-400 hover:text-blue-700 font-bold text-xs"
              title="Add scanned item"
            >
              <FiPlus />
            </button>
          </form>
        </div>

        {/* Category Filter Pills (Horizontal Scroll) */}
        <div className="px-4 py-2.5 border-b border-slate-100 dark:border-slate-800 flex items-center gap-2 overflow-x-auto no-scrollbar bg-white dark:bg-slate-900">
          <button
            type="button"
            onClick={() => setSelectedCategory('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
              selectedCategory === 'all'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
            }`}
          >
            All Products ({products.length})
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                selectedCategory === cat.id
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        {/* Products Grid */}
        <div className="flex-1 p-4 overflow-y-auto grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-3">
          {filteredProducts.map((p) => {
            const isOutOfStock = p.currentStock <= 0;
            const isLowStock = p.currentStock <= p.minStock && !isOutOfStock;
            return (
              <div
                key={p.id}
                onClick={() => !isOutOfStock && addToCart(p)}
                className={`group relative flex flex-col justify-between p-3 rounded-xl border bg-white dark:bg-slate-850 transition-all duration-150 ${
                  isOutOfStock
                    ? 'opacity-60 cursor-not-allowed border-slate-200 dark:border-slate-800'
                    : 'cursor-pointer border-slate-200 dark:border-slate-800 hover:border-blue-500 hover:shadow-md dark:hover:border-blue-600'
                }`}
              >
                {/* Product Image & Stock Badge */}
                <div className="relative aspect-4/3 w-full mb-2.5 overflow-hidden rounded-lg bg-slate-100 dark:bg-slate-800">
                  <img
                    src={p.image}
                    alt={p.name}
                    className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-200"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute top-1.5 right-1.5">
                    <span
                      className={`px-1.5 py-0.5 rounded text-[10px] font-bold shadow-xs ${
                        isOutOfStock
                          ? 'bg-rose-600 text-white'
                          : isLowStock
                          ? 'bg-amber-500 text-white'
                          : 'bg-slate-900/80 text-white backdrop-blur-xs'
                      }`}
                    >
                      {isOutOfStock ? 'Out of Stock' : `${p.currentStock} ${p.unit}`}
                    </span>
                  </div>
                </div>

                {/* Product Info */}
                <div>
                  <h4 className="font-semibold text-xs text-slate-800 dark:text-slate-100 line-clamp-2 leading-tight">
                    {p.name}
                  </h4>
                  <p className="text-[10px] text-slate-400 font-mono mt-0.5">{p.sku}</p>
                </div>

                {/* Price & Add Button */}
                <div className="mt-2.5 pt-2 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between">
                  <span className="text-xs font-bold text-blue-600 dark:text-blue-400">
                    {settings.currencySymbol} {p.sellingPrice.toLocaleString()}
                  </span>
                  <button
                    type="button"
                    disabled={isOutOfStock}
                    className="p-1.5 bg-blue-50 dark:bg-blue-950/80 text-blue-600 dark:text-blue-400 group-hover:bg-blue-600 group-hover:text-white rounded-lg transition-colors"
                  >
                    <FiPlus className="text-xs" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* RIGHT SECTION: Cart, Customer & Checkout */}
      <div className="w-full lg:w-[420px] flex flex-col bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden shrink-0">
        {/* Cart Header & Customer Selector */}
        <div className="p-4 border-b border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/70 space-y-2.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FiShoppingBag className="text-blue-600 text-base" />
              <h3 className="font-bold text-sm text-slate-900 dark:text-white">Active Order Cart</h3>
              <span className="px-2 py-0.5 bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300 rounded-full text-[11px] font-bold">
                {cart.reduce((sum, item) => sum + item.quantity, 0)} items
              </span>
            </div>

            {cart.length > 0 && (
              <button
                type="button"
                onClick={clearCart}
                className="text-[11px] text-rose-600 hover:text-rose-700 font-semibold flex items-center gap-1"
              >
                <FiTrash2 className="text-xs" />
                <span>Clear</span>
              </button>
            )}
          </div>

          {/* Customer Selection Row */}
          <div className="flex items-center gap-2">
            <select
              value={selectedCustomerId}
              onChange={(e) => setSelectedCustomerId(e.target.value)}
              className="flex-1 px-3 py-1.5 text-xs bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-hidden text-slate-800 dark:text-white font-medium"
            >
              {customers.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.phone})
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => setIsCustomerModalOpen(true)}
              className="p-2 bg-blue-50 dark:bg-blue-950 text-blue-600 dark:text-blue-400 hover:bg-blue-600 hover:text-white rounded-xl border border-blue-200 dark:border-blue-900 transition-colors"
              title="Add New Customer"
            >
              <FiUserPlus className="text-xs" />
            </button>
          </div>
        </div>

        {/* Cart Items List */}
        <div className="flex-1 p-3 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
          {cart.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-slate-400 p-6 text-center">
              <FiShoppingBag className="text-4xl text-slate-300 dark:text-slate-600 mb-2" />
              <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">Cart is Empty</p>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Click on products on the left or scan a barcode to add items.
              </p>
            </div>
          ) : (
            cart.map((item) => (
              <div key={item.productId} className="py-2.5 flex items-center justify-between gap-2">
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-slate-800 dark:text-slate-200 truncate">
                    {item.productName}
                  </p>
                  <p className="text-[11px] text-slate-500 font-mono">
                    {settings.currencySymbol} {item.unitPrice.toLocaleString()} &times; {item.quantity} {item.unit}
                  </p>
                </div>

                {/* Quantity modifier controls */}
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => updateQuantity(item.productId, -1)}
                    className="w-6 h-6 flex items-center justify-center rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 text-xs font-bold"
                  >
                    <FiMinus />
                  </button>
                  <span className="w-6 text-center text-xs font-mono font-bold text-slate-800 dark:text-white">
                    {item.quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => updateQuantity(item.productId, 1)}
                    className="w-6 h-6 flex items-center justify-center rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 text-xs font-bold"
                  >
                    <FiPlus />
                  </button>
                </div>

                {/* Line Total & Remove */}
                <div className="text-right min-w-[70px] shrink-0">
                  <p className="text-xs font-mono font-bold text-slate-900 dark:text-white">
                    {settings.currencySymbol} {item.total.toLocaleString()}
                  </p>
                  <button
                    type="button"
                    onClick={() => removeFromCart(item.productId)}
                    className="text-[10px] text-rose-500 hover:text-rose-700"
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Bill Breakdown, Discount & Payment Buttons */}
        <div className="p-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 space-y-3 shrink-0">
          {/* Subtotal, Discount & Tax */}
          <div className="space-y-1.5 text-xs">
            <div className="flex justify-between text-slate-600 dark:text-slate-400">
              <span>Subtotal:</span>
              <span className="font-mono font-medium">
                {settings.currencySymbol} {subtotal.toLocaleString()}
              </span>
            </div>

            {/* Discount selector */}
            <div className="flex items-center justify-between text-slate-600 dark:text-slate-400">
              <span className="flex items-center gap-1">
                <FiTag className="text-slate-400 text-xs" />
                <span>Special Discount:</span>
              </span>
              <div className="flex items-center gap-1">
                {[0, 5, 10, 15].map((pct) => (
                  <button
                    key={pct}
                    type="button"
                    onClick={() => setOverallDiscountPercent(pct)}
                    className={`px-1.5 py-0.5 text-[10px] font-semibold rounded ${
                      overallDiscountPercent === pct
                        ? 'bg-blue-600 text-white'
                        : 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {pct}%
                  </button>
                ))}
              </div>
            </div>

            {discountAmount > 0 && (
              <div className="flex justify-between text-emerald-600 dark:text-emerald-400">
                <span>Discount Applied:</span>
                <span className="font-mono font-semibold">
                  - {settings.currencySymbol} {discountAmount.toLocaleString()}
                </span>
              </div>
            )}

            {taxRate > 0 && (
              <div className="flex justify-between text-slate-500">
                <span>Sales Tax ({taxRate}%):</span>
                <span className="font-mono">
                  {settings.currencySymbol} {taxAmount.toLocaleString()}
                </span>
              </div>
            )}

            {/* Grand Total */}
            <div className="flex justify-between items-center pt-2 border-t border-slate-200 dark:border-slate-800">
              <span className="text-sm font-bold text-slate-900 dark:text-white">Payable Amount:</span>
              <span className="text-xl font-black text-blue-600 dark:text-blue-400 font-mono">
                {settings.currencySymbol} {grandTotal.toLocaleString()}
              </span>
            </div>
          </div>

          {/* Payment Method Selector */}
          <div>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
              Payment Method
            </p>
            <div className="grid grid-cols-4 gap-1.5">
              {[
                { id: 'cash', label: 'Cash', icon: <FiDollarSign /> },
                { id: 'card', label: 'Card', icon: <FiCreditCard /> },
                { id: 'bank_transfer', label: 'Online', icon: <FiSmartphone /> },
                { id: 'other', label: 'Other', icon: <FiPercent /> },
              ].map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setPaymentMethod(m.id as any)}
                  className={`flex flex-col items-center justify-center p-2 rounded-xl text-xs font-semibold transition-colors border ${
                    paymentMethod === m.id
                      ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                      : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <span className="text-sm mb-0.5">{m.icon}</span>
                  <span className="text-[10px]">{m.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Complete Sale Button */}
          <button
            type="button"
            disabled={cart.length === 0}
            onClick={handleCheckout}
            className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold text-sm rounded-xl shadow-xs hover:shadow-emerald-600/20 transition-all flex items-center justify-center gap-2"
          >
            <FiCheck className="text-lg" />
            <span>Complete &amp; Print Sale ({settings.currencySymbol} {grandTotal.toLocaleString()})</span>
          </button>
        </div>
      </div>

      {/* QUICK ADD CUSTOMER MODAL */}
      <Modal
        isOpen={isCustomerModalOpen}
        onClose={() => setIsCustomerModalOpen(false)}
        title="Register New Customer"
        subtitle="Quickly add customer profile to POS records"
        size="md"
        footer={
          <>
            <button
              type="button"
              onClick={() => setIsCustomerModalOpen(false)}
              className="px-4 py-2 text-xs font-semibold text-slate-600 bg-white border border-slate-300 rounded-lg hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleCreateCustomer}
              className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700"
            >
              Save &amp; Select
            </button>
          </>
        }
      >
        <form onSubmit={handleCreateCustomer} className="space-y-3 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Customer Full Name *
            </label>
            <input
              type="text"
              required
              value={newCustName}
              onChange={(e) => setNewCustName(e.target.value)}
              placeholder="e.g. Kamran Akmal"
              className="w-full p-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Phone Number *
            </label>
            <input
              type="text"
              required
              value={newCustPhone}
              onChange={(e) => setNewCustPhone(e.target.value)}
              placeholder="+92 300 1234567"
              className="w-full p-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Email Address (Optional)
            </label>
            <input
              type="email"
              value={newCustEmail}
              onChange={(e) => setNewCustEmail(e.target.value)}
              placeholder="customer@example.com"
              className="w-full p-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Address / Area
            </label>
            <input
              type="text"
              value={newCustAddress}
              onChange={(e) => setNewCustAddress(e.target.value)}
              placeholder="House 12, Street 4, Lahore"
              className="w-full p-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
            />
          </div>
        </form>
      </Modal>

      {/* SALE SUCCESS DIALOG */}
      {isSuccessModalOpen && lastCompletedSale && (
        <Modal
          isOpen={isSuccessModalOpen}
          onClose={() => setIsSuccessModalOpen(false)}
          title="Sale Completed Successfully!"
          size="sm"
          footer={
            <>
              <button
                type="button"
                onClick={() => setIsSuccessModalOpen(false)}
                className="px-4 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50"
              >
                Start Next Sale
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsSuccessModalOpen(false);
                  setActiveSaleReceipt(lastCompletedSale);
                }}
                className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 flex items-center gap-1.5"
              >
                <FiPrinter />
                <span>Print Invoice</span>
              </button>
            </>
          }
        >
          <div className="text-center py-4 space-y-3">
            <div className="w-12 h-12 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto text-2xl">
              <FiCheckCircle />
            </div>
            <div>
              <p className="text-base font-bold text-slate-900 dark:text-white font-mono">
                {lastCompletedSale.invoiceNo}
              </p>
              <p className="text-xs text-slate-500 mt-1">
                Customer: <span className="font-semibold text-slate-700 dark:text-slate-200">{lastCompletedSale.customerName}</span>
              </p>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs">
              <div className="flex justify-between text-slate-500">
                <span>Total Amount Paid:</span>
                <span className="font-mono font-bold text-slate-900 dark:text-white">
                  {settings.currencySymbol} {lastCompletedSale.grandTotal.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between text-slate-500 mt-1">
                <span>Payment Mode:</span>
                <span className="font-semibold text-emerald-600 uppercase">{lastCompletedSale.paymentMethod}</span>
              </div>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};
