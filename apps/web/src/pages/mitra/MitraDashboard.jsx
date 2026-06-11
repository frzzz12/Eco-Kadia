import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { signOut } from '../../lib/auth-client';
import api from '../../lib/api';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';
const BASE_URL = API_URL.replace('/api', '');

const CATEGORIES = ['Plastik', 'Kertas', 'Logam', 'Kaca', 'Organik', 'Elektronik', 'Tekstil', 'Lainnya'];

const emptyForm = {
  title: '', description: '', price: '', pointsPrice: '',
  category: 'Plastik', stock: '', imageUrl: ''
};

const MitraDashboard = () => {
  const navigate = useNavigate();
  const { profile } = useAuth();
  const [activeTab, setActiveTab] = useState('ringkasan');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Data states
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (activeTab === 'produk' || activeTab === 'ringkasan') fetchProducts();
    if (activeTab === 'pesanan' || activeTab === 'ringkasan') fetchOrders();
  }, [activeTab]);

  const fetchProducts = async () => {
    setIsLoading(true);
    try {
      const res = await api.get('/marketplace/mitra/products');
      setProducts(res.data);
    } catch (err) {
      console.error('Failed to fetch products', err);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchOrders = async () => {
    try {
      const res = await api.get('/marketplace/mitra/orders');
      setOrders(res.data);
    } catch (err) {
      console.error('Failed to fetch orders', err);
    }
  };

  const handleVerifyOrder = async (orderId) => {
    try {
      await api.put(`/marketplace/mitra/orders/${orderId}/complete`);
      fetchOrders(); // Refresh orders list
    } catch (err) {
      alert('Gagal memverifikasi pesanan: ' + (err.response?.data?.error || err.message));
    }
  };

  const handleLogout = async () => {
    try {
      await signOut();
      navigate('/login');
    } catch (err) {
      console.error('Logout failed:', err);
    }
  };

  const openAddModal = () => {
    setEditingProduct(null);
    setForm(emptyForm);
    setImageFile(null);
    setImagePreview('');
    setModalOpen(true);
  };

  const openEditModal = (product) => {
    setEditingProduct(product);
    setForm({
      title: product.title || '',
      description: product.description || '',
      price: String(product.price || ''),
      pointsPrice: String(product.pointsPrice || ''),
      category: product.category || 'Plastik',
      stock: String(product.stock || ''),
      imageUrl: product.imageUrl || ''
    });
    setImageFile(null);
    setImagePreview(product.imageUrl ? (product.imageUrl.startsWith('/uploads') ? `${BASE_URL}${product.imageUrl}` : product.imageUrl) : '');
    setModalOpen(true);
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const formData = new FormData();
      Object.entries(form).forEach(([k, v]) => formData.append(k, v));
      if (imageFile) formData.append('image', imageFile);

      if (editingProduct) {
        await api.put(`/marketplace/mitra/products/${editingProduct.id}`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
      } else {
        await api.post('/marketplace/mitra/products', formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
      }
      setModalOpen(false);
      fetchProducts();
    } catch (err) {
      alert('Gagal menyimpan produk: ' + (err.response?.data?.error || err.message));
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Yakin ingin menghapus produk ini dari katalog?')) return;
    try {
      await api.delete(`/marketplace/mitra/products/${id}`);
      fetchProducts();
    } catch (err) {
      alert('Gagal menghapus produk: ' + (err.response?.data?.error || err.message));
    }
  };

  const getLinkClass = (tab) => {
    if (activeTab === tab) {
      return "flex items-center gap-3 px-4 py-3 text-[#064E3B] bg-emerald-50 rounded-xl font-bold transition-all shadow-sm w-full text-left";
    }
    return "flex items-center gap-3 px-4 py-3 text-slate-500 hover:bg-slate-50/50 hover:translate-x-1 transition-transform duration-200 rounded-xl font-medium w-full text-left";
  };

  const pendingOrders = orders.filter(o => o.status === 'pending');
  const activeProducts = products.filter(p => p.isActive !== false);

  const renderRingkasan = () => (
    <div className="space-y-8">
      {/* Hero Banner */}
      <div className="bg-[#064E3B] text-white p-8 md:p-10 rounded-[32px] relative overflow-hidden">
        <div className="absolute -right-10 -top-10 w-48 h-48 bg-white/10 rounded-full blur-3xl"></div>
        <div className="absolute right-16 bottom-0 w-32 h-32 bg-emerald-100/20 rounded-full blur-2xl"></div>
        <div className="relative z-10">
          <h2 className="text-3xl md:text-4xl font-black mb-2 tracking-tight tracking-tight">
            Halo, {profile?.name || 'Mitra'}! 🏪
          </h2>
          <p className="text-white/80 text-lg max-w-xl">Kelola katalog produk daur ulang dan pantau performa toko Anda hari ini.</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { icon: 'inventory_2', label: 'Total Produk', value: activeProducts.length, color: 'bg-emerald-100 text-emerald-700' },
          { icon: 'shopping_bag', label: 'Pesanan Masuk', value: pendingOrders.length, color: 'bg-emerald-100 text-emerald-700' },
          { icon: 'payments', label: 'Estimasi Omzet', value: `Rp ${(products.reduce((s, p) => s + (p.price || 0), 0)).toLocaleString('id-ID')}`, color: 'bg-emerald-100 text-emerald-700' },
          { icon: 'star', label: 'Rating Rata-rata', value: '4.8', color: 'bg-emerald-100 text-emerald-700' },
        ].map((stat, i) => (
          <div key={i} className="bg-white p-5 md:p-6 rounded-[24px] border border-slate-200/80 shadow-sm hover:shadow-md transition-all group relative overflow-hidden">
            <div className="absolute -right-4 -top-4 w-20 h-20 bg-slate-100 rounded-full group-hover:scale-150 transition-transform duration-500"></div>
            <div className={`w-11 h-11 ${stat.color} flex items-center justify-center rounded-xl mb-4 shadow-sm`}>
              <span className="material-symbols-outlined  text-xl">{stat.icon}</span>
            </div>
            <p className="text-slate-500 text-xs font-bold uppercase tracking-wider mb-1">{stat.label}</p>
            <p className="text-2xl font-black text-slate-900">{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Quick Produk Preview */}
      <div>
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-xl font-black text-slate-900">Produk Terbaru</h3>
          <button onClick={() => setActiveTab('produk')} className="text-[#064E3B] font-bold text-sm hover:underline flex items-center gap-1">
            Lihat Semua <span className="material-symbols-outlined text-base">arrow_forward</span>
          </button>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {products.slice(0, 4).map(p => (
            <ProductCard key={p.id} product={p} onEdit={() => openEditModal(p)} onDelete={() => handleDelete(p.id)} />
          ))}
          {products.length === 0 && (
            <div className="col-span-full p-10 text-center text-slate-500 border-2 border-dashed border-slate-300/40 rounded-3xl">
              <span className="material-symbols-outlined text-5xl mb-3 text-slate-300">inventory_2</span>
              <p className="font-bold">Belum ada produk. Tambahkan produk pertama Anda!</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  const renderProduk = () => (
    <div>
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 mb-8">
        <div>
          <h3 className="text-2xl font-black text-slate-900">Katalog Produk Saya</h3>
          <p className="text-slate-500 mt-1">{activeProducts.length} produk aktif terdaftar di toko Anda</p>
        </div>
        <button
          onClick={openAddModal}
          className="bg-[#064E3B] hover:bg-[#004d22] text-white px-6 py-3 rounded-xl font-bold shadow-md shadow-[#064E3B]/20 transition-transform active:scale-95 flex items-center gap-2"
        >
          <span className="material-symbols-outlined ">add_circle</span>
          Tambah Produk
        </button>
      </div>

      {isLoading ? (
        <div className="p-16 text-center text-[#064E3B]">
          <span className="material-symbols-outlined animate-spin text-5xl">autorenew</span>
          <p className="font-medium mt-3">Memuat katalog...</p>
        </div>
      ) : products.length === 0 ? (
        <div className="p-16 text-center border-2 border-dashed border-slate-300/40 rounded-3xl text-slate-500">
          <span className="material-symbols-outlined text-6xl mb-4 text-slate-300">inventory_2</span>
          <h4 className="text-xl font-bold text-slate-900 mb-2">Katalog masih kosong</h4>
          <p className="mb-6">Mulai tambahkan produk daur ulang untuk dijual ke warga.</p>
          <button onClick={openAddModal} className="bg-[#064E3B] text-white px-6 py-3 rounded-xl font-bold">
            + Tambah Produk Pertama
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {products.map(p => (
            <ProductCard key={p.id} product={p} onEdit={() => openEditModal(p)} onDelete={() => handleDelete(p.id)} />
          ))}
        </div>
      )}
    </div>
  );

  const renderPesanan = () => (
    <div>
      <h3 className="text-2xl font-black text-slate-900 mb-2">Pesanan Masuk</h3>
      <p className="text-slate-500 mb-8">Daftar semua pesanan dari pembeli yang mengandung produk toko Anda.</p>

      {orders.length === 0 ? (
        <div className="p-16 text-center border-2 border-dashed border-slate-300/40 rounded-3xl text-slate-500">
          <span className="material-symbols-outlined text-6xl mb-4 text-slate-300">shopping_cart_off</span>
          <h4 className="text-xl font-bold text-slate-900 mb-2">Belum ada pesanan</h4>
          <p>Pesanan dari warga yang membeli produk Anda akan muncul di sini.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map(order => (
            <div key={order.id} className="bg-white border border-slate-200/80 p-6 rounded-[24px] shadow-sm hover:shadow-md transition-all">
              <div className="flex flex-col md:flex-row md:justify-between md:items-start gap-4">
                <div>
                  <div className="flex items-center gap-3 mb-3">
                    <span className={`px-3 py-1 rounded-lg text-xs font-bold uppercase tracking-wide border ${
                      order.status === 'pending' ? 'bg-amber-50 text-amber-700 border-amber-200' :
                      order.status === 'completed' ? 'bg-green-50 text-green-700 border-green-200' :
                      'bg-white text-slate-500 border-slate-200/80'
                    }`}>
                      {order.status === 'pending' ? 'Menunggu' : order.status === 'completed' ? 'Selesai' : order.status}
                    </span>
                    <span className="text-xs text-slate-500">{new Date(order.createdAt).toLocaleString('id-ID')}</span>
                  </div>
                  <h4 className="font-bold text-slate-900 text-lg mb-1">
                    {order.user?.name || 'Pelanggan'}
                  </h4>
                  <p className="text-slate-500 text-sm">
                    Pembayaran: <span className="font-medium capitalize">{order.paymentMethod}</span>
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {order.items?.map((item, i) => (
                      <span key={i} className="bg-white text-slate-900 text-xs px-2 py-1 rounded-lg border border-slate-200/80">
                        {item.product?.title} ×{item.quantity}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="text-right shrink-0 flex flex-col justify-between items-end">
                  <p className="text-2xl font-black text-[#064E3B] mb-3">
                    {order.paymentMethod === 'points'
                      ? `${order.totalPoints?.toLocaleString('id-ID')} Poin`
                      : `Rp ${order.totalPrice?.toLocaleString('id-ID')}`
                    }
                  </p>
                  {order.status === 'pending' && (
                    <button 
                      onClick={() => handleVerifyOrder(order.id)}
                      className="bg-[#064E3B] hover:bg-[#004d22] text-white px-4 py-2 rounded-xl font-bold shadow-md shadow-[#064E3B]/20 transition-transform active:scale-95 flex items-center gap-2 text-sm"
                    >
                      <span className="material-symbols-outlined text-[18px]">check_circle</span>
                      Verifikasi Selesai
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  return (
    <div className="h-screen w-full bg-[#f4f7f6] flex overflow-hidden selection:bg-[#064E3B]/20 selection:text-[#064E3B] font-sans">
      {/* Mobile Overlay */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[60] md:hidden" onClick={() => setIsMobileMenuOpen(false)} />
      )}

      {/* Sidebar — fixed */}
      <aside className={`absolute md:relative left-0 top-0 h-full flex flex-col py-8 px-5 bg-white w-[280px] shrink-0 shadow-2xl md:shadow-sm z-[70] md:z-30 border-r border-slate-200/80 transition-transform duration-300 ease-in-out ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}`}>
        <div className="flex items-center gap-3 px-3 mb-6 shrink-0">
          <div className="w-12 h-12 rounded-2xl bg-[#064E3B] flex items-center justify-center text-white font-bold shadow-md">
            <span className="material-symbols-outlined text-2xl ">storefront</span>
          </div>
          <div>
            <h1 className="text-xl font-black text-[#064E3B] leading-tight tracking-tight">Panel Mitra</h1>
            <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">EcoKadia App</p>
          </div>
        </div>

        <nav className="flex-1 flex flex-col gap-2 overflow-y-auto pr-1 pb-4">
          <div className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 px-4">Menu Toko</div>
          {[
            { tab: 'ringkasan', icon: 'dashboard', label: 'Ringkasan' },
            { tab: 'produk', icon: 'inventory_2', label: 'Produk Saya', badge: activeProducts.length },
            { tab: 'pesanan', icon: 'shopping_cart_checkout', label: 'Pesanan Masuk', badge: pendingOrders.length, badgeColor: 'bg-red-500' },
          ].map(({ tab, icon, label, badge, badgeColor }) => (
            <button
              key={tab}
              onClick={() => { setActiveTab(tab); setIsMobileMenuOpen(false); }}
              className={getLinkClass(tab)}
            >
              <span className={`material-symbols-outlined ${activeTab === tab ? '' : ''}`}>{icon}</span>
              {label}
              {badge > 0 && activeTab !== tab && (
                <span className={`ml-auto ${badgeColor || 'bg-emerald-50 text-[#064E3B]'} text-[10px] font-black px-2 py-0.5 rounded-full ${badgeColor ? 'text-white' : ''}`}>
                  {badge}
                </span>
              )}
            </button>
          ))}
        </nav>

        <div className="shrink-0 pt-4 border-t border-slate-200/80 px-2">
          <button onClick={handleLogout} className="w-full flex items-center justify-center gap-2 p-3.5 rounded-xl text-red-600 hover:bg-red-50 transition-colors font-bold group">
            <span className="material-symbols-outlined group-hover:-translate-x-1 transition-transform">logout</span>
            Akhiri Sesi
          </button>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col relative h-full overflow-y-auto bg-[#f4f7f6]">
        <header className="sticky top-0 z-40 flex justify-between items-center px-5 md:px-10 py-4 bg-white/80 backdrop-blur-xl border-b border-slate-200/80 shadow-sm shrink-0">
          <div className="flex items-center gap-4">
            <button onClick={() => setIsMobileMenuOpen(true)} className="md:hidden text-slate-900 p-2 rounded-xl hover:bg-slate-100 transition-colors">
              <span className="material-symbols-outlined">menu</span>
            </button>
            <h2 className="tracking-tight text-xl md:text-2xl font-black text-slate-900 tracking-wide hidden sm:block">
              {activeTab === 'ringkasan' ? 'Ringkasan Toko' : activeTab === 'produk' ? 'Katalog Produk' : 'Pesanan Masuk'}
            </h2>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right hidden sm:block">
              <p className="text-sm font-bold text-slate-900 leading-tight">{profile?.name || 'Mitra EcoKadia'}</p>
              <p className="text-xs text-slate-500 font-medium">Mitra Marketplace</p>
            </div>
            <div className="w-12 h-12 rounded-full bg-emerald-100 border-[3px] border-surface shadow-md overflow-hidden shrink-0">
              <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${profile?.name || 'Mitra'}&backgroundColor=ffdfbf,ffd5dc,d1d4f9`} alt="Mitra" className="w-full h-full object-cover"/>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 md:p-10 max-w-[1600px] w-full mx-auto">
          {activeTab === 'ringkasan' && renderRingkasan()}
          {activeTab === 'produk' && renderProduk()}
          {activeTab === 'pesanan' && renderPesanan()}
        </main>
      </div>

      {/* Product Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setModalOpen(false)} />
          <div className="relative bg-white rounded-[28px] shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-slate-200/80 px-8 py-5 flex justify-between items-center rounded-t-[28px] z-10">
              <h3 className="text-xl font-black text-slate-900">{editingProduct ? 'Edit Produk' : 'Tambah Produk Baru'}</h3>
              <button onClick={() => setModalOpen(false)} className="p-2 rounded-xl hover:bg-slate-100 text-slate-500 transition-colors">
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <div className="p-8 space-y-6">
              {/* Image Upload */}
              <div>
                <label className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-3 block">Foto Produk</label>
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="relative cursor-pointer border-2 border-dashed border-slate-300/50 hover:border-[#064E3B] rounded-2xl overflow-hidden transition-colors h-48 flex items-center justify-center bg-white group"
                >
                  {imagePreview ? (
                    <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                  ) : (
                    <div className="text-center text-slate-500 p-4">
                      <span className="material-symbols-outlined text-5xl mb-2 text-slate-300 block group-hover:text-[#064E3B] transition-colors">add_photo_alternate</span>
                      <p className="font-bold group-hover:text-[#064E3B] transition-colors">Klik untuk unggah foto</p>
                      <p className="text-sm">PNG, JPG, WebP — Maks. 5MB</p>
                    </div>
                  )}
                  {imagePreview && (
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <span className="text-white font-bold flex items-center gap-2">
                        <span className="material-symbols-outlined">edit</span> Ganti Foto
                      </span>
                    </div>
                  )}
                </div>
                <input ref={fileInputRef} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={handleImageChange} />
              </div>

              {/* Form Fields */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="md:col-span-2">
                  <label className="text-sm font-bold text-slate-500 mb-2 block">Nama Produk *</label>
                  <input
                    type="text" placeholder="Contoh: Tas Daur Ulang Plastik"
                    value={form.title}
                    onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                    className="w-full px-4 py-3 rounded-xl border border-slate-300/40 bg-white focus:outline-none focus:border-[#064E3B] focus:ring-2 focus:ring-primary/20 font-medium transition-all"
                  />
                </div>

                <div>
                  <label className="text-sm font-bold text-slate-500 mb-2 block">Kategori</label>
                  <select
                    value={form.category}
                    onChange={e => setForm(f => ({ ...f, category: e.target.value }))}
                    className="w-full px-4 py-3 rounded-xl border border-slate-300/40 bg-white focus:outline-none focus:border-[#064E3B] focus:ring-2 focus:ring-primary/20 font-medium transition-all appearance-none"
                  >
                    {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>

                <div>
                  <label className="text-sm font-bold text-slate-500 mb-2 block">Stok (unit)</label>
                  <input
                    type="number" min="0" placeholder="0"
                    value={form.stock}
                    onChange={e => setForm(f => ({ ...f, stock: e.target.value }))}
                    className="w-full px-4 py-3 rounded-xl border border-slate-300/40 bg-white focus:outline-none focus:border-[#064E3B] focus:ring-2 focus:ring-primary/20 font-medium transition-all"
                  />
                </div>

                <div>
                  <label className="text-sm font-bold text-slate-500 mb-2 block">Harga (Rupiah) *</label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 font-bold">Rp</span>
                    <input
                      type="number" min="0" placeholder="15000"
                      value={form.price}
                      onChange={e => setForm(f => ({ ...f, price: e.target.value }))}
                      className="w-full pl-12 pr-4 py-3 rounded-xl border border-slate-300/40 bg-white focus:outline-none focus:border-[#064E3B] focus:ring-2 focus:ring-primary/20 font-medium transition-all"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-sm font-bold text-slate-500 mb-2 block">Harga (Poin EcoKadia)</label>
                  <div className="relative">
                    <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-secondary-container text-[20px] ">stars</span>
                    <input
                      type="number" min="0" placeholder="500"
                      value={form.pointsPrice}
                      onChange={e => setForm(f => ({ ...f, pointsPrice: e.target.value }))}
                      className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-300/40 bg-white focus:outline-none focus:border-[#064E3B] focus:ring-2 focus:ring-primary/20 font-medium transition-all"
                    />
                  </div>
                </div>

                <div className="md:col-span-2">
                  <label className="text-sm font-bold text-slate-500 mb-2 block">Deskripsi Produk</label>
                  <textarea
                    rows={3} placeholder="Deskripsikan produk Anda secara singkat dan menarik..."
                    value={form.description}
                    onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                    className="w-full px-4 py-3 rounded-xl border border-slate-300/40 bg-white focus:outline-none focus:border-[#064E3B] focus:ring-2 focus:ring-primary/20 font-medium transition-all resize-none"
                  />
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-3 pt-2">
                <button
                  onClick={() => setModalOpen(false)}
                  className="flex-1 py-3.5 rounded-xl border border-slate-300/40 font-bold text-slate-500 hover:bg-slate-100 transition-colors"
                >
                  Batal
                </button>
                <button
                  onClick={handleSave}
                  disabled={isSaving || !form.title || !form.price}
                  className="flex-1 py-3.5 rounded-xl bg-[#064E3B] text-white font-black shadow-md shadow-[#064E3B]/20 hover:bg-[#004d22] transition-transform active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {isSaving ? (
                    <><span className="material-symbols-outlined animate-spin text-xl">autorenew</span> Menyimpan...</>
                  ) : (
                    <><span className="material-symbols-outlined  text-xl">{editingProduct ? 'save' : 'add_circle'}</span> {editingProduct ? 'Simpan Perubahan' : 'Tambah Produk'}</>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// Reusable Product Card
const ProductCard = ({ product, onEdit, onDelete }) => {
  const BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:3001/api').replace('/api', '');
  const imgSrc = product.imageUrl
    ? (product.imageUrl.startsWith('/uploads') ? `${BASE_URL}${product.imageUrl}` : product.imageUrl)
    : null;

  return (
    <div className={`bg-white border rounded-[20px] overflow-hidden hover:shadow-lg transition-all group ${product.isActive === false ? 'opacity-50 border-error/30' : 'border-slate-200/80'}`}>
      <div className="h-44 bg-white overflow-hidden relative">
        {imgSrc ? (
          <img src={imgSrc} alt={product.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-slate-500/30">
            <span className="material-symbols-outlined text-6xl">image</span>
          </div>
        )}
        {product.isActive === false && (
          <div className="absolute top-2 right-2 bg-red-500 text-white text-[10px] font-black px-2 py-0.5 rounded-full">Nonaktif</div>
        )}
      </div>
      <div className="p-4">
        <div className="text-[10px] font-black text-[#064E3B]/80 mb-1.5 uppercase tracking-widest">{product.category}</div>
        <h4 className="font-bold text-slate-900 mb-2 line-clamp-2 leading-snug">{product.title}</h4>
        <div className="flex justify-between items-center mb-4">
          <span className="text-sm font-black text-slate-900">Rp {product.price?.toLocaleString('id-ID')}</span>
          <span className="text-[11px] bg-white text-slate-500 px-2 py-0.5 rounded-lg font-bold border border-slate-200/80">Stok: {product.stock}</span>
        </div>
        <div className="flex gap-2">
          <button onClick={onEdit} className="flex-1 border border-slate-300/40 text-slate-500 hover:bg-slate-100 py-2 rounded-xl text-sm font-bold transition-colors flex items-center justify-center gap-1">
            <span className="material-symbols-outlined text-[16px]">edit</span> Edit
          </button>
          <button onClick={onDelete} className="p-2 border border-red-200 text-red-600 hover:bg-red-50 rounded-xl transition-colors">
            <span className="material-symbols-outlined text-[18px]">delete</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default MitraDashboard;
