import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { signOut } from '../../lib/auth-client';
import api from '../../lib/api';

const PetugasDashboard = () => {
  const navigate = useNavigate();
  const { profile } = useAuth();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [pendingDeposits, setPendingDeposits] = useState([]);
  const [todayStats, setTodayStats] = useState({ count: 0, totalWeight: 0, totalPoints: 0 });
  const [isLoading, setIsLoading] = useState(true);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    fetchPendingDeposits();
  }, [activeTab]);

  const fetchPendingDeposits = async () => {
    setIsLoading(true);
    try {
      const [pendingRes, completedRes] = await Promise.all([
        api.get('/deposits/all-pending'),
        api.get('/deposits/completed-today').catch(() => ({ data: { summary: { count: 0, totalWeight: 0 } } }))
      ]);
      setPendingDeposits(pendingRes.data);
      if (completedRes.data?.summary) {
        setTodayStats(completedRes.data.summary);
      }
    } catch (err) {
      console.error('Failed to fetch deposits', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerify = async (id) => {
    try {
      await api.post(`/deposits/${id}/complete`);
      fetchPendingDeposits();
    } catch (err) {
      alert('Gagal memverifikasi: ' + (err.response?.data?.error || err.message));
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

  const getLinkClass = (tab) => {
    if (activeTab === tab) {
      return "flex items-center gap-3 px-4 py-3 text-[#064E3B] bg-emerald-50 rounded-xl font-bold transition-all shadow-sm";
    }
    return "flex items-center gap-3 px-4 py-3 text-slate-500 hover:bg-slate-50/50 hover:translate-x-1 transition-transform duration-200 rounded-xl font-medium";
  };

  const renderQueueTable = () => (
    <div className="bg-white rounded-3xl shadow-sm border border-slate-200/80 overflow-hidden">
      <div className="p-6 md:p-8 border-b border-slate-200/80 flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 bg-slate-50/50">
        <div>
          <h3 className="tracking-tight text-xl font-extrabold text-slate-900">Antrian Setoran Warga</h3>
          <p className="text-slate-500 text-sm mt-1">Daftar setoran sampah yang menunggu validasi petugas.</p>
        </div>
        <button onClick={fetchPendingDeposits} className="bg-slate-100 hover:bg-slate-50 text-slate-900 font-bold px-4 py-2.5 rounded-xl shadow-sm transition-transform active:scale-95 flex items-center justify-center gap-2 text-sm w-full sm:w-auto">
          <span className="material-symbols-outlined text-lg">sync</span>
          Segarkan Data
        </button>
      </div>
      
      <div className="p-0">
        {isLoading ? (
          <div className="p-16 text-center text-[#064E3B]">
            <span className="material-symbols-outlined animate-spin text-5xl mb-3">autorenew</span>
            <p className="font-medium">Mensinkronisasi antrian...</p>
          </div>
        ) : pendingDeposits.length === 0 ? (
          <div className="p-16 text-center text-slate-500 flex flex-col items-center">
            <div className="w-20 h-20 bg-[#064E3B]/10 text-[#064E3B] rounded-full flex items-center justify-center mb-4">
              <span className="material-symbols-outlined text-5xl ">task_alt</span>
            </div>
            <h4 className="text-lg font-bold text-slate-900 mb-1">Antrian Bersih!</h4>
            <p className="max-w-md">Tidak ada setoran yang menunggu verifikasi saat ini. Pekerjaan luar biasa!</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse whitespace-nowrap md:whitespace-normal">
              <thead>
                <tr className="bg-white text-slate-500 border-b border-slate-200/80 text-sm">
                  <th className="p-5 font-bold">Informasi Warga</th>
                  <th className="p-5 font-bold">Metode Layanan</th>
                  <th className="p-5 font-bold">Rincian Sampah</th>
                  <th className="p-5 font-bold text-right">Tindakan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/20">
                {pendingDeposits.map(deposit => (
                  <tr key={deposit.id} className="hover:bg-white transition-colors group">
                    <td className="p-5">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-900 flex items-center justify-center font-bold shrink-0">
                          {deposit.user?.name ? deposit.user.name.charAt(0).toUpperCase() : 'W'}
                        </div>
                        <div>
                          <div className="font-bold text-slate-900 text-base">{deposit.user?.name || 'Anonim'}</div>
                          <div className="text-xs text-slate-500 mt-0.5">{new Date(deposit.createdAt).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' })}</div>
                        </div>
                      </div>
                    </td>
                    <td className="p-5">
                      <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold capitalize ${
                        deposit.method === 'pickup' 
                          ? 'bg-[#FFF3E0] text-[#E65100] border border-[#FFCC80]' 
                          : 'bg-[#E3F2FD] text-[#0D47A1] border border-[#90CAF9]'
                      }`}>
                        <span className="material-symbols-outlined text-[14px] ">
                          {deposit.method === 'pickup' ? 'local_shipping' : 'storefront'}
                        </span>
                        {deposit.method}
                      </span>
                    </td>
                    <td className="p-5">
                      <div className="flex flex-col gap-1.5">
                        <div className="font-bold text-[#064E3B] text-sm bg-[#064E3B]/10 w-fit px-2 py-0.5 rounded">Total: {deposit.totalWeight} kg</div>
                        <div className="text-xs text-slate-500">
                          {deposit.items?.map((item, i) => (
                            <span key={i} className="inline-block mr-2 bg-white py-0.5 px-1.5 rounded">
                              {item.category?.name} ({item.weightKg}kg)
                            </span>
                          ))}
                        </div>
                      </div>
                    </td>
                    <td className="p-5 text-right">
                      <button 
                        onClick={() => handleVerify(deposit.id)}
                        className="bg-[#064E3B] hover:bg-[#004d22] text-white px-4 py-2.5 rounded-xl font-bold shadow-md shadow-[#064E3B]/20 transition-transform active:scale-95 flex items-center gap-2 ml-auto"
                      >
                        <span className="material-symbols-outlined text-[18px] ">check_circle</span>
                        Verifikasi
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );

  const renderDashboard = () => (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Welcome Banner */}
      <div className="bg-[#064E3B] text-white p-8 md:p-10 rounded-[32px] mb-8 relative overflow-hidden">
        <div className="absolute -right-10 -top-10 w-40 h-40 bg-white/10 rounded-full blur-3xl"></div>
        <div className="absolute right-20 bottom-0 w-32 h-32 bg-emerald-100/20 rounded-full blur-2xl"></div>
        
        <div className="relative z-10">
          <h2 className="text-3xl md:text-4xl font-black mb-2 tracking-tight tracking-tight">Halo, {profile?.name || 'Petugas'}! 👋</h2>
          <p className="text-white/80 text-lg max-w-xl">Selamat bertugas hari ini. Mari kita wujudkan Kadia yang bersih, asri, dan bebas dari sampah.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white p-6 md:p-8 rounded-[32px] shadow-sm border border-slate-200/80 hover:border-[#064E3B]/30 transition-colors relative overflow-hidden group">
          <div className="absolute -right-4 -top-4 w-24 h-24 bg-[#064E3B]/5 rounded-full group-hover:scale-150 transition-transform duration-500"></div>
          <div className="w-14 h-14 bg-emerald-50 text-[#064E3B] flex items-center justify-center rounded-2xl mb-6 relative z-10 shadow-sm">
            <span className="material-symbols-outlined text-3xl ">pending_actions</span>
          </div>
          <div className="relative z-10">
            <p className="text-slate-500 font-medium text-sm mb-1 uppercase tracking-wider">Perlu Diverifikasi</p>
            <h3 className="text-4xl font-black text-slate-900 ">{pendingDeposits.length}</h3>
          </div>
        </div>

        <div className="bg-white p-6 md:p-8 rounded-[32px] shadow-sm border border-slate-200/80 hover:border-secondary/30 transition-colors relative overflow-hidden group">
          <div className="absolute -right-4 -top-4 w-24 h-24 bg-emerald-100/20 rounded-full group-hover:scale-150 transition-transform duration-500"></div>
          <div className="w-14 h-14 bg-emerald-100 text-emerald-900 flex items-center justify-center rounded-2xl mb-6 relative z-10 shadow-sm">
            <span className="material-symbols-outlined text-3xl ">task_alt</span>
          </div>
          <div className="relative z-10">
            <p className="text-slate-500 font-medium text-sm mb-1 uppercase tracking-wider">Selesai Hari Ini</p>
            <h3 className="text-4xl font-black text-slate-900 ">{todayStats.count}</h3>
          </div>
        </div>

        <div className="bg-white p-6 md:p-8 rounded-[32px] shadow-sm border border-slate-200/80 hover:border-[#0284c7]/30 transition-colors relative overflow-hidden group">
          <div className="absolute -right-4 -top-4 w-24 h-24 bg-[#e0f2fe] rounded-full group-hover:scale-150 transition-transform duration-500"></div>
          <div className="w-14 h-14 bg-[#e0f2fe] text-[#0369a1] flex items-center justify-center rounded-2xl mb-6 relative z-10 shadow-sm">
            <span className="material-symbols-outlined text-3xl ">scale</span>
          </div>
          <div className="relative z-10">
            <p className="text-slate-500 font-medium text-sm mb-1 uppercase tracking-wider">Total Berat (Kg)</p>
            <h3 className="text-4xl font-black text-slate-900 ">{todayStats.totalWeight}</h3>
          </div>
        </div>
      </div>

      <h3 className="tracking-tight text-2xl font-bold text-slate-900 mb-6 ml-2">Antrian Terbaru</h3>
      {renderQueueTable()}
    </div>
  );

  const renderPetaRute = () => {
    const pickupDeposits = pendingDeposits.filter(d => d.method === 'pickup');
    
    return (
      <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
        <div className="bg-white p-6 md:p-10 rounded-[32px] shadow-sm border border-slate-200/80 relative overflow-hidden">
          {/* Map background pattern */}
          <div className="absolute inset-0 opacity-[0.03] pointer-events-none" style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, black 1px, transparent 0)', backgroundSize: '24px 24px' }}></div>
          
          <div className="relative z-10">
            <div className="flex flex-col md:flex-row justify-between md:items-end mb-8 gap-4">
              <div>
                <h3 className="tracking-tight text-3xl font-extrabold text-slate-900 flex items-center gap-3">
                  <div className="w-12 h-12 bg-[#064E3B]/10 text-[#064E3B] rounded-xl flex items-center justify-center">
                    <span className="material-symbols-outlined  text-2xl">route</span>
                  </div>
                  Peta Rute Jemputan
                </h3>
                <p className="text-slate-500 mt-2 max-w-2xl">Daftar lokasi penjemputan sampah warga (Pick-up) yang dijadwalkan hari ini. Selesaikan rute secara berurutan untuk efisiensi.</p>
              </div>
              
              <div className="bg-white py-2 px-4 rounded-xl flex items-center gap-2 border border-slate-200/80 shrink-0 w-fit">
                 <span className="material-symbols-outlined text-[#064E3B]">local_shipping</span>
                 <span className="font-bold text-slate-900">{pickupDeposits.length} Titik Tersisa</span>
              </div>
            </div>
            
            {pickupDeposits.length === 0 ? (
              <div className="p-12 text-center text-slate-500 border-2 border-dashed border-slate-300/40 rounded-3xl bg-slate-50/50">
                <span className="material-symbols-outlined text-6xl mb-4 text-slate-300">where_to_vote</span>
                <h4 className="text-xl font-bold text-slate-900 mb-2">Semua Rute Selesai!</h4>
                <p className="max-w-md mx-auto">Tidak ada tugas penjemputan (Pickup) yang tersisa. Anda dapat beristirahat sejenak atau memeriksa antrian Drop-off.</p>
              </div>
            ) : (
              <div className="relative">
                {/* Vertical Line for Timeline */}
                <div className="absolute left-6 md:left-8 top-8 bottom-8 w-1 bg-outline-variant/30 rounded-full hidden sm:block"></div>
                
                <div className="space-y-6">
                  {pickupDeposits.map((deposit, idx) => (
                    <div key={deposit.id} className="relative flex flex-col sm:flex-row gap-4 sm:gap-6 group">
                      
                      {/* Timeline Node */}
                      <div className="hidden sm:flex flex-col items-center z-10 mt-2 shrink-0">
                        <div className="w-14 h-14 bg-white border-4 border-[#064E3B] text-[#064E3B] font-bold rounded-full flex items-center justify-center shadow-md group-hover:bg-[#064E3B] group-hover:text-white transition-colors text-lg">
                          {idx + 1}
                        </div>
                      </div>

                      {/* Card Content */}
                      <div className="flex-1 bg-white border border-slate-200/80 p-6 md:p-8 rounded-[24px] shadow-sm hover:shadow-md hover:border-[#064E3B]/40 transition-all">
                        <div className="flex flex-col md:flex-row md:justify-between md:items-start gap-6">
                          
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-3">
                              <span className="bg-emerald-100/30 text-emerald-900 px-3 py-1 rounded-lg text-xs font-bold uppercase tracking-wide">
                                Titik {idx + 1}
                              </span>
                              <span className="text-slate-500 text-sm font-medium flex items-center gap-1">
                                <span className="material-symbols-outlined text-[16px]">schedule</span>
                                {deposit.pickupDate ? new Date(deposit.pickupDate).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long' }) : 'Hari ini'} • {deposit.pickupTime || 'Pagi'}
                              </span>
                            </div>
                            
                            <h4 className=" text-xl font-bold text-slate-900 mb-2">{deposit.user?.name || 'Anonim'}</h4>
                            
                            <div className="flex items-start gap-2 bg-white p-4 rounded-2xl mb-4 border border-slate-200/80">
                              <span className="material-symbols-outlined text-[#064E3B] mt-0.5 ">location_on</span>
                              <p className="text-slate-500 font-medium leading-relaxed">{deposit.pickupAddress || 'Alamat tidak dicantumkan'}</p>
                            </div>
                            
                            <div className="flex flex-wrap gap-2">
                               <div className="bg-white py-1.5 px-3 rounded-lg text-sm font-medium text-slate-900 border border-slate-200/80 flex items-center gap-1.5">
                                 <span className="material-symbols-outlined text-[16px]">scale</span>
                                 Total: {deposit.totalWeight} kg
                               </div>
                               <div className="bg-white py-1.5 px-3 rounded-lg text-sm font-medium text-slate-900 border border-slate-200/80 flex items-center gap-1.5">
                                 <span className="material-symbols-outlined text-[16px]">payments</span>
                                 {deposit.paymentMethod?.toUpperCase() || 'COD'}
                               </div>
                            </div>
                          </div>
                          
                          <div className="shrink-0 flex items-center md:items-start w-full md:w-auto">
                            <button 
                              onClick={() => handleVerify(deposit.id)}
                              className="w-full md:w-auto bg-[#064E3B] hover:bg-[#004d22] text-white px-6 py-4 rounded-xl font-bold shadow-lg shadow-[#064E3B]/20 transition-transform active:scale-95 flex items-center justify-center gap-2 text-base group-hover:-translate-y-1"
                            >
                              <span className="material-symbols-outlined ">check_circle</span> 
                              Tandai Selesai
                            </button>
                          </div>

                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="h-screen w-full bg-[#f4f7f6] flex overflow-hidden selection:bg-[#064E3B]/20 selection:text-[#064E3B] font-sans">
      {/* Overlay for Mobile Menu */}
      {isMobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[60] md:hidden"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar — flex */}
      <aside className={`absolute md:relative left-0 top-0 h-full flex flex-col py-8 px-5 gap-4 bg-white w-[280px] shrink-0 shadow-2xl md:shadow-sm z-[70] md:z-30 border-r border-slate-200/80 transition-transform duration-300 ease-in-out ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}`}>
        
        {/* Brand Header */}
        <div className="flex items-center gap-3 px-3 mb-4 shrink-0">
          <div className="w-12 h-12 rounded-2xl bg-[#064E3B] flex items-center justify-center text-white font-bold shadow-md shadow-[#064E3B]/20">
            <span className="material-symbols-outlined text-2xl ">local_shipping</span>
          </div>
          <div>
            <h1 className="text-2xl font-black text-[#064E3B] leading-none tracking-tight tracking-tight">Panel Petugas</h1>
            <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mt-1">EcoKadia App</p>
          </div>
        </div>
        
        {/* Navigation Tabs */}
        <nav className="flex-1 flex flex-col gap-2 overflow-y-auto pr-1 pb-4">
          <div className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 px-4 mt-2">Menu Utama</div>
          <button 
            onClick={() => { setActiveTab('dashboard'); setIsMobileMenuOpen(false); }} 
            className={getLinkClass('dashboard')}
          >
            <span className={`material-symbols-outlined ${activeTab === 'dashboard' ? '' : ''}`}>dashboard</span>
            Ringkasan
          </button>
          
          <div className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 px-4 mt-6">Tugas Operasional</div>
          <button 
            onClick={() => { setActiveTab('antrian'); setIsMobileMenuOpen(false); }} 
            className={getLinkClass('antrian')}
          >
            <span className={`material-symbols-outlined ${activeTab === 'antrian' ? '' : ''}`}>list_alt</span>
            Daftar Antrian
            {pendingDeposits.length > 0 && activeTab !== 'antrian' && (
              <span className="ml-auto bg-red-500 text-white text-[10px] font-black px-2 py-0.5 rounded-full">{pendingDeposits.length}</span>
            )}
          </button>
          <button 
            onClick={() => { setActiveTab('peta'); setIsMobileMenuOpen(false); }} 
            className={getLinkClass('peta')}
          >
            <span className={`material-symbols-outlined ${activeTab === 'peta' ? '' : ''}`}>map</span>
            Peta Rute Jemput
            {pendingDeposits.filter(d => d.method === 'pickup').length > 0 && activeTab !== 'peta' && (
              <span className="ml-auto w-2 h-2 bg-red-500 rounded-full"></span>
            )}
          </button>
        </nav>

        {/* Footer Actions */}
        <div className="shrink-0 pt-4 border-t border-slate-200/80 px-2">
          <button onClick={handleLogout} className="w-full flex items-center justify-center gap-2 p-3.5 rounded-xl text-red-600 hover:bg-red-50 transition-colors font-bold group">
            <span className="material-symbols-outlined group-hover:-translate-x-1 transition-transform">logout</span>
            Akhiri Sesi
          </button>
        </div>
      </aside>

      {/* Main Content Area — offset by sidebar width on desktop */}
      <div className="flex-1 flex flex-col relative h-full overflow-y-auto bg-[#f4f7f6]">
        
        {/* TopAppBar — sticky to viewport top */}
        <header className="sticky top-0 z-40 flex justify-between items-center px-5 md:px-10 py-4 bg-white/80 backdrop-blur-xl border-b border-slate-200/80 shadow-sm shrink-0">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setIsMobileMenuOpen(true)} 
              className="md:hidden text-slate-900 p-2 rounded-xl hover:bg-slate-100 transition-colors"
            >
              <span className="material-symbols-outlined">menu</span>
            </button>
            <h2 className="tracking-tight text-xl md:text-2xl font-black text-slate-900 capitalize tracking-wide hidden sm:block">
              {activeTab === 'dashboard' ? 'Ringkasan Tugas' : activeTab === 'antrian' ? 'Antrian Setoran' : 'Peta Rute Operasional'}
            </h2>
          </div>
          
          <div className="flex items-center gap-4">
             <div className="text-right hidden sm:block">
               <p className="text-sm font-bold text-slate-900 leading-tight">{profile?.name || 'Petugas Kebersihan'}</p>
               <p className="text-xs text-slate-500 font-medium">Tim Lapangan</p>
             </div>
             <div className="w-12 h-12 rounded-full bg-emerald-100 border-[3px] border-surface shadow-md overflow-hidden shrink-0">
               <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${profile?.name || 'Petugas'}&backgroundColor=c0aede,ffdfbf,d1d4f9`} alt="Petugas" className="w-full h-full object-cover"/>
             </div>
          </div>
        </header>

        {/* Dynamic View Area */}
        <main className="flex-1 p-4 sm:p-6 md:p-10 max-w-[1600px] w-full mx-auto">
          {activeTab === 'dashboard' && renderDashboard()}
          {activeTab === 'antrian' && renderQueueTable()}
          {activeTab === 'peta' && renderPetaRute()}
        </main>

      </div>
    </div>
  );
};

export default PetugasDashboard;

