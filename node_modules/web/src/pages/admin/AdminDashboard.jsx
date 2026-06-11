import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import AdminLayout from '../../components/AdminLayout';
import api from '../../lib/api';

const StatCard = ({ title, value, icon, color, sub, delay = 0 }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.4, delay }}
    className="bg-white p-6 rounded-[24px] border border-slate-200/80 shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow"
  >
    <div>
      <div className="flex justify-between items-start mb-3">
        <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">{title}</p>
        <span className={`material-symbols-outlined text-[18px] p-1.5 rounded-lg ${color}`}>{icon}</span>
      </div>
      <h3 className="text-[28px] font-black text-slate-900 leading-none">{value}</h3>
    </div>
    {sub && <div className="mt-4"><span className="flex items-center text-emerald-600 text-[12px] font-bold w-fit bg-emerald-50 px-2 py-0.5 rounded-full">{sub}</span></div>}
  </motion.div>
);

const activityConfig = {
  deposit: { icon: 'recycling', bg: 'bg-[#064E3B]/10 text-[#064E3B]' },
  reward: { icon: 'card_giftcard', bg: 'bg-blue-50 text-blue-600' },
  complaint: { icon: 'report_problem', bg: 'bg-amber-50 text-amber-600' },
};

const statusConfig = {
  'Selesai': 'text-emerald-700 bg-emerald-50',
  'Pending': 'text-amber-700 bg-amber-50',
  'Diproses': 'text-blue-700 bg-blue-50',
  'Revisi': 'text-red-700 bg-red-50',
};

const AdminDashboard = () => {
  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isBroadcastModalOpen, setIsBroadcastModalOpen] = useState(false);
  const [broadcastForm, setBroadcastForm] = useState({ title: '', message: '', targetRole: 'semua' });
  const [isBroadcasting, setIsBroadcasting] = useState(false);
  const navigate = useNavigate();

  const fetchDashboardData = async () => {
    try {
      const res = await api.get('/admin/stats');
      setData(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleBroadcast = async (e) => {
    e.preventDefault();
    setIsBroadcasting(true);
    try {
      const res = await api.post('/notifications/broadcast', broadcastForm);
      alert(`Berhasil mengirim notifikasi ke ${res.data.sent} pengguna.`);
      setIsBroadcastModalOpen(false);
      setBroadcastForm({ title: '', message: '', targetRole: 'semua' });
    } catch (err) {
      alert('Gagal mengirim broadcast: ' + (err.response?.data?.error || err.message));
    } finally {
      setIsBroadcasting(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  if (isLoading) {
    return (
      <AdminLayout activePage="dashboard">
        <div className="flex items-center justify-center min-h-screen">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout activePage="dashboard">
      <main className="p-8 md:p-12 lg:p-16 xl:px-24 w-full max-w-7xl mx-auto">
        <header className="mb-10 flex flex-col md:flex-row md:items-start justify-between gap-6">
          <div>
            <h1 className="text-[26px] font-bold text-slate-900 tracking-tight mb-1">Ringkasan Admin</h1>
            <p className="text-[13px] text-slate-500 font-medium">
              {new Date().toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            </p>
          </div>
          <button onClick={() => navigate('/admin/reports')} className="px-5 py-2.5 bg-[#064E3B] text-white rounded-xl text-[13px] font-bold shadow-sm flex items-center gap-2 hover:bg-[#004d22] transition-colors">
            <span className="material-symbols-outlined text-[18px]">bar_chart</span>
            Lihat Statistik Lengkap
          </button>
        </header>

        <div className="flex flex-col xl:flex-row gap-8">

          {/* Main Left Content */}
          <div className="flex-1 flex flex-col gap-6">

            {/* Health Score + Stat Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

              {/* District Health Score Gauge */}
              <div className="bg-white rounded-[24px] shadow-sm border border-slate-200/80 p-6 flex flex-col items-center justify-center hover:shadow-md transition-shadow">
                <div className="w-full flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Skor Kebersihan</h3>
                    <p className="text-[11px] text-slate-400">Kadia District</p>
                  </div>
                  <span className="material-symbols-outlined text-emerald-600 bg-emerald-50 p-1.5 rounded-lg text-[18px]">health_and_safety</span>
                </div>

                <div className="relative w-40 h-40 flex items-center justify-center my-2">
                  <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                    <circle cx="50" cy="50" r="40" stroke="#f1f5f9" strokeWidth="12" fill="none" />
                    <circle
                      cx="50" cy="50" r="40"
                      stroke="#064E3B" strokeWidth="12" fill="none"
                      strokeDasharray="251.2" strokeDashoffset={251.2 - (251.2 * ((data?.healthScore || 0) / 100))}
                      strokeLinecap="round"
                      className="transition-all duration-1000 ease-out"
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-[36px] font-black text-slate-900 leading-none">{data?.healthScore || 0}</span>
                    <span className="text-[12px] font-bold text-slate-400">/100</span>
                  </div>
                </div>

                <div className="w-full flex justify-between mt-4 pt-4 border-t border-slate-100">
                  <div className="text-center">
                    <span className="block text-[10px] text-slate-400 font-bold mb-1">Total Setoran</span>
                    <span className="text-[14px] font-black text-[#064E3B]">{data?.totalDeposits || 0}</span>
                  </div>
                  <div className="text-center">
                    <span className="block text-[10px] text-slate-400 font-bold mb-1">CO₂ Offset</span>
                    <span className="text-[14px] font-black text-[#064E3B]">{data?.carbonOffset || 0} kg</span>
                  </div>
                </div>
              </div>

              {/* Stat Cards Grid (2x2) */}
              <div className="md:col-span-2 grid grid-cols-2 gap-4">
                <StatCard title="Total Warga" value={data?.totalUsers || 0} icon="group" color="bg-primary/10 text-primary" sub="Terdaftar" delay={0.1} />
                <StatCard title="Sampah Terkumpul" value={`${data?.totalWeight || 0} kg`} icon="recycling" color="bg-emerald-100 text-emerald-600" sub="Setoran Selesai" delay={0.15} />
                <StatCard title="Antrian Petugas" value={data?.pendingPickups || 0} icon="local_shipping" color="bg-amber-100 text-amber-600" sub={data?.pendingPickups > 0 ? "Perlu dijemput" : "Antrian kosong"} delay={0.2} />
                <StatCard title="Produk Mitra" value={data?.activeProducts || 0} icon="storefront" color="bg-purple-100 text-purple-600" sub="Produk aktif di marketplace" delay={0.25} />
              </div>
            </div>

            {/* Poin & Karbon */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-gradient-to-br from-[#064E3B] to-emerald-600 p-6 rounded-[24px] text-white shadow-md hover:shadow-lg transition-shadow">
                <div className="flex justify-between items-start mb-4">
                  <p className="text-[11px] font-bold text-emerald-200 uppercase tracking-wider">Total Poin Diperoleh</p>
                  <span className="material-symbols-outlined text-[20px] bg-white/20 p-1.5 rounded-lg">stars</span>
                </div>
                <h3 className="text-[40px] font-black leading-none">{(data?.totalPoints || 0).toLocaleString('id-ID')}</h3>
                <p className="text-emerald-200 text-[12px] mt-2 font-medium">Poin dari seluruh setoran warga</p>
              </div>

              <div className="bg-gradient-to-br from-slate-700 to-slate-900 p-6 rounded-[24px] text-white shadow-md hover:shadow-lg transition-shadow">
                <div className="flex justify-between items-start mb-4">
                  <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Reward Menunggu</p>
                  <span className={`material-symbols-outlined text-[20px] p-1.5 rounded-lg ${data?.pendingRewards > 0 ? 'bg-amber-500/20 text-amber-400' : 'bg-emerald-500/20 text-emerald-400'}`}>
                    {data?.pendingRewards > 0 ? 'pending_actions' : 'task_alt'}
                  </span>
                </div>
                <h3 className="text-[40px] font-black leading-none">{data?.pendingRewards || 0}</h3>
                <button onClick={() => navigate('/admin/rewards')} className="mt-3 text-[12px] font-bold text-slate-300 hover:text-white flex items-center gap-1 transition-colors">
                  {data?.pendingRewards > 0 ? 'Proses sekarang' : 'Semua sudah diproses'}
                  <span className="material-symbols-outlined text-[15px]">arrow_forward</span>
                </button>
              </div>
            </div>

            {/* Recent Activity */}
            <div className="bg-white rounded-[24px] shadow-sm border border-slate-200/80 p-6 hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between mb-5">
                <h2 className="text-[14px] font-bold text-slate-900 uppercase tracking-wider">Aktivitas Terbaru</h2>
                <button onClick={() => navigate('/admin/complaints')} className="text-[12px] font-bold text-[#064E3B] hover:underline">Lihat Semua →</button>
              </div>
              <div className="space-y-3">
                {data?.recentActivity?.length > 0 ? data.recentActivity.map((activity) => {
                  const cfg = activityConfig[activity.type] || activityConfig.deposit;
                  return (
                    <div key={activity.id} className="flex items-start gap-4 p-3.5 rounded-xl border border-slate-100 hover:bg-slate-50 transition-colors">
                      <div className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${cfg.bg}`}>
                        <span className="material-symbols-outlined text-[17px]">{cfg.icon}</span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="text-[13px] font-bold text-slate-900">{activity.user}</h4>
                        <p className="text-[12px] text-slate-500 mt-0.5 truncate">{activity.action}</p>
                      </div>
                      <div className="flex flex-col items-end gap-1 shrink-0">
                        <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${statusConfig[activity.status] || 'text-slate-600 bg-slate-100'}`}>{activity.status}</span>
                        <span className="text-[10px] text-slate-400">{new Date(activity.time).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}</span>
                      </div>
                    </div>
                  );
                }) : (
                  <div className="p-8 text-center text-slate-400 text-[13px]">Belum ada aktivitas terbaru.</div>
                )}
              </div>
            </div>
          </div>

          {/* Right Sidebar */}
          <div className="w-full xl:w-[280px] flex flex-col gap-5">

            <button 
              onClick={() => setIsBroadcastModalOpen(true)}
              className="w-full bg-[#064E3B] hover:bg-emerald-800 text-white font-bold py-4 rounded-[24px] shadow-sm hover:shadow-md transition-all flex items-center justify-center gap-3 relative overflow-hidden group"
            >
              <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300"></div>
              <span className="material-symbols-outlined text-[24px] relative z-10">campaign</span>
              <span className="relative z-10">Broadcast Notifikasi</span>
            </button>

            {/* Urgent Tasks */}
            <div className="bg-white rounded-[24px] shadow-sm border border-slate-200/80 p-6 hover:shadow-md transition-shadow">
              <h2 className="text-[13px] font-bold text-slate-900 uppercase tracking-wider mb-4">Tugas Mendesak</h2>
              <div className="space-y-3">
                <div onClick={() => navigate('/admin/deposits')} className="flex items-center gap-3 bg-slate-50 px-6 py-5 rounded-xl border border-slate-100 cursor-pointer hover:border-amber-300 hover:bg-amber-50/50 transition-all">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${data?.pendingPickups > 0 ? 'bg-amber-100 text-amber-600' : 'bg-emerald-100 text-emerald-600'}`}>
                    <span className="material-symbols-outlined text-[20px]">{data?.pendingPickups > 0 ? 'local_shipping' : 'task_alt'}</span>
                  </div>
                  <div className="flex-1">
                    <h4 className="text-[13px] font-bold text-slate-900">{data?.pendingPickups || 0} Antrian Petugas</h4>
                    <p className="text-[11px] text-slate-500">{data?.pendingPickups > 0 ? 'Penjemputan pending' : 'Antrian bersih'}</p>
                  </div>
                  <span className="material-symbols-outlined text-slate-400">chevron_right</span>
                </div>

                <div onClick={() => navigate('/admin/marketplace')} className="flex items-center gap-3 bg-slate-50 px-6 py-5 rounded-xl border border-slate-100 cursor-pointer hover:border-purple-300 hover:bg-purple-50/50 transition-all">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 bg-purple-100 text-purple-600">
                    <span className="material-symbols-outlined text-[20px]">storefront</span>
                  </div>
                  <div className="flex-1">
                    <h4 className="text-[13px] font-bold text-slate-900">{data?.activeProducts || 0} Produk Mitra</h4>
                    <p className="text-[11px] text-slate-500">Aktif di marketplace</p>
                  </div>
                  <span className="material-symbols-outlined text-slate-400">chevron_right</span>
                </div>

                <div onClick={() => navigate('/admin/rewards')} className="flex items-center gap-3 bg-slate-50 px-6 py-5 rounded-xl border border-slate-100 cursor-pointer hover:border-[#064E3B]/30 hover:bg-emerald-50/50 transition-all">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${data?.pendingRewards > 0 ? 'bg-amber-100 text-amber-600' : 'bg-emerald-100 text-emerald-600'}`}>
                    <span className="material-symbols-outlined text-[20px]">{data?.pendingRewards > 0 ? 'hourglass_top' : 'task_alt'}</span>
                  </div>
                  <div className="flex-1">
                    <h4 className="text-[13px] font-bold text-slate-900">{data?.pendingRewards || 0} Validasi Reward</h4>
                    <p className="text-[11px] text-slate-500">{data?.pendingRewards > 0 ? 'Perlu disetujui' : 'Sudah selesai'}</p>
                  </div>
                  <span className="material-symbols-outlined text-slate-400">chevron_right</span>
                </div>

                <div onClick={() => navigate('/admin/complaints')} className="flex items-center gap-3 bg-slate-50 px-6 py-5 rounded-xl border border-slate-100 cursor-pointer hover:border-amber-300 hover:bg-amber-50/50 transition-all">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${data?.pendingComplaints > 0 ? 'bg-red-100 text-red-600' : 'bg-emerald-100 text-emerald-600'}`}>
                    <span className="material-symbols-outlined text-[20px]">{data?.pendingComplaints > 0 ? 'report_problem' : 'check_circle'}</span>
                  </div>
                  <div className="flex-1">
                    <h4 className="text-[13px] font-bold text-slate-900">{data?.pendingComplaints || 0} Laporan Warga</h4>
                    <p className="text-[11px] text-slate-500">{data?.pendingComplaints > 0 ? 'Belum ditangani' : 'Tidak ada laporan baru'}</p>
                  </div>
                  <span className="material-symbols-outlined text-slate-400">chevron_right</span>
                </div>

                <div onClick={() => navigate('/admin/locations')} className="flex items-center gap-3 bg-slate-50 px-6 py-5 rounded-xl border border-slate-100 cursor-pointer hover:border-blue-300 hover:bg-blue-50/50 transition-all">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 bg-blue-100 text-blue-600">
                    <span className="material-symbols-outlined text-[20px]">location_on</span>
                  </div>
                  <div className="flex-1">
                    <h4 className="text-[13px] font-bold text-slate-900">{data?.totalLocations || 0} Lokasi Aktif</h4>
                    <p className="text-[11px] text-slate-500">Bank Sampah & Smart Bin</p>
                  </div>
                  <span className="material-symbols-outlined text-slate-400">chevron_right</span>
                </div>
              </div>
            </div>

            {/* Quick Stats */}
            <div className="bg-[#064E3B] rounded-[24px] p-6 text-white shadow-sm hover:shadow-md transition-shadow">
              <h2 className="text-[12px] font-bold text-emerald-300 uppercase tracking-wider mb-4">Dampak Lingkungan</h2>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-[16px] text-emerald-300">co2</span>
                    <span className="text-[13px] text-emerald-100">Karbon Dikurangi</span>
                  </div>
                  <span className="font-bold text-white">{data?.carbonOffset || 0} kg</span>
                </div>
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-[16px] text-emerald-300">recycling</span>
                    <span className="text-[13px] text-emerald-100">Total Didaur Ulang</span>
                  </div>
                  <span className="font-bold text-white">{data?.totalWeight || 0} kg</span>
                </div>
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-[16px] text-emerald-300">person</span>
                    <span className="text-[13px] text-emerald-100">Warga Aktif</span>
                  </div>
                  <span className="font-bold text-white">{data?.totalUsers || 0}</span>
                </div>
              </div>
            </div>

          </div>
        </div>
      </main>

      {/* Broadcast Modal */}
      {isBroadcastModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/40 px-6 py-5 backdrop-blur-sm">
          <div className="bg-white rounded-[32px] p-6 md:p-8 w-full max-w-lg shadow-2xl relative">
            <button onClick={() => setIsBroadcastModalOpen(false)} className="absolute top-6 right-6 text-slate-400 hover:text-slate-900 transition-colors w-8 h-8 flex items-center justify-center bg-slate-100 rounded-full hover:bg-slate-200">
              <span className="material-symbols-outlined">close</span>
            </button>
            <div className="flex items-center gap-4 mb-6">
              <div className="w-12 h-12 rounded-xl bg-amber-100 text-amber-600 flex items-center justify-center">
                <span className="material-symbols-outlined text-[24px]">campaign</span>
              </div>
              <div>
                <h3 className="text-xl font-bold text-slate-900">Kirim Pengumuman</h3>
                <p className="text-[13px] text-slate-500">Notifikasi akan dikirim ke semua atau role spesifik.</p>
              </div>
            </div>
            
            <form onSubmit={handleBroadcast} className="flex flex-col gap-4">
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1">Target Pengguna</label>
                <select value={broadcastForm.targetRole} onChange={e => setBroadcastForm({...broadcastForm, targetRole: e.target.value})} className="w-full border-2 border-slate-200 rounded-xl px-4 py-2.5 focus:border-[#064E3B] outline-none">
                  <option value="semua">Semua Pengguna (Warga, Petugas, Mitra)</option>
                  <option value="warga">Hanya Warga</option>
                  <option value="petugas">Hanya Petugas</option>
                  <option value="mitra">Hanya Mitra</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1">Judul Notifikasi</label>
                <input required type="text" value={broadcastForm.title} onChange={e => setBroadcastForm({...broadcastForm, title: e.target.value})} className="w-full border-2 border-slate-200 rounded-xl px-4 py-2.5 focus:border-[#064E3B] outline-none" placeholder="e.g. Promo Tukar Poin" />
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1">Pesan Lengkap</label>
                <textarea required rows="4" value={broadcastForm.message} onChange={e => setBroadcastForm({...broadcastForm, message: e.target.value})} className="w-full border-2 border-slate-200 rounded-xl px-4 py-2.5 focus:border-[#064E3B] outline-none" placeholder="Tuliskan pengumuman lengkap Anda di sini..."></textarea>
              </div>
              <div className="flex justify-end gap-3 mt-4">
                <button type="button" onClick={() => setIsBroadcastModalOpen(false)} className="px-5 py-2.5 rounded-xl font-bold text-slate-600 hover:bg-slate-100 transition-colors">Batal</button>
                <button type="submit" disabled={isBroadcasting} className="px-6 py-2.5 rounded-xl font-bold bg-[#064E3B] text-white hover:bg-emerald-800 transition-all shadow-md disabled:opacity-50 flex items-center gap-2">
                  {isBroadcasting ? <span className="material-symbols-outlined animate-spin text-[18px]">progress_activity</span> : <span className="material-symbols-outlined text-[18px]">send</span>}
                  {isBroadcasting ? 'Mengirim...' : 'Kirim Broadcast'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminLayout>
  );
};

export default AdminDashboard;
