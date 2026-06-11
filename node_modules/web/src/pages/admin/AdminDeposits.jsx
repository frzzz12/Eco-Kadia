import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import AdminLayout from '../../components/AdminLayout';
import api from '../../lib/api';

const STATUS_COLORS = {
  pending:  { bg: 'bg-amber-50 text-amber-700 border-amber-200', label: 'Menunggu Verifikasi' },
  selesai:  { bg: 'bg-emerald-50 text-emerald-700 border-emerald-200', label: 'Selesai' },
  default:  { bg: 'bg-slate-50 text-slate-600 border-slate-200', label: '-' },
};

const METHOD_COLORS = {
  pickup:   'bg-blue-50 text-blue-700',
  dropoff:  'bg-purple-50 text-purple-700',
};

const AdminDeposits = () => {
  const [deposits, setDeposits] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('semua');
  const [filterMethod, setFilterMethod] = useState('semua');
  const [search, setSearch] = useState('');

  useEffect(() => {
    api.get('/admin/deposits')
      .then(res => setDeposits(res.data))
      .catch(console.error)
      .finally(() => setIsLoading(false));
  }, []);

  const filtered = deposits.filter(d => {
    const matchStatus = filterStatus === 'semua' || d.status === filterStatus;
    const matchMethod = filterMethod === 'semua' || d.method === filterMethod;
    const matchSearch = !search || (d.user?.name || '').toLowerCase().includes(search.toLowerCase()) || (d.user?.email || '').toLowerCase().includes(search.toLowerCase());
    return matchStatus && matchMethod && matchSearch;
  });

  const pendingCount = deposits.filter(d => d.status === 'pending').length;
  const selesaiCount = deposits.filter(d => d.status === 'selesai').length;
  const pickupCount = deposits.filter(d => d.method === 'pickup').length;

  return (
    <AdminLayout activePage="deposits">
      <main className="p-8 md:p-12 lg:p-16 xl:px-24 w-full max-w-7xl mx-auto">
        <header className="mb-8">
          <h1 className="text-[26px] font-bold text-slate-900 tracking-tight mb-1">Monitoring Setoran Sampah</h1>
          <p className="text-[13px] text-slate-500">Pantau semua setoran warga yang perlu diverifikasi Petugas.</p>
        </header>

        {/* Stats Row */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          {[
            { label: 'Total Setoran', value: deposits.length, icon: 'recycling', color: 'bg-[#064E3B]/10 text-[#064E3B]' },
            { label: 'Menunggu Petugas', value: pendingCount, icon: 'hourglass_top', color: 'bg-amber-100 text-amber-600' },
            { label: 'Metode Penjemputan', value: pickupCount, icon: 'local_shipping', color: 'bg-blue-100 text-blue-600' },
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
            <input
              value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Cari nama atau email warga..."
              className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-xl text-[14px] focus:outline-none focus:border-[#064E3B] focus:ring-2 focus:ring-[#064E3B]/20"
            />
          </div>
          <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)}
            className="border border-slate-200 rounded-xl px-4 py-2.5 text-[14px] focus:outline-none focus:border-[#064E3B] bg-white font-medium">
            <option value="semua">Semua Status</option>
            <option value="pending">Menunggu Verifikasi</option>
            <option value="selesai">Selesai</option>
          </select>
          <select value={filterMethod} onChange={e => setFilterMethod(e.target.value)}
            className="border border-slate-200 rounded-xl px-4 py-2.5 text-[14px] focus:outline-none focus:border-[#064E3B] bg-white font-medium">
            <option value="semua">Semua Metode</option>
            <option value="pickup">Penjemputan</option>
            <option value="dropoff">Antar Langsung</option>
          </select>
        </div>

        {/* Table */}
        <div className="bg-white border border-slate-200/80 rounded-[24px] shadow-sm overflow-hidden">
          {isLoading ? (
            <div className="p-16 text-center text-slate-400">
              <div className="animate-spin w-10 h-10 border-4 border-[#064E3B] border-t-transparent rounded-full mx-auto mb-4"></div>
              <p className="font-medium">Memuat data setoran...</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left min-w-[700px]">
                <thead className="bg-slate-50/80 border-b border-slate-200/80">
                  <tr>
                    {['Warga', 'Tanggal', 'Metode', 'Berat', 'Poin', 'Status'].map(h => (
                      <th key={h} className="px-6 py-4 font-bold text-slate-500 text-[12px] uppercase tracking-wider">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filtered.length > 0 ? filtered.map((d, i) => {
                    const st = STATUS_COLORS[d.status] || STATUS_COLORS.default;
                    return (
                      <motion.tr key={d.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.02 }}
                        className="hover:bg-slate-50/50 transition-colors duration-200 border-b border-slate-100 last:border-0 group">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-4">
                            <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${d.user?.name}&backgroundColor=f8fafc`} className="w-10 h-10 rounded-full border border-slate-200" alt="" />
                            <div>
                              <p className="font-bold text-[14px] text-slate-900 group-hover:text-[#064E3B] transition-colors">{d.user?.name || '-'}</p>
                              <p className="text-[12px] text-slate-500">{d.user?.email || ''}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <p className="font-bold text-[13px] text-slate-700">{new Date(d.createdAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
                          <p className="text-[11px] text-slate-500">{new Date(d.createdAt).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}</p>
                        </td>
                        <td className="px-6 py-4">
                          <span className={`text-[12px] font-bold px-3 py-1.5 rounded-lg ${METHOD_COLORS[d.method] || 'bg-slate-100 text-slate-600'}`}>
                            {d.method === 'pickup' ? '🚛 Penjemputan' : '🏪 Antar Langsung'}
                          </span>
                          {d.pickupDate && (
                            <p className="text-[11px] font-medium text-slate-500 mt-2">📅 {d.pickupDate} {d.pickupTime && `• ${d.pickupTime}`}</p>
                          )}
                        </td>
                        <td className="px-6 py-4 font-bold text-slate-900">{parseFloat(d.totalWeight || 0).toFixed(1)} kg</td>
                        <td className="px-6 py-4 font-black text-[#064E3B]">+{d.totalPoints || 0}</td>
                        <td className="px-6 py-4">
                          <span className={`text-[12px] font-bold px-3 py-1.5 rounded-lg border ${st.bg}`}>{st.label}</span>
                        </td>
                      </motion.tr>
                    );
                  }) : (
                    <tr>
                      <td colSpan="6" className="px-5 py-16 text-center text-slate-400">
                        <span className="material-symbols-outlined text-5xl mb-3 block opacity-30">recycling</span>
                        <p className="font-medium">Tidak ada setoran yang cocok dengan filter.</p>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
          <div className="px-5 py-4 border-t border-slate-100 text-[12px] text-slate-500 font-medium">
            Menampilkan {filtered.length} dari {deposits.length} setoran
          </div>
        </div>
      </main>
    </AdminLayout>
  );
};

export default AdminDeposits;
