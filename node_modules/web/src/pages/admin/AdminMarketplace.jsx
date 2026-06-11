import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import AdminLayout from '../../components/AdminLayout';
import api from '../../lib/api';

const API_BASE = (import.meta.env.VITE_API_URL || 'http://localhost:3001/api').replace('/api', '');

const AdminMarketplace = () => {
  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('semua');
  const [search, setSearch] = useState('');
  const [toggling, setToggling] = useState(null);

  const fetchProducts = () => {
    setIsLoading(true);
    api.get('/admin/marketplace')
      .then(res => setProducts(res.data))
      .catch(console.error)
      .finally(() => setIsLoading(false));
  };

  useEffect(() => { fetchProducts(); }, []);

  const handleToggle = async (id) => {
    setToggling(id);
    try {
      const res = await api.patch(`/admin/marketplace/${id}/toggle`);
      setProducts(prev => prev.map(p => p.id === id ? { ...p, isActive: res.data.isActive } : p));
    } catch (err) {
      alert('Gagal mengubah status produk');
    } finally {
      setToggling(null);
    }
  };

  const filtered = products.filter(p => {
    const matchStatus = filterStatus === 'semua'
      ? true
      : filterStatus === 'aktif' ? p.isActive : !p.isActive;
    const matchSearch = !search
      || (p.title || '').toLowerCase().includes(search.toLowerCase())
      || (p.seller?.name || '').toLowerCase().includes(search.toLowerCase());
    return matchStatus && matchSearch;
  });

  const activeCount = products.filter(p => p.isActive).length;
  const inactiveCount = products.filter(p => !p.isActive).length;

  return (
    <AdminLayout activePage="marketplace">
      <main className="p-8 md:p-12 lg:p-16 xl:px-24 w-full max-w-7xl mx-auto">
        <header className="mb-8">
          <h1 className="text-[26px] font-bold text-slate-900 tracking-tight mb-1">Marketplace Mitra</h1>
          <p className="text-[13px] text-slate-500">Pantau dan kelola semua produk dari seluruh Mitra terdaftar.</p>
        </header>

        {/* Stats Row */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          {[
            { label: 'Total Produk', value: products.length, icon: 'inventory_2', color: 'bg-[#064E3B]/10 text-[#064E3B]' },
            { label: 'Produk Aktif', value: activeCount, icon: 'check_circle', color: 'bg-emerald-100 text-emerald-600' },
            { label: 'Produk Nonaktif', value: inactiveCount, icon: 'block', color: 'bg-red-100 text-red-500' },
          ].map((s, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
              className="bg-white border border-slate-200/80 rounded-[24px] p-6 shadow-sm hover:shadow-md transition-shadow">
              <div className="flex justify-between items-start mb-3">
                <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">{s.label}</p>
                <span className={`material-symbols-outlined text-[18px] p-1.5 rounded-lg ${s.color}`}>{s.icon}</span>
              </div>
              <h3 className="text-[28px] font-black text-slate-900">{s.value}</h3>
            </motion.div>
          ))}
        </div>

        {/* Filters */}
        <div className="bg-white border border-slate-200/80 rounded-[24px] p-6 shadow-sm mb-6 flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-[18px]">search</span>
            <input value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Cari nama produk atau nama mitra..."
              className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-xl text-[14px] focus:outline-none focus:border-[#064E3B] focus:ring-2 focus:ring-[#064E3B]/20" />
          </div>
          <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)}
            className="border border-slate-200 rounded-xl px-4 py-2.5 text-[14px] focus:outline-none focus:border-[#064E3B] bg-white font-medium">
            <option value="semua">Semua Status</option>
            <option value="aktif">Aktif</option>
            <option value="nonaktif">Nonaktif</option>
          </select>
        </div>

        {/* Product Grid */}
        {isLoading ? (
          <div className="p-16 text-center text-slate-400 bg-white border border-slate-200/80 rounded-[24px]">
            <div className="animate-spin w-10 h-10 border-4 border-[#064E3B] border-t-transparent rounded-full mx-auto mb-4"></div>
            <p className="font-medium">Memuat produk...</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-16 text-center text-slate-400 bg-white border border-slate-200/80 rounded-[24px]">
            <span className="material-symbols-outlined text-5xl mb-3 block opacity-30">inventory_2</span>
            <p className="font-medium">Tidak ada produk yang cocok dengan filter.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {filtered.map((p, i) => {
              const imgSrc = p.imageUrl
                ? (p.imageUrl.startsWith('/uploads') ? `${API_BASE}${p.imageUrl}` : p.imageUrl)
                : null;
              return (
                <motion.div key={p.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}
                  className={`bg-white border rounded-[24px] overflow-hidden shadow-sm hover:shadow-md transition-shadow ${p.isActive ? 'border-slate-200/80' : 'border-red-200 opacity-70'}`}>
                  <div className="h-40 bg-slate-100 relative overflow-hidden">
                    {imgSrc ? (
                      <img src={imgSrc} alt={p.title} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-slate-300">
                        <span className="material-symbols-outlined text-5xl">image</span>
                      </div>
                    )}
                    <div className={`absolute top-2 right-2 px-2 py-0.5 rounded-full text-[11px] font-bold ${p.isActive ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-600'}`}>
                      {p.isActive ? 'Aktif' : 'Nonaktif'}
                    </div>
                  </div>
                  <div className="p-4">
                    <div className="text-[10px] font-black text-[#064E3B]/80 mb-1 uppercase tracking-widest">{p.category}</div>
                    <h4 className="font-bold text-slate-900 mb-1 line-clamp-1">{p.title}</h4>
                    <p className="text-[12px] text-slate-500 mb-1">
                      Mitra: <span className="font-bold text-slate-700">{p.seller?.name || '—'}</span>
                    </p>
                    <div className="flex justify-between items-center mb-4">
                      <span className="text-[13px] font-black text-[#064E3B]">Rp {p.price?.toLocaleString('id-ID')}</span>
                      <span className="text-[11px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded-lg font-bold">Stok: {p.stock}</span>
                    </div>
                    <button
                      onClick={() => handleToggle(p.id)}
                      disabled={toggling === p.id}
                      className={`w-full py-2.5 rounded-xl text-[13px] font-bold transition-all active:scale-95 flex items-center justify-center gap-2 ${
                        p.isActive
                          ? 'bg-red-50 text-red-600 border border-red-200 hover:bg-red-100'
                          : 'bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100'
                      } disabled:opacity-50`}
                    >
                      {toggling === p.id ? (
                        <span className="material-symbols-outlined animate-spin text-[16px]">autorenew</span>
                      ) : (
                        <>
                          <span className="material-symbols-outlined text-[16px]">{p.isActive ? 'block' : 'check_circle'}</span>
                          {p.isActive ? 'Nonaktifkan' : 'Aktifkan Kembali'}
                        </>
                      )}
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </main>
    </AdminLayout>
  );
};

export default AdminMarketplace;
