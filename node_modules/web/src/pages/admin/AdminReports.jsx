import { useState, useEffect } from 'react';
import AdminLayout from '../../components/AdminLayout';
import { motion } from 'framer-motion';
import api from '../../lib/api';

const AdminReports = () => {
  const [data, setData] = useState({
    monthlyData: [],
    composition: [],
    topKelurahans: [],
    summary: { totalWeightAll: 0, totalDepositsAll: 0, avgWeight: 0 }
  });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchReports = async () => {
      try {
        const res = await api.get('/admin/reports');
        setData(res.data);
      } catch (error) {
        console.error('Failed to fetch reports data:', error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchReports();
  }, []);
  
  const maxWeight = data.monthlyData.length > 0 ? Math.max(...data.monthlyData.map((d) => d.weight), 1) : 1;

  if (isLoading) {
    return (
      <AdminLayout activePage="reports">
        <div className="flex items-center justify-center min-h-screen">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#064E3B]"></div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout activePage="reports">
      <main className="p-8 md:p-12 lg:p-16 xl:px-24 w-full max-w-7xl mx-auto">
        <header className="mb-8 flex flex-col md:flex-row md:items-start justify-between gap-6">
          <div>
            <h1 className="text-[26px] font-bold text-slate-900 tracking-tight mb-1">Statistik & Laporan</h1>
            <p className="text-[13px] text-slate-500 font-medium">Data komprehensif dampak lingkungan dan aktivitas warga Kadia.</p>
          </div>
        </header>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">
          <div className="bg-gradient-to-br from-[#064E3B] to-emerald-600 p-6 rounded-[24px] text-white shadow-md hover:shadow-lg transition-shadow">
            <p className="text-[11px] font-bold text-emerald-200 uppercase tracking-wider mb-2">Total Sampah Disetor</p>
            <h3 className="text-[36px] font-black leading-none">{data.summary?.totalWeightAll || 0}<span className="text-[16px] font-medium text-emerald-200 ml-1">kg</span></h3>
            <p className="text-emerald-300 text-[12px] mt-2">Dari semua setoran selesai</p>
          </div>
          <div className="bg-white p-6 rounded-[24px] border border-slate-200/80 shadow-sm hover:shadow-md transition-shadow">
            <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2">Total Transaksi Setoran</p>
            <h3 className="text-[36px] font-black text-slate-900 leading-none">{data.summary?.totalDepositsAll || 0}</h3>
            <p className="text-slate-400 text-[12px] mt-2">Setoran berhasil divalidasi</p>
          </div>
          <div className="bg-white p-6 rounded-[24px] border border-slate-200/80 shadow-sm hover:shadow-md transition-shadow">
            <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2">Rata-rata per Setoran</p>
            <h3 className="text-[36px] font-black text-slate-900 leading-none">{data.summary?.avgWeight || 0}<span className="text-[16px] font-medium text-slate-400 ml-1">kg</span></h3>
            <p className="text-slate-400 text-[12px] mt-2">Berat rata-rata tiap transaksi</p>
          </div>
        </div>

        {/* Bar Chart: Waste Collection Trends */}
        <div className="bg-white p-8 rounded-[24px] shadow-sm border border-slate-200/80 mb-8">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-[16px] font-bold text-slate-900">Tren Pengumpulan Sampah</h2>
              <p className="text-[12px] text-slate-500 font-medium mt-1">Volume bulanan dalam Kilogram (6 bulan terakhir)</p>
            </div>
          </div>
          
          {data.monthlyData.every(d => d.weight === 0) ? (
            <div className="flex flex-col items-center justify-center h-[200px] text-slate-400">
              <span className="material-symbols-outlined text-[48px] mb-3 opacity-40">bar_chart</span>
              <p className="font-medium text-[14px]">Belum ada data setoran yang selesai.</p>
              <p className="text-[12px] mt-1">Data akan muncul setelah ada setoran divalidasi.</p>
            </div>
          ) : (
            <div className="flex items-end justify-between h-[280px] gap-3 pt-4 border-b border-slate-100">
              {data.monthlyData.map((d, idx) => {
                const heightPercentage = maxWeight > 0 ? (d.weight / maxWeight) * 100 : 0;
                return (
                  <div key={idx} className="flex flex-col items-center flex-1 group">
                    <div className="relative w-full flex justify-center h-full items-end">
                      <motion.div
                        initial={{ height: 0 }}
                        animate={{ height: `${heightPercentage}%` }}
                        transition={{ duration: 0.8, delay: idx * 0.1, type: 'spring' }}
                        className="w-full max-w-[64px] bg-gradient-to-t from-[#064E3B] to-emerald-400 rounded-t-xl relative cursor-pointer opacity-90 group-hover:opacity-100 shadow-sm"
                      >
                        <div className="absolute -top-10 left-1/2 -translate-x-1/2 bg-slate-900 text-white text-[11px] font-bold py-1.5 px-2.5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap shadow-xl z-10 pointer-events-none">
                          {d.weight} kg
                        </div>
                      </motion.div>
                    </div>
                    <span className="text-[12px] font-bold text-slate-500 mt-3">{d.month}</span>
                    <span className="text-[10px] text-slate-400">{d.weight > 0 ? `${d.weight}kg` : '-'}</span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          
          {/* Waste Composition */}
          <div className="bg-white p-8 rounded-[24px] shadow-sm border border-slate-200/80">
            <div className="mb-6">
              <h2 className="text-[16px] font-bold text-slate-900">Komposisi Sampah</h2>
              <p className="text-[12px] text-slate-500 font-medium mt-1">Berdasarkan data nyata dari semua setoran</p>
            </div>
            {data.composition.length > 0 ? (
              <div className="flex flex-col gap-5">
                {data.composition.map((item, idx) => (
                  <div key={idx}>
                    <div className="flex justify-between text-[13px] font-bold mb-2">
                      <span className="text-slate-700 flex items-center gap-2">
                        <span className={`w-2.5 h-2.5 rounded-full inline-block ${item.color}`}></span>
                        {item.name}
                      </span>
                      <span className="text-slate-900 flex items-center gap-2">
                        <span className="text-slate-400 font-normal text-[12px]">{item.weightKg} kg</span>
                        {item.value}%
                      </span>
                    </div>
                    <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${item.value}%` }}
                        transition={{ duration: 1, delay: 0.3 + (idx * 0.1) }}
                        className={`h-full ${item.color} rounded-full`}
                      />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-12 text-slate-400">
                <span className="material-symbols-outlined text-[48px] opacity-40 mb-3">donut_large</span>
                <p className="font-medium">Belum ada data komposisi.</p>
                <p className="text-[12px] mt-1">Muncul setelah warga menyetor sampah.</p>
              </div>
            )}
          </div>

          {/* Top Performing Kelurahans */}
          <div className="bg-white p-8 rounded-[24px] shadow-sm border border-slate-200/80">
            <div className="mb-6">
              <h2 className="text-[16px] font-bold text-slate-900">Kelurahan Teraktif</h2>
              <p className="text-[12px] text-slate-500 font-medium mt-1">Berdasarkan total sampah yang disetor</p>
            </div>
            {data.topKelurahans.length > 0 ? (
              <div className="space-y-5">
                {data.topKelurahans.map((item, idx) => (
                  <div key={idx} className="flex items-center gap-4">
                    <div className={`w-9 h-9 rounded-full flex items-center justify-center text-[13px] font-black shrink-0 ${
                      idx === 0 ? 'bg-amber-100 text-amber-600' : 
                      idx === 1 ? 'bg-slate-200 text-slate-600' : 
                      idx === 2 ? 'bg-orange-100 text-orange-600' : 
                      'bg-slate-100 text-slate-400'
                    }`}>
                      #{idx + 1}
                    </div>
                    <div className="flex-1">
                      <div className="flex justify-between text-[13px] font-bold mb-1.5">
                        <span className="text-slate-900">{item.name}</span>
                        <span className="text-[#064E3B]">{item.value.toLocaleString()} <span className="text-[11px] text-slate-400 font-medium">kg</span></span>
                      </div>
                      <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${item.percentage}%` }}
                          transition={{ duration: 1, delay: 0.5 + (idx * 0.1) }}
                          className={`h-full rounded-full ${idx === 0 ? 'bg-[#064E3B]' : 'bg-emerald-400'}`}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-12 text-slate-400">
                <span className="material-symbols-outlined text-[48px] opacity-40 mb-3">leaderboard</span>
                <p className="font-medium">Belum ada data kelurahan.</p>
                <p className="text-[12px] mt-1">Warga perlu mengisi profil kelurahan mereka.</p>
              </div>
            )}
          </div>
        </div>
      </main>
    </AdminLayout>
  );
};

export default AdminReports;
