import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import DashboardLayout from '../components/DashboardLayout';
import { useAuth } from '../context/AuthContext';
import api from '../lib/api';

const API_BASE = (import.meta.env.VITE_API_URL || 'http://localhost:3001/api').replace('/api', '');

const getImgSrc = (url) => {
  if (!url) return null;
  if (url.startsWith('/uploads')) return `${API_BASE}${url}`;
  return url;
};

const FIXED_CATEGORIES = [
  { id: 'semua', label: 'Semua Produk' },
  { id: 'Plastik', label: 'Plastik' },
  { id: 'Kertas', label: 'Kertas' },
  { id: 'Logam', label: 'Logam' },
  { id: 'Kaca', label: 'Kaca' },
  { id: 'Organik', label: 'Organik' },
  { id: 'Elektronik', label: 'Elektronik' },
  { id: 'kerajinan', label: 'Kerajinan' },
  { id: 'pupuk', label: 'Pupuk' },
  { id: 'rumah_tangga', label: 'Rumah Tangga' },
  { id: 'Lainnya', label: 'Lainnya' },
];

const Marketplace = () => {
  const { profile, refetchProfile } = useAuth();
  const [products, setProducts] = useState([]);
  const [activeCategory, setActiveCategory] = useState('semua');
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  
  // Shopping Cart State
  const [cart, setCart] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [checkoutStep, setCheckoutStep] = useState('cart'); // 'cart' | 'payment' | 'success'
  const [paymentMethod, setPaymentMethod] = useState('points'); // 'points' | 'transfer'
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [lastOrder, setLastOrder] = useState(null);

  const mockUserPoints = profile?.totalPoints || 0;

  useEffect(() => {
    api.get('/marketplace/products')
      .then(res => setProducts(res.data))
      .catch(console.error)
      .finally(() => setIsLoading(false));
  }, []);

  const filteredProducts = products.filter(p => {
    const matchesCategory = activeCategory === 'semua' || p.category === activeCategory;
    const matchesSearch = p.title.toLowerCase().includes(searchQuery.toLowerCase()) || (p.description || '').toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  // Only show categories that have at least 1 product
  const availableCategories = FIXED_CATEGORIES.filter(cat =>
    cat.id === 'semua' || products.some(p => p.category === cat.id)
  );

  const addToCart = (product) => {
    setCart(prevCart => {
      const existing = prevCart.find(item => item.product.id === product.id);
      if (existing) {
        return prevCart.map(item => item.product.id === product.id ? { ...item, quantity: item.quantity + 1 } : item);
      }
      return [...prevCart, { product, quantity: 1 }];
    });
  };

  const updateQuantity = (productId, delta) => {
    setCart(prevCart => {
      return prevCart.map(item => {
        if (item.product.id === productId) {
          const newQty = item.quantity + delta;
          return newQty > 0 ? { ...item, quantity: newQty } : item;
        }
        return item;
      });
    });
  };

  const removeFromCart = (productId) => {
    setCart(prevCart => prevCart.filter(item => item.product.id !== productId));
  };

  const totalPoints = cart.reduce((total, item) => total + (item.product.pointsPrice * item.quantity), 0);
  const totalPrice = cart.reduce((total, item) => total + (item.product.price * item.quantity), 0);
  const totalItems = cart.reduce((total, item) => total + item.quantity, 0);

  const handleCheckout = async () => {
    setIsSubmitting(true);
    try {
      const payload = {
        paymentMethod: paymentMethod,
        items: cart.map(item => ({ productId: item.product.id, quantity: item.quantity }))
      };
      
      const res = await api.post('/marketplace/orders', payload);
      setLastOrder(res.data);
      if (paymentMethod === 'points') {
        await refetchProfile();
      }
      setCheckoutStep('success');
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.error || 'Gagal memproses pesanan.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const closeCart = () => {
    setIsCartOpen(false);
    setTimeout(() => {
      if (checkoutStep === 'success') {
        setCart([]); // Clear cart only after closing if successful
      }
      setCheckoutStep('cart');
    }, 300);
  };

  return (
    <DashboardLayout activePage="marketplace">
      <main className="flex-1 px-4 md:px-8 lg:px-12 py-28 md:py-32 pb-24 md:pb-16 w-full max-w-[1400px] mx-auto relative">
        
        {/* Floating Cart Button */}
        {totalItems > 0 && (
          <motion.button 
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setIsCartOpen(true)}
            className="fixed bottom-24 md:bottom-8 right-6 md:right-8 z-40 bg-primary text-on-primary w-16 h-16 rounded-full shadow-[0_8px_30px_rgb(0,107,44,0.4)] flex items-center justify-center border-4 border-surface"
          >
            <span className="material-symbols-outlined text-[28px]">shopping_cart</span>
            <span className="absolute -top-2 -right-2 bg-error text-white text-xs font-bold w-6 h-6 rounded-full flex items-center justify-center border-2 border-surface">
              {totalItems}
            </span>
          </motion.button>
        )}

        {/* Cart & Checkout Modal */}
        <AnimatePresence>
          {isCartOpen && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
              {/* Backdrop */}
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={closeCart}
                className="absolute inset-0 bg-black/40 backdrop-blur-sm"
              />
              
              {/* Modal Content */}
              <motion.div 
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                className="relative w-full max-w-[500px] bg-surface-container-lowest rounded-[2rem] shadow-2xl overflow-hidden flex flex-col max-h-[85vh]"
              >
                {/* Header */}
                <div className="px-8 py-6 border-b border-outline-variant/20 flex items-center justify-between bg-surface/50 backdrop-blur-md sticky top-0 z-10">
                  <h2 className="font-headline-sm text-[22px] font-black text-on-surface">
                    {checkoutStep === 'cart' && 'Keranjang Belanja'}
                    {checkoutStep === 'payment' && 'Pembayaran'}
                    {checkoutStep === 'success' && 'Transaksi Berhasil'}
                  </h2>
                  <button onClick={closeCart} className="w-10 h-10 rounded-full bg-surface-variant/50 flex items-center justify-center text-on-surface hover:bg-surface-variant transition-colors">
                    <span className="material-symbols-outlined">close</span>
                  </button>
                </div>

                {/* Body */}
                <div className="overflow-y-auto flex-1 p-8" style={{ scrollbarWidth: 'thin' }}>
                  {checkoutStep === 'cart' && (
                    <div className="flex flex-col gap-6">
                      {cart.length === 0 ? (
                        <div className="text-center py-10 opacity-50">
                          <span className="material-symbols-outlined text-[64px] mb-4">shopping_cart</span>
                          <p className="font-bold">Keranjang masih kosong</p>
                        </div>
                      ) : (
                        cart.map(item => (
                          <div key={item.product.id} className="flex gap-4">
                            <div className="w-20 h-20 rounded-xl overflow-hidden bg-surface-variant shrink-0">
                              <img src={item.product.imageUrl || 'https://via.placeholder.com/150'} alt={item.product.title} className="w-full h-full object-cover" />
                            </div>
                            <div className="flex flex-col flex-1">
                              <h4 className="font-bold text-[16px] text-on-surface leading-snug mb-1">{item.product.title}</h4>
                              <p className="text-primary font-black text-[14px]">{item.product.pointsPrice} Poin</p>
                              
                              <div className="flex items-center justify-between mt-auto">
                                <div className="flex items-center gap-3 bg-surface-container-low rounded-lg p-1">
                                  <button onClick={() => updateQuantity(item.product.id, -1)} className="w-7 h-7 bg-surface rounded-md flex items-center justify-center hover:bg-surface-variant text-on-surface shadow-sm">
                                    <span className="material-symbols-outlined text-[16px]">remove</span>
                                  </button>
                                  <span className="font-bold text-[14px] w-4 text-center">{item.quantity}</span>
                                  <button onClick={() => updateQuantity(item.product.id, 1)} className="w-7 h-7 bg-surface rounded-md flex items-center justify-center hover:bg-surface-variant text-on-surface shadow-sm">
                                    <span className="material-symbols-outlined text-[16px]">add</span>
                                  </button>
                                </div>
                                <button onClick={() => removeFromCart(item.product.id)} className="text-error/70 hover:text-error text-sm font-bold p-2">Hapus</button>
                              </div>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  )}

                  {/* Cart Footer */}
                  {checkoutStep === 'cart' && cart.length > 0 && (
                    <div className="mt-4 pt-6 border-t border-outline-variant/20 sticky bottom-0 bg-surface-container-lowest/90 backdrop-blur-md z-10 pb-2">
                      <div className="flex justify-between items-center mb-6">
                        <span className="font-bold text-on-surface-variant">Total ({totalItems} barang)</span>
                        <div className="text-right">
                          <div className="font-black text-primary text-[20px]">{totalPoints.toLocaleString('id-ID')} Poin</div>
                          <div className="text-[13px] text-on-surface-variant mt-0.5">Atau Rp {totalPrice.toLocaleString('id-ID')}</div>
                        </div>
                      </div>
                      <button 
                        onClick={() => setCheckoutStep('payment')} 
                        className="w-full py-4 rounded-full bg-primary text-white font-bold hover:bg-primary-container hover:text-on-primary-container transition-colors shadow-md text-[16px] flex items-center justify-center gap-2"
                      >
                        <span>Lanjutkan ke Pembayaran</span>
                        <span className="material-symbols-outlined">arrow_forward</span>
                      </button>
                    </div>
                  )}

                  {/* Payment and Success Steps ... (unchanged) */}
                  {checkoutStep === 'payment' && (
                    <div className="flex flex-col gap-8">
                      {/* Summary */}
                      <div className="bg-primary/5 rounded-2xl p-6 border border-primary/10">
                        <h4 className="font-bold text-on-surface mb-4">Ringkasan Pesanan</h4>
                        <div className="flex justify-between items-center mb-2">
                          <span className="text-on-surface-variant">Total Barang</span>
                          <span className="font-bold text-on-surface">{totalItems} item</span>
                        </div>
                        <div className="flex justify-between items-center pt-4 border-t border-primary/10 mt-4">
                          <span className="font-bold text-on-surface">Total Tagihan</span>
                          <div className="text-right">
                            <div className="font-black text-primary text-[20px]">{totalPoints.toLocaleString('id-ID')} Poin</div>
                            <div className="text-[14px] text-on-surface-variant">Atau Rp {totalPrice.toLocaleString('id-ID')}</div>
                          </div>
                        </div>
                      </div>

                      {/* Payment Methods */}
                      <div>
                        <h4 className="font-bold text-on-surface mb-4">Pilih Metode Pembayaran</h4>
                        <div className="flex flex-col gap-3">
                          <label className={`relative flex items-center p-4 rounded-2xl border-2 cursor-pointer transition-all ${paymentMethod === 'points' ? 'border-primary bg-primary/5' : 'border-outline-variant/30 bg-surface-container-lowest hover:bg-surface-container-low'} ${totalPoints > mockUserPoints ? 'opacity-50 pointer-events-none' : ''}`}>
                            <input 
                              type="radio" 
                              name="payment" 
                              value="points" 
                              checked={paymentMethod === 'points'} 
                              onChange={() => setPaymentMethod('points')}
                              className="w-5 h-5 text-primary border-outline-variant/50 focus:ring-primary"
                              disabled={totalPoints > mockUserPoints}
                            />
                            <div className="ml-4 flex-1">
                              <span className="block font-bold text-on-surface text-[16px]">Tukar Poin EcoKadia</span>
                              <span className="block text-sm text-on-surface-variant mt-0.5">Saldo Anda: <strong className={totalPoints > mockUserPoints ? 'text-error' : 'text-primary'}>{mockUserPoints.toLocaleString('id-ID')} Poin</strong></span>
                              {totalPoints > mockUserPoints && (
                                <span className="text-xs text-error font-bold mt-1 block">Saldo poin tidak mencukupi</span>
                              )}
                            </div>
                            <span className="material-symbols-outlined text-[32px] text-secondary-container" style={{ fontVariationSettings: "'FILL' 1" }}>generating_tokens</span>
                          </label>

                          <label className={`relative flex items-center p-4 rounded-2xl border-2 cursor-pointer transition-all ${paymentMethod === 'transfer' ? 'border-primary bg-primary/5' : 'border-outline-variant/30 bg-surface-container-lowest hover:bg-surface-container-low'}`}>
                            <input 
                              type="radio" 
                              name="payment" 
                              value="transfer" 
                              checked={paymentMethod === 'transfer'} 
                              onChange={() => setPaymentMethod('transfer')}
                              className="w-5 h-5 text-primary border-outline-variant/50 focus:ring-primary"
                            />
                            <div className="ml-4 flex-1">
                              <div className="flex items-center gap-2">
                                <span className="material-symbols-outlined text-on-surface">account_balance</span>
                                <span className="font-bold text-on-surface">Bank Transfer / E-Wallet</span>
                              </div>
                              <span className="text-sm text-on-surface-variant block mt-1">Bayar dengan Rupiah lewat Virtual Account/QRIS</span>
                            </div>
                            <div className="font-black text-on-surface text-[16px]">Rp {totalPrice.toLocaleString('id-ID')}</div>
                          </label>
                        </div>
                      </div>

                      {/* Payment Actions */}
                      <div className="flex gap-4 mt-4">
                        <button onClick={() => setCheckoutStep('cart')} className="px-6 py-3 rounded-full border border-outline-variant/50 text-on-surface font-bold hover:bg-surface-variant transition-colors flex-1" disabled={isSubmitting}>
                          Kembali
                        </button>
                        <button onClick={handleCheckout} disabled={isSubmitting} className="px-6 py-3 rounded-full bg-primary text-white font-bold hover:bg-primary-container hover:text-on-primary-container transition-colors shadow-md flex-[2] flex justify-center items-center gap-2">
                          {isSubmitting ? <span className="material-symbols-outlined animate-spin">sync</span> : 'Bayar Sekarang'}
                        </button>
                      </div>
                    </div>
                  )}

                  {checkoutStep === 'success' && (
                    <div className="flex flex-col items-center justify-center py-8 text-center animate-in zoom-in duration-300">
                      <div className="w-24 h-24 bg-primary-container text-primary rounded-full flex items-center justify-center mb-6 relative">
                        <span className="material-symbols-outlined text-[48px]">check_circle</span>
                        <div className="absolute inset-0 border-4 border-primary rounded-full animate-ping opacity-20"></div>
                      </div>
                      <h3 className="font-headline-sm text-[24px] font-black text-on-surface mb-2">Pesanan Berhasil Dibuat!</h3>
                      <p className="text-on-surface-variant mb-8 max-w-sm">
                        {paymentMethod === 'points' 
                          ? 'Terima kasih, poin Anda telah dipotong dan pesanan Anda sedang kami proses.' 
                          : 'Pesanan Anda telah dibuat. Silakan selesaikan pembayaran Rupiah menggunakan instruksi yang kami kirim ke email Anda.'}
                      </p>
                      
                      <div className="w-full bg-surface-container-low rounded-2xl p-6 mb-8 text-left border border-outline-variant/20 shadow-inner">
                        <div className="flex justify-between items-center mb-4 pb-4 border-b border-outline-variant/30">
                          <span className="text-on-surface-variant text-sm font-medium">Order ID</span>
                          <span className="font-mono font-bold text-primary">{lastOrder?.id?.split('-')[0].toUpperCase() || 'INV-12345'}</span>
                        </div>
                        <div className="flex justify-between items-center mb-2">
                          <span className="text-on-surface-variant text-sm font-medium">Metode Pembayaran</span>
                          <span className="font-bold capitalize">{paymentMethod === 'points' ? 'Saldo Poin' : 'Bank Transfer'}</span>
                        </div>
                        <div className="flex justify-between items-center mb-4 pb-4 border-b border-outline-variant/30">
                          <span className="text-on-surface-variant text-sm font-medium">Status</span>
                          <span className="font-bold text-secondary">{paymentMethod === 'points' ? 'Diproses' : 'Menunggu Pembayaran'}</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-on-surface font-bold">Total yang dibayar</span>
                          <span className="font-black text-primary text-[18px]">
                            {paymentMethod === 'points' ? `${totalPoints.toLocaleString('id-ID')} Poin` : `Rp ${totalPrice.toLocaleString('id-ID')}`}
                          </span>
                        </div>
                      </div>
                      
                      {paymentMethod === 'transfer' && (
                        <button 
                          onClick={() => alert('Bukti pembayaran berhasil diunggah! Menunggu verifikasi Mitra.')} 
                          className="w-full py-4 mb-3 rounded-full border-2 border-primary text-primary font-bold hover:bg-primary/5 transition-colors shadow-sm text-[16px]"
                        >
                          Upload Bukti Pembayaran
                        </button>
                      )}
                      <button onClick={closeCart} className="w-full py-4 rounded-full bg-primary text-white font-bold hover:bg-primary-container hover:text-on-primary-container transition-colors shadow-md text-[16px]">
                        Tutup & Kembali Belanja
                      </button>
                    </div>
                  )}
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* Premium Hero Section */}
        <section className="mb-14">
          <div className="bg-inverse-surface rounded-[2rem] md:rounded-[2.5rem] p-6 md:p-16 relative overflow-hidden shadow-[0_20px_40px_rgb(0,0,0,0.15)] flex flex-col items-center text-center gap-6 md:gap-8">
            {/* Abstract Decorative Elements */}
            <div className="absolute inset-0 bg-black/10 backdrop-blur-[100px] z-0"></div>
            <div className="absolute -left-20 -top-20 w-96 h-96 bg-primary/40 rounded-full blur-[120px] pointer-events-none z-0"></div>
            <div className="absolute -right-20 -bottom-20 w-96 h-96 bg-secondary/30 rounded-full blur-[120px] pointer-events-none z-0"></div>
            
            <div className="flex-1 z-10 w-full relative flex flex-col items-center">
              <motion.h1 
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="font-display-lg text-[32px] sm:text-[42px] md:text-[64px] font-black text-white mb-4 md:mb-6 leading-[1.15] tracking-tight drop-shadow-md"
              >
                Temukan Produk <br className="hidden md:block"/>
                <span className="bg-gradient-to-r from-primary-fixed to-primary-fixed-dim bg-clip-text text-transparent drop-shadow-[0_0_20px_rgba(127,252,151,0.3)]">Ramah Lingkungan</span>
              </motion.h1>
              
              <motion.p 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.1 }}
                className="font-body-lg text-[18px] md:text-[20px] text-inverse-on-surface/90 mb-12 max-w-2xl leading-relaxed font-medium"
              >
                Dukung keberlanjutan lingkungan dengan membeli barang hasil daur ulang kreatif dari komunitas lokal Kadia.
              </motion.p>
              
              {/* Premium Search Bar */}
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="relative max-w-2xl w-full group"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-primary-fixed to-secondary-fixed rounded-full blur-xl opacity-20 group-hover:opacity-40 transition-opacity duration-500"></div>
                <div className="relative flex items-center bg-white/20 backdrop-blur-xl rounded-full border-2 border-white/40 shadow-2xl p-2 focus-within:bg-white/30 focus-within:border-white transition-all">
                  <span className="material-symbols-outlined absolute left-6 text-white text-[26px] pointer-events-none drop-shadow-sm font-bold">search</span>
                  <input 
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-[60px] pr-4 py-3 md:py-4 bg-transparent focus:outline-none focus:ring-0 border-none font-body-lg text-white placeholder:text-white/60 text-[16px] md:text-[18px]" 
                    placeholder="Cari tas denim, pupuk kompos..." 
                    type="text" 
                  />
                  <button className="bg-primary-fixed text-on-primary-fixed font-black px-6 md:px-8 py-3.5 rounded-full hover:brightness-110 active:scale-95 transition-all shadow-[0_4px_15px_rgb(127,252,151,0.4)] ml-2 shrink-0 flex items-center justify-center gap-2">
                    <span className="hidden sm:inline text-[16px]">Cari</span>
                    <span className="material-symbols-outlined sm:hidden">search</span>
                  </button>
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        <section className="mb-10 w-full overflow-hidden">
          <div className="flex items-center gap-2 sm:gap-3 md:gap-4 overflow-x-auto pb-4 px-2 w-full snap-x" style={{ scrollbarWidth: 'none' }}>
            {availableCategories.map((cat, index) => (
              <motion.button 
                key={cat.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                onClick={() => setActiveCategory(cat.id)}
                className={`whitespace-nowrap snap-start shrink-0 px-5 sm:px-8 py-2.5 sm:py-3.5 rounded-[1.25rem] font-label-md text-[14px] sm:text-[16px] font-bold transition-all duration-300 active:scale-95 ${
                  activeCategory === cat.id 
                    ? 'bg-primary text-on-primary shadow-[0_8px_20px_rgb(0,107,44,0.3)] transform -translate-y-1' 
                    : 'bg-white border border-outline-variant/30 text-on-surface-variant hover:bg-surface-container-low hover:border-primary/30 hover:text-primary shadow-sm'
                }`}
              >
                {cat.label}
              </motion.button>
            ))}
          </div>
        </section>

        {/* Stunning Product Grid */}
        <section className="mb-12">
        {isLoading ? (
          <div className="col-span-full text-center py-20 text-on-surface-variant">Memuat produk...</div>
        ) : filteredProducts.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 md:gap-8">
            <AnimatePresence>
              {filteredProducts.map(product => (
                <motion.div
                  layout
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.2 }}
                  key={product.id}
                  className="bg-surface-container-lowest rounded-3xl overflow-hidden shadow-sm border border-outline-variant/30 hover:shadow-xl hover:-translate-y-1 transition-all flex flex-col group cursor-pointer"
                >
                  <div className="relative h-48 sm:h-56 overflow-hidden bg-surface-variant">
                    {getImgSrc(product.imageUrl) ? (
                      <img src={getImgSrc(product.imageUrl)} alt={product.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-on-surface-variant/30">
                        <span className="material-symbols-outlined text-6xl">image</span>
                      </div>
                    )}
                    
                    {/* Floating Action Button on hover */}
                    <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-[2px]">
                      <button 
                        onClick={(e) => { e.stopPropagation(); addToCart(product); }}
                        className="bg-white text-primary font-bold px-6 py-3 rounded-full flex items-center gap-2 hover:scale-105 transition-transform shadow-lg"
                      >
                        <span className="material-symbols-outlined">add_shopping_cart</span>
                        Tambah ke Keranjang
                      </button>
                    </div>
                  </div>
                  <div className="p-5 flex flex-col flex-1">
                    <h3 className="text-on-surface font-bold text-[18px] leading-snug mb-2 group-hover:text-primary transition-colors line-clamp-2">
                      {product.title}
                    </h3>
                    <p className="text-on-surface-variant text-[14px] line-clamp-2 mb-4">
                      {product.description}
                    </p>
                    <div className="mt-auto">
                      <div className="flex items-center gap-1 mb-2">
                        <span className="material-symbols-outlined text-secondary text-[18px]" style={{ fontVariationSettings: "'FILL' 1" }}>star</span>
                        <span className="font-bold text-[14px]">{product.rating}</span>
                        <span className="text-on-surface-variant text-[12px] ml-1">({product.stock} terjual)</span>
                      </div>
                      <div className="flex flex-col">
                        <span className="font-black text-primary text-[20px]">{product.pointsPrice} Poin</span>
                        <span className="text-on-surface-variant text-[14px] font-medium mt-[-2px]">Rp {product.price.toLocaleString('id-ID')}</span>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        ) : (
            <div className="col-span-full py-20 text-center text-on-surface-variant bg-surface-container-low rounded-[2rem] border border-outline-variant/30 border-dashed">
              <span className="material-symbols-outlined text-[64px] opacity-20 mb-6 block">search_off</span>
              <p className="font-bold text-[20px]">Ups! Tidak ada produk yang cocok dengan pencarian Anda.</p>
              <p className="text-[16px] mt-2 opacity-70">Coba gunakan kata kunci lain atau pilih kategori "Semua Produk".</p>
            </div>
          )}
        </section>

      </main>
    </DashboardLayout>
  );
};

export default Marketplace;
