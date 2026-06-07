import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import DashboardLayout from '../components/DashboardLayout';
import api from '../lib/api';

const getTypeColor = (type) => {
  switch(type) {
    case 'anorganik': return 'text-primary bg-primary/10';
    case 'organik': return 'text-tertiary bg-tertiary/10';
    case 'b3': return 'text-error bg-error/10';
    case 'kertas': return 'text-blue-600 bg-blue-100';
    default: return 'text-outline bg-surface-variant';
  }
};

const getStatusColor = (status) => {
  switch(status) {
    case 'selesai': return 'text-primary';
    case 'diproses': return 'text-secondary-container';
    case 'penjemputan': return 'text-outline';
    default: return 'text-outline';
  }
};

const getStatusIcon = (status) => {
  switch(status) {
    case 'selesai': return 'check_circle';
    case 'diproses': return 'hourglass_top';
    case 'penjemputan': return 'local_shipping';
    default: return 'info';
  }
};

const Riwayat = () => {
  const [transactions, setTransactions] = useState([]);
  const [filterType, setFilterType] = useState('semua');
  const [filterStatus, setFilterStatus] = useState('semua');

  useEffect(() => {
    api.get('/deposits')
      .then(res => {
        const mapped = res.data.map(d => {
          const dateObj = new Date(d.createdAt);
          return {
            id: d.id,
            date: dateObj.toLocaleDateString('id-ID', { month: 'short', day: 'numeric', year: 'numeric' }),
            time: dateObj.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
            type: d.method === 'pickup' ? 'organik' : 'anorganik', // Just a placeholder color mapping
            typeLabel: d.method === 'pickup' ? 'Jemput' : 'Antar',
            weight: d.totalWeight || 0,
            points: d.totalPoints || 0,
            status: d.status || 'pending',
            statusLabel: (d.status || 'pending').charAt(0).toUpperCase() + (d.status || 'pending').slice(1)
          };
        });
        setTransactions(mapped);
      })
      .catch(err => console.error("Gagal memuat riwayat", err));
  }, []);

  const filteredData = transactions.filter(t => {
    const matchType = filterType === 'semua' || t.type === filterType;
    const matchStatus = filterStatus === 'semua' || t.status === filterStatus;
    return matchType && matchStatus;
  });

  return (
    <DashboardLayout activePage="riwayat">
      <main className="flex-1 px-margin-mobile md:px-margin-desktop py-28 md:py-32 pb-24 md:pb-xl w-full max-w-7xl mx-auto">
        
        <div className="mb-10">
          <h1 className="font-headline-md text-[32px] leading-[40px] font-extrabold text-on-surface mb-2">Riwayat Transaksi</h1>
          <p className="font-body-md text-body-md text-on-surface-variant">Lacak semua aktivitas setoran sampah dan perolehan poin Anda.</p>
        </div>

        {/* Summary Cards */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-md lg:gap-lg mb-8">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-surface-container-lowest rounded-2xl p-6 md:p-8 shadow-[0_4px_20px_-2px_rgba(22,163,74,0.08)] border border-outline-variant/10 relative overflow-hidden group"
          >
            <div className="absolute top-4 right-4 md:top-8 md:right-8 opacity-5 group-hover:opacity-10 transition-opacity transform group-hover:scale-110 duration-500">
              <span className="material-symbols-outlined text-[80px] md:text-[100px] text-primary">recycling</span>
            </div>
            <h3 className="font-label-md text-[14px] md:text-[16px] text-on-surface-variant font-bold mb-4 relative z-10">Total Setoran</h3>
            <div className="flex items-baseline gap-2 relative z-10">
              <span className="font-display-lg text-[40px] md:text-[56px] text-primary font-black leading-none">
                {transactions.reduce((acc, curr) => acc + Number(curr.weight), 0).toFixed(1)}
              </span>
              <span className="font-label-md text-on-surface-variant font-bold">kg</span>
            </div>
            <div className="mt-6 flex items-center text-primary font-bold text-sm bg-primary/10 w-fit px-3 py-1.5 rounded-full relative z-10">
              <span className="material-symbols-outlined text-[18px] mr-1">trending_up</span>
              +12% dari bulan lalu
            </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-surface-container-lowest rounded-2xl p-6 md:p-8 shadow-[0_4px_20px_-2px_rgba(22,163,74,0.08)] border border-outline-variant/10 relative overflow-hidden group"
          >
            <div className="absolute top-4 right-4 md:top-8 md:right-8 opacity-5 group-hover:opacity-10 transition-opacity transform group-hover:scale-110 duration-500">
              <span className="material-symbols-outlined text-[80px] md:text-[100px] text-secondary-container">workspace_premium</span>
            </div>
            <h3 className="font-label-md text-[14px] md:text-[16px] text-on-surface-variant font-bold mb-4 relative z-10">Poin Terkumpul</h3>
            <div className="flex items-baseline gap-2 relative z-10">
              <span className="font-display-lg text-[40px] md:text-[56px] text-secondary-container font-black leading-none">
                {transactions.reduce((acc, curr) => acc + Number(curr.points), 0)}
              </span>
              <span className="font-label-md text-on-surface-variant font-bold">pts</span>
            </div>
            <div className="mt-6 flex items-center text-secondary font-bold text-sm bg-secondary-container/10 w-fit px-3 py-1.5 rounded-full relative z-10">
              <span className="material-symbols-outlined text-[18px] mr-1">info</span>
              Kumpulkan lebih banyak!
            </div>
          </motion.div>
        </section>

        {/* Filters */}
        <section className="bg-surface/60 backdrop-blur-md rounded-2xl p-5 shadow-sm border border-outline-variant/30 flex flex-col md:flex-row gap-4 items-end mb-8 relative z-20">
          <div className="w-full md:flex-[1.5]">
            <label className="block font-label-sm text-label-sm text-on-surface-variant mb-2">Rentang Waktu</label>
            <div className="flex flex-col sm:flex-row items-center gap-1 sm:gap-3 w-full">
              <div className="relative w-full sm:flex-1">
                <input 
                  type="date" 
                  defaultValue="2023-10-01"
                  onClick={(e) => e.target.showPicker && e.target.showPicker()}
                  className="w-full bg-surface-container-lowest border-2 border-outline-variant/40 rounded-xl pl-3 pr-10 py-3 text-[16px] sm:text-[14px] text-on-surface focus:border-primary focus:ring-4 focus:ring-primary/20 transition-all outline-none cursor-pointer [&::-webkit-calendar-picker-indicator]:hidden"
                />
                <span className="material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 text-on-surface-variant pointer-events-none text-[18px]">calendar_today</span>
              </div>
              <span className="hidden sm:block text-on-surface-variant font-bold">-</span>
              <span className="sm:hidden text-on-surface-variant text-[11px] font-bold uppercase tracking-widest">sampai</span>
              <div className="relative w-full sm:flex-1">
                <input 
                  type="date" 
                  defaultValue="2023-10-31"
                  onClick={(e) => e.target.showPicker && e.target.showPicker()}
                  className="w-full bg-surface-container-lowest border-2 border-outline-variant/40 rounded-xl pl-3 pr-10 py-3 text-[16px] sm:text-[14px] text-on-surface focus:border-primary focus:ring-4 focus:ring-primary/20 transition-all outline-none cursor-pointer [&::-webkit-calendar-picker-indicator]:hidden"
                />
                <span className="material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 text-on-surface-variant pointer-events-none text-[18px]">calendar_month</span>
              </div>
            </div>
          </div>
          
          <div className="w-full md:flex-1">
            <label className="block font-label-sm text-label-sm text-on-surface-variant mb-2">Jenis Sampah</label>
            <div className="relative">
              <select 
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
                className="w-full bg-surface-container-lowest border-2 border-outline-variant/40 rounded-xl pl-4 pr-12 py-3 text-[16px] sm:text-[14px] text-on-surface focus:border-primary focus:ring-4 focus:ring-primary/20 transition-all outline-none appearance-none bg-none cursor-pointer"
              >
                <option value="semua">Semua Jenis</option>
                <option value="organik">Organik</option>
                <option value="anorganik">Anorganik</option>
                <option value="b3">B3 (Berbahaya)</option>
                <option value="kertas">Kertas</option>
              </select>
              <span className="material-symbols-outlined absolute right-4 top-1/2 -translate-y-1/2 text-on-surface-variant pointer-events-none">expand_more</span>
            </div>
          </div>
          
          <div className="w-full md:flex-1">
            <label className="block font-label-sm text-label-sm text-on-surface-variant mb-2">Status</label>
            <div className="relative">
              <select 
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="w-full bg-surface-container-lowest border-2 border-outline-variant/40 rounded-xl pl-4 pr-12 py-3 text-[16px] sm:text-[14px] text-on-surface focus:border-primary focus:ring-4 focus:ring-primary/20 transition-all outline-none appearance-none bg-none cursor-pointer"
              >
                <option value="semua">Semua Status</option>
                <option value="selesai">Selesai</option>
                <option value="diproses">Diproses</option>
                <option value="penjemputan">Penjemputan</option>
              </select>
              <span className="material-symbols-outlined absolute right-4 top-1/2 -translate-y-1/2 text-on-surface-variant pointer-events-none">expand_more</span>
            </div>
          </div>
          
          <button className="w-full md:w-auto bg-primary/10 text-primary font-bold hover:bg-primary/20 hover:shadow-md px-6 py-3 rounded-xl transition-all flex items-center justify-center gap-2 mt-4 md:mt-0 active:scale-95 border-2 border-primary/20">
            <span className="material-symbols-outlined">filter_list</span>
            Terapkan
          </button>
        </section>

        {/* Transactions Table */}
        <section className="bg-surface-container-lowest rounded-2xl shadow-[0_4px_20px_-2px_rgba(22,163,74,0.08)] border border-outline-variant/10 overflow-hidden relative z-10">
          <div className="overflow-x-auto" style={{ scrollbarWidth: 'thin' }}>
            <table className="w-full text-left border-collapse min-w-[700px]">
              <thead>
                <tr className="bg-surface-container-low/50 border-b-2 border-outline-variant/20">
                  <th className="p-5 font-label-md text-on-surface-variant uppercase tracking-wider font-bold">Tanggal</th>
                  <th className="p-5 font-label-md text-on-surface-variant uppercase tracking-wider font-bold">Jenis Sampah</th>
                  <th className="p-5 font-label-md text-on-surface-variant uppercase tracking-wider font-bold text-right">Berat (kg)</th>
                  <th className="p-5 font-label-md text-on-surface-variant uppercase tracking-wider font-bold text-right">Poin</th>
                  <th className="p-5 font-label-md text-on-surface-variant uppercase tracking-wider font-bold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/10">
                <AnimatePresence>
                  {filteredData.length > 0 ? (
                    filteredData.map((t, index) => (
                      <motion.tr 
                        key={t.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        transition={{ delay: index * 0.05 }}
                        className="hover:bg-primary/5 transition-colors group cursor-pointer"
                      >
                        <td className="p-5">
                          <div className="font-bold text-on-surface mb-1">{t.date}</div>
                          <div className="text-sm text-on-surface-variant">{t.time}</div>
                        </td>
                        <td className="p-5">
                          <span className={`inline-flex items-center px-3 py-1.5 rounded-full text-[13px] font-bold ${getTypeColor(t.type)}`}>
                            <span className={`w-2 h-2 rounded-full mr-2 bg-current opacity-70`}></span>
                            {t.typeLabel}
                          </span>
                        </td>
                        <td className="p-5 text-right font-bold text-on-surface text-[16px]">{t.weight}</td>
                        <td className="p-5 text-right font-bold text-primary text-[16px]">+{t.points}</td>
                        <td className="p-5">
                          <span className={`inline-flex items-center gap-1.5 font-bold text-[14px] ${getStatusColor(t.status)}`}>
                            <span className="material-symbols-outlined text-[18px]">{getStatusIcon(t.status)}</span>
                            {t.statusLabel}
                          </span>
                        </td>
                      </motion.tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="5" className="p-10 text-center text-on-surface-variant font-bold">
                        <div className="flex flex-col items-center justify-center opacity-50">
                          <span className="material-symbols-outlined text-[48px] mb-4">search_off</span>
                          Tidak ada riwayat transaksi yang cocok dengan filter.
                        </div>
                      </td>
                    </tr>
                  )}
                </AnimatePresence>
              </tbody>
            </table>
          </div>
          
          {/* Pagination Footer */}
          <div className="p-5 border-t border-outline-variant/20 flex flex-col sm:flex-row items-center justify-between bg-surface-container-lowest gap-4">
            <span className="text-sm font-bold text-on-surface-variant">Menampilkan {filteredData.length} dari {transactions.length} data</span>
            <div className="flex gap-2">
              <button className="w-10 h-10 rounded-xl bg-surface border-2 border-outline-variant/30 text-on-surface hover:bg-surface-container-high transition-colors disabled:opacity-50 flex items-center justify-center active:scale-95" disabled>
                <span className="material-symbols-outlined text-[20px]">chevron_left</span>
              </button>
              <button className="w-10 h-10 rounded-xl bg-surface border-2 border-outline-variant/30 text-on-surface hover:bg-surface-container-high transition-colors flex items-center justify-center active:scale-95">
                <span className="material-symbols-outlined text-[20px]">chevron_right</span>
              </button>
            </div>
          </div>
        </section>

      </main>
    </DashboardLayout>
  );
};

export default Riwayat;
