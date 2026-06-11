import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import DashboardLayout from '../components/DashboardLayout';
import { useAuth } from '../context/AuthContext';
import api from '../lib/api';

  const Dashboard = () => {
  const navigate = useNavigate();
  const { user, profile, refetchProfile } = useAuth();
  const [totalWeight, setTotalWeight] = useState(0);
  const [recentDeposits, setRecentDeposits] = useState([]);
  const [weeklyHeights, setWeeklyHeights] = useState([0, 0, 0, 0, 0, 0, 0]);
  const [weeklyTotal, setWeeklyTotal] = useState(0);
  const [monthlyWeight, setMonthlyWeight] = useState(0);
  const [leaderboardRank, setLeaderboardRank] = useState(null);
  const [isSetorModalOpen, setIsSetorModalOpen] = useState(false);
  const [isPanduanModalOpen, setIsPanduanModalOpen] = useState(false);
  const [isCalendarModalOpen, setIsCalendarModalOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState(null);
  
  const pickupSchedules = {};
  for (let i = 2; i <= 30; i += 2) {
    pickupSchedules[i] = { pagi: 'Semua Kategori Organik & Kertas', sore: 'Plastik, Kaca, & B3' };
  }
  
  const currentMonthDays = Array.from({ length: 30 }, (_, i) => i + 1);

  const [categories, setCategories] = useState([]);
  const [depositForm, setDepositForm] = useState({ categoryId: '', weightKg: '', method: 'dropoff', pickupDate: null, pickupTime: 'Pagi' });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [toast, setToast] = useState({ show: false, message: '', type: 'success' });
  const [activePickup, setActivePickup] = useState(null);

  const points = profile?.totalPoints || 0;
  
  let currentTier = 'Warga';
  let nextTierPoints = 1000;
  let progressPercentage = (points / 1000) * 100;
  
  if (points >= 10000) {
    currentTier = 'Emas';
    nextTierPoints = points;
    progressPercentage = 100;
  } else if (points >= 5000) {
    currentTier = 'Perak';
    nextTierPoints = 10000;
    progressPercentage = ((points - 5000) / 5000) * 100;
  } else if (points >= 1000) {
    currentTier = 'Perunggu';
    nextTierPoints = 5000;
    progressPercentage = ((points - 1000) / 4000) * 100;
  }

  const fetchDeposits = () => {
    api.get('/deposits')
      .then(res => {
        const deposits = res.data;
        const weight = deposits.reduce((acc, curr) => acc + Number(curr.totalWeight || 0), 0);
        setTotalWeight(weight);
        
        // Sort deposits by descending date and take top 4
        const sorted = [...deposits].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        setRecentDeposits(sorted.slice(0, 4));

        // Calculate Weekly Stats (last 7 days mapping to Mon-Sun)
        const now = new Date();
        const currentDay = now.getDay(); // 0 is Sunday, 1 is Monday
        const mondayOffset = currentDay === 0 ? -6 : 1 - currentDay;
        const monday = new Date(now);
        monday.setDate(now.getDate() + mondayOffset);
        monday.setHours(0,0,0,0);
        
        const weeklyData = [0, 0, 0, 0, 0, 0, 0];
        let weekTotal = 0;
        
        const currentMonth = now.getMonth();
        const currentYear = now.getFullYear();
        let mTotal = 0;

        deposits.forEach(d => {
          const dDate = new Date(d.createdAt);
          if (dDate >= monday) {
            const dayIdx = dDate.getDay() === 0 ? 6 : dDate.getDay() - 1;
            const w = Number(d.totalWeight || 0);
            weeklyData[dayIdx] += w;
            weekTotal += w;
          }
          if (dDate.getMonth() === currentMonth && dDate.getFullYear() === currentYear) {
            mTotal += Number(d.totalWeight || 0);
          }
        });
        
        const maxW = Math.max(...weeklyData, 10);
        const heights = weeklyData.map(w => (w / maxW) * 100);
        
        setWeeklyHeights(heights);
        setWeeklyTotal(weekTotal);
        setMonthlyWeight(mTotal);
      })
      .catch(err => console.error(err));

    api.get('/users/leaderboard')
      .then(res => {
        const lb = res.data;
        const myIndex = lb.findIndex(u => u.id === user.id);
        if (myIndex !== -1) {
          setLeaderboardRank({ rank: myIndex + 1, total: lb.length });
        } else {
          setLeaderboardRank(null);
        }
      })
      .catch(err => console.error(err));
  };

  useEffect(() => {
    let intervalId;
    if (user) {
      fetchDeposits();
      api.get('/deposits/categories')
        .then(res => setCategories(res.data))
        .catch(err => console.error("Gagal memuat kategori", err));

      intervalId = setInterval(() => {
        fetchDeposits();
        if (typeof refetchProfile === 'function') refetchProfile();
      }, 5000);
    }
    return () => {
      if (intervalId) clearInterval(intervalId);
    };
  }, [user, refetchProfile]);

  const showToast = (message, type = 'success') => {
    setToast({ show: true, message, type });
    setTimeout(() => setToast({ show: false, message: '', type: 'success' }), 4000);
  };

  const handleSetorSubmit = async (e) => {
    e.preventDefault();
    if (!depositForm.categoryId || !depositForm.weightKg) {
      showToast('Mohon lengkapi kategori dan berat sampah', 'error');
      return;
    }
    
    setIsSubmitting(true);
    try {
      const payload = {
        method: depositForm.method,
        paymentMethod: 'poin',
        items: [
          { categoryId: depositForm.categoryId, weightKg: Number(depositForm.weightKg) }
        ]
      };
      
      if (depositForm.method === 'pickup') {
         if (depositForm.pickupDate) {
           payload.pickupDate = `2026-06-${depositForm.pickupDate.toString().padStart(2, '0')}`;
         } else {
           payload.pickupDate = new Date().toISOString();
         }
         payload.pickupTime = depositForm.pickupTime === 'Pagi' ? 'Pagi (08:00 - 10:00)' : 'Sore (15:00 - 17:00)'; 
         payload.pickupAddress = profile?.address || "Alamat belum diatur";
      }

      await api.post('/deposits', payload);
      
      showToast('Setoran berhasil dicatat! Terima kasih.');
      setIsSetorModalOpen(false);
      setDepositForm({ categoryId: '', weightKg: '', method: 'dropoff', pickupDate: null, pickupTime: 'Pagi' });
      
      fetchDeposits(); 
      await refetchProfile(); 
      
      if (depositForm.method === 'pickup') {
         setActivePickup({
           status: 'Menuju Lokasi',
           timeRemaining: 15, 
         });
         
         const timer = setInterval(() => {
           setActivePickup(prev => {
             if (!prev) return null;
             if (prev.timeRemaining <= 1) {
               clearInterval(timer);
               showToast('Truk penjemput telah tiba di lokasi Anda!', 'success');
               return null;
             }
             return { ...prev, timeRemaining: prev.timeRemaining - 1 };
           });
         }, 5000); // simulasi 1 menit berkurang tiap 5 detik agar cepat terlihat
      }
      
    } catch (err) {
      console.error(err);
      showToast('Gagal memproses setoran, coba lagi.', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <DashboardLayout activePage="dashboard">
      {/* Dashboard Canvas (Background) */}
      <main className="flex-1 pt-28 pb-24 md:pb-lg px-margin-mobile md:px-margin-desktop bg-surface-bright relative z-0">
        {/* Bento Grid Dashboard */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-lg max-w-7xl mx-auto">
          {/* Active Pickup Banner */}
          <AnimatePresence>
            {activePickup && (
              <motion.div 
                initial={{ opacity: 0, height: 0, scale: 0.95 }}
                animate={{ opacity: 1, height: 'auto', scale: 1 }}
                exit={{ opacity: 0, height: 0, scale: 0.95 }}
                className="col-span-1 md:col-span-12 overflow-hidden"
              >
                <div className="bg-gradient-to-r from-[#1E40AF] to-[#3B82F6] rounded-[24px] p-6 text-white shadow-lg relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-4 mb-4">
                   <div className="absolute right-0 top-0 opacity-10 pointer-events-none -mt-4 -mr-4">
                     <span className="material-symbols-outlined text-[120px]">local_shipping</span>
                   </div>
                   <div className="flex items-center gap-4 relative z-10 w-full md:w-auto">
                     <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center shrink-0 border-2 border-white/30 backdrop-blur-sm">
                       <span className="material-symbols-outlined text-[32px] animate-pulse">local_shipping</span>
                     </div>
                     <div>
                       <h3 className="text-[20px] font-black tracking-tight mb-1">Truk Sedang Menuju Lokasi Anda!</h3>
                       <p className="text-white/80 text-[14px] font-medium flex items-center gap-1">
                         <span className="material-symbols-outlined text-[16px]">pin_drop</span>
                         {profile?.address || 'Alamat Penjemputan'}
                       </p>
                     </div>
                   </div>
                   
                   <div className="relative z-10 bg-black/20 backdrop-blur-md rounded-2xl p-4 w-full md:w-64 border border-white/10 shrink-0">
                     <div className="flex justify-between items-center mb-2">
                       <span className="text-[12px] font-bold text-white/70 uppercase tracking-wider">Estimasi Tiba</span>
                       <span className="text-[12px] bg-white/20 px-2 py-0.5 rounded-full font-bold">{activePickup.timeRemaining} Menit</span>
                     </div>
                     <div className="text-[32px] font-black leading-none mb-1 text-right">
                       {activePickup.timeRemaining}<span className="text-[16px] font-medium ml-1">mnt</span>
                     </div>
                     <div className="w-full bg-white/20 h-1.5 rounded-full overflow-hidden">
                       <motion.div 
                         className="h-full bg-[#34D399] rounded-full"
                         initial={{ width: '10%' }}
                         animate={{ width: `${Math.min(100, Math.max(10, (15 - activePickup.timeRemaining) / 15 * 100))}%` }}
                         transition={{ duration: 1 }}
                       />
                     </div>
                   </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
          {/* Hero Greeting Card */}
          <div className="col-span-1 md:col-span-8 bg-surface-container-lowest rounded-[24px] shadow-[0_4px_20px_-2px_rgba(22,163,74,0.08)] p-5 md:p-lg relative overflow-hidden flex flex-col justify-between min-h-[240px]">
            <div className="absolute right-0 top-0 w-1/2 h-full bg-gradient-to-l from-primary/10 to-transparent pointer-events-none rounded-r-2xl"></div>
            <div className="relative z-10">
              <h2 className="text-[28px] md:text-headline-md font-headline-md font-extrabold text-on-surface mb-xs">Selamat pagi, {user?.name?.split(' ')[0] || 'Sobat'}! 🌱</h2>
              <p className="text-body-md font-body-md text-on-surface-variant mb-md max-w-md">Kecamatan Kadia berterima kasih atas kontribusi Anda. Hari ini adalah hari yang cerah untuk memilah sampah.</p>
            </div>
            <div className="relative z-10 flex flex-wrap gap-sm md:gap-md">
              <button 
                onClick={() => setIsSetorModalOpen(true)}
                className="bg-primary text-on-primary px-4 md:px-lg py-3 rounded-xl font-label-md text-label-md hover:bg-[#004d22] transition-colors shadow-sm flex items-center gap-xs font-bold"
              >
                <span className="material-symbols-outlined">add</span> Setor Sekarang
              </button>
              <button 
                onClick={() => setIsPanduanModalOpen(true)}
                className="border-2 border-primary text-primary px-4 md:px-lg py-3 rounded-xl font-label-md text-label-md hover:bg-primary/5 transition-colors bg-surface-container-lowest font-bold"
              >
                Lihat Panduan
              </button>
            </div>
          </div>

          {/* Environmental Impact Card */}
          <div className="col-span-1 md:col-span-4 bg-primary rounded-[24px] p-5 md:p-lg text-on-primary relative overflow-hidden shadow-[0_4px_20px_-2px_rgba(22,163,74,0.3)] hover:shadow-lg transition-all">
            <div className="absolute -right-8 -bottom-8 opacity-20">
              <span className="material-symbols-outlined text-[120px]">eco</span>
            </div>
            <h3 className="text-label-md font-label-md opacity-90 mb-4 md:mb-lg relative z-10 font-bold">Dampak Anda Bulan Ini</h3>
            <div className="flex items-end gap-sm mb-sm relative z-10">
              <span className="text-[40px] md:text-display-lg font-display-lg font-extrabold leading-none">{monthlyWeight.toFixed(1)}</span>
              <span className="text-headline-sm font-headline-sm mb-1 font-bold">kg</span>
            </div>
            <p className="text-body-md font-body-md opacity-90 mb-4 md:mb-md relative z-10">Sampah berhasil didaur ulang</p>
            <div className="w-full bg-black/20 rounded-full h-2 mt-auto relative z-10">
              <div className="bg-white rounded-full h-2 transition-all duration-1000" style={{ width: `${Math.min(100, Math.max(0, (monthlyWeight / 50) * 100))}%` }}></div>
            </div>
            <p className="text-label-sm font-label-sm mt-2 opacity-80 relative z-10">{Math.round(Math.min(100, Math.max(0, (monthlyWeight / 50) * 100)))}% dari target bulanan (50kg)</p>
          </div>

          {/* Jadwal Jemput Sampah */}
          <div className="col-span-1 md:col-span-4 bg-[#FFFBF0] border border-[#FDE047] rounded-[24px] p-5 md:p-lg relative overflow-hidden shadow-sm hover:shadow-md transition-all">
            <div className="absolute right-0 top-0 opacity-10">
               <span className="material-symbols-outlined text-[100px] -mt-4 -mr-4">local_shipping</span>
            </div>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-[#FEF08A] text-[#A16207] flex items-center justify-center">
                <span className="material-symbols-outlined">calendar_month</span>
              </div>
              <h3 className="text-label-md font-label-md font-bold text-[#854D0E]">Jadwal Jemput</h3>
            </div>
            <h4 className="text-[24px] font-extrabold text-[#713F12] leading-tight mb-1">Besok, 08:00</h4>
            <p className="text-[#A16207] font-medium mb-5">Truk Sampah Organik</p>
            <button 
              onClick={() => setIsCalendarModalOpen(true)}
              className="text-[14px] font-bold text-[#854D0E] bg-[#FEF08A] hover:bg-[#FDE047] px-4 py-2.5 rounded-xl transition-colors w-full shadow-sm active:scale-95 flex items-center justify-center gap-2"
            >
              <span className="material-symbols-outlined text-[18px]">calendar_month</span>
              Lihat Kalender Jemput
            </button>
          </div>

          {/* Reward Progress Card */}
          <div 
            onClick={() => navigate('/reward')}
            className="col-span-1 md:col-span-4 bg-surface-container-lowest rounded-[24px] shadow-[0_4px_20px_-2px_rgba(22,163,74,0.08)] p-5 md:p-lg hover:-translate-y-1 transition-all duration-300 cursor-pointer flex flex-col justify-between border border-outline-variant/10"
          >
            <div>
              <div className="flex justify-between items-start mb-4">
                <h3 className="text-headline-sm font-headline-sm font-bold text-on-surface">Poin Reward</h3>
                <div className="w-10 h-10 rounded-full bg-secondary-container text-on-secondary-container flex items-center justify-center shadow-inner">
                  <span className="material-symbols-outlined">toll</span>
                </div>
              </div>
              <div className="text-[36px] leading-[44px] font-display-lg-mobile font-extrabold text-on-surface mb-xs">{profile?.totalPoints || 0}</div>
              <p className="text-body-md font-body-md text-on-surface-variant mb-4 font-medium">Poin aktif</p>
            </div>
            
            <div>
              <div className="bg-surface-container-low p-sm rounded-xl flex items-center justify-between mb-sm border border-outline-variant/30">
                <div className="flex items-center gap-sm">
                  <div className="w-8 h-8 rounded-lg bg-surface flex items-center justify-center text-primary shadow-sm">
                    <span className="material-symbols-outlined text-sm">military_tech</span>
                  </div>
                  <span className="text-label-md font-label-md text-on-surface font-bold">Tier {currentTier}</span>
                </div>
                <span className="text-label-sm font-label-sm text-outline font-bold">
                  {profile?.totalPoints >= 10000 ? 'Max Tier' : `${(nextTierPoints - profile?.totalPoints).toLocaleString('id-ID')} pts`}
                </span>
              </div>
              <div className="w-full bg-surface-container-highest rounded-full h-2 overflow-hidden">
                <div className="bg-secondary rounded-full h-2 transition-all duration-1000" style={{ width: `${progressPercentage}%` }}></div>
              </div>
            </div>
          </div>

          {/* Leaderboard Card */}
          <div 
            onClick={() => navigate('/leaderboard')}
            className="col-span-1 md:col-span-4 bg-gradient-to-br from-[#F8FAFC] to-[#EFF6FF] border border-[#BFDBFE] rounded-[24px] p-5 md:p-lg relative overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col justify-between hover:-translate-y-1 cursor-pointer"
          >
            <div className="absolute right-0 top-1/2 -translate-y-1/2 opacity-5 pointer-events-none">
              <span className="material-symbols-outlined text-[150px]">social_leaderboard</span>
            </div>
            <div>
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-label-md font-label-md font-bold text-[#1E3A8A] flex items-center gap-2">
                  <span className="material-symbols-outlined text-[#3B82F6]">emoji_events</span>
                  Papan Peringkat
                </h3>
                <span className="text-[12px] font-bold bg-[#DBEAFE] text-[#1D4ED8] px-2 py-1 rounded-md border border-[#BFDBFE]">Kadia</span>
              </div>
              <div className="flex items-end gap-2 mb-2 relative z-10">
                {leaderboardRank ? (
                  <>
                    <span className="text-[48px] font-black text-[#1E40AF] leading-none tracking-tighter">#{leaderboardRank.rank}</span>
                    <span className="text-[14px] font-bold text-[#3B82F6] mb-1.5 px-2 py-0.5 bg-[#DBEAFE] rounded-full">
                      {leaderboardRank.rank <= 3 ? 'Top 3 🔥' : `Top 10`}
                    </span>
                  </>
                ) : (
                  <>
                    <span className="text-[48px] font-black text-[#1E40AF] leading-none tracking-tighter">-</span>
                    <span className="text-[14px] font-bold text-[#3B82F6] mb-1.5 px-2 py-0.5 bg-[#DBEAFE] rounded-full">Belum Masuk (Top 10)</span>
                  </>
                )}
              </div>
            </div>
            <div className="relative z-10">
              <p className="text-[13px] text-[#475569] mb-3 leading-snug">
                {leaderboardRank ? `Keren! Anda berada di peringkat ${leaderboardRank.rank}. Terus tingkatkan setoran bulan ini!` : 'Ayo kumpulkan setoran untuk masuk ke daftar Top 10 bulan ini!'}
              </p>
              <div className="w-full bg-[#DBEAFE] h-2 rounded-full overflow-hidden shadow-inner">
                 <div className="h-full bg-gradient-to-r from-[#3B82F6] to-[#1D4ED8] rounded-full transition-all duration-1000" style={{ width: leaderboardRank ? `${Math.max(10, 100 - (leaderboardRank.rank * 10))}%` : '0%' }}></div>
              </div>
            </div>
          </div>

          {/* Recent Activity Bento */}
          <div className="col-span-1 md:col-span-8 bg-surface-container-lowest rounded-[24px] shadow-[0_4px_20px_-2px_rgba(22,163,74,0.08)] p-5 md:p-lg border border-outline-variant/10">
            <div className="flex justify-between items-center mb-lg">
              <h3 className="text-headline-sm font-headline-sm font-bold text-on-surface">Aktivitas Terakhir</h3>
              <button onClick={() => navigate('/riwayat')} className="text-primary text-label-md font-label-md hover:underline font-bold">Lihat Riwayat</button>
            </div>
            
            {recentDeposits.length > 0 ? (
              <div className="flex flex-col gap-4">
                {recentDeposits.map((deposit) => (
                  <div key={deposit.id} className="flex items-center gap-4 p-4 rounded-2xl bg-surface-variant/30 hover:bg-surface-variant/50 transition-colors">
                    <div className="w-12 h-12 rounded-full bg-primary/10 text-primary flex items-center justify-center shrink-0">
                      <span className="material-symbols-outlined text-[24px]">
                        {deposit.method === 'pickup' ? 'local_shipping' : 'location_on'}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="text-[16px] font-bold text-on-surface truncate">
                        {deposit.category?.name || 'Kategori Umum'}
                      </h4>
                      <p className="text-[14px] text-on-surface-variant font-medium mt-0.5">
                        {deposit.method === 'pickup' ? 'Penjemputan' : 'Drop-off'} • {deposit.totalWeight} Kg
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="text-[16px] font-bold text-primary">+{deposit.pointsEarned} Poin</div>
                      <div className="text-[13px] text-on-surface-variant mt-0.5">
                        {new Date(deposit.createdAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col gap-sm items-center justify-center py-8 text-center">
                <span className="material-symbols-outlined text-[48px] text-on-surface-variant/30 mb-2">history</span>
                <p className="text-body-md font-medium text-on-surface-variant">Belum ada aktivitas setoran.</p>
                <p className="text-body-sm text-on-surface-variant/70">Mulai pilah dan setor sampah pertamamu!</p>
              </div>
            )}
          </div>

          {/* Statistik Mingguan */}
          <div className="col-span-1 md:col-span-4 bg-surface-container-lowest rounded-[24px] shadow-[0_4px_20px_-2px_rgba(22,163,74,0.08)] p-5 md:p-lg flex flex-col justify-between border border-outline-variant/10">
            <div className="flex justify-between items-start">
              <div>
                <h3 className="text-headline-sm font-headline-sm font-bold text-on-surface mb-1">Statistik Setoran</h3>
                <p className="text-label-sm text-on-surface-variant">7 Hari Terakhir</p>
              </div>
              <div className="w-10 h-10 bg-primary/10 text-primary rounded-full flex items-center justify-center">
                <span className="material-symbols-outlined">bar_chart</span>
              </div>
            </div>
            
            <div className="flex items-end justify-between h-36 mt-6 gap-2 border-b border-outline-variant/20 pb-2">
              {/* Dynamic Bar Chart */}
              {weeklyHeights.map((height, i) => (
                <div key={i} className="w-full flex flex-col items-center gap-2 group cursor-pointer h-full justify-end">
                  <div className="w-full bg-surface-container-low rounded-t-lg h-[90%] relative overflow-hidden flex items-end">
                    <div className="w-full bg-primary/30 group-hover:bg-primary transition-colors rounded-t-lg shadow-sm relative" style={{ height: `${height}%` }}>
                      <div className="absolute inset-0 bg-gradient-to-t from-primary/10 to-transparent"></div>
                    </div>
                  </div>
                  <span className="text-[11px] font-bold text-on-surface-variant">{['Sn', 'Sl', 'Rb', 'Km', 'Jm', 'Sb', 'Mg'][i]}</span>
                </div>
              ))}
            </div>
            <div className="flex items-center gap-2 mt-4 text-[13px] font-medium text-on-surface-variant">
              <span className="w-2 h-2 rounded-full bg-primary"></span>
              Total setoran minggu ini: <strong className="text-on-surface ml-auto">{weeklyTotal} Kg</strong>
            </div>
          </div>
        </div>
      </main>

      {/* Setor Modal */}
      <AnimatePresence>
        {isSetorModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              exit={{ opacity: 0 }} 
              className="absolute inset-0 bg-black/40 backdrop-blur-sm"
              onClick={() => setIsSetorModalOpen(false)}
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-surface-container-lowest rounded-3xl p-lg w-full max-w-lg shadow-2xl relative z-10 border border-outline-variant/30 overflow-hidden"
            >
              <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 rounded-bl-full pointer-events-none -z-10" />
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-headline-sm font-headline-sm font-bold text-on-surface">Form Setor Sampah</h2>
                <button onClick={() => setIsSetorModalOpen(false)} className="text-on-surface-variant hover:text-error transition-colors p-1 rounded-full hover:bg-error/10">
                  <span className="material-symbols-outlined">close</span>
                </button>
              </div>
              
              <form className="space-y-4" onSubmit={handleSetorSubmit}>
                <div>
                  <label className="block text-label-md font-label-md text-on-surface mb-1">Kategori Sampah</label>
                  <select 
                    value={depositForm.categoryId}
                    onChange={(e) => setDepositForm({...depositForm, categoryId: e.target.value})}
                    className="w-full border border-outline-variant rounded-xl px-4 py-3 bg-surface-container-low text-body-md focus:border-primary focus:ring-1 focus:ring-primary outline-none"
                  >
                    <option value="">Pilih kategori...</option>
                    {categories.map(cat => (
                      <option key={cat.id} value={cat.id}>{cat.name} ({cat.pointsPerKg} pts/kg)</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-label-md font-label-md text-on-surface mb-1">Estimasi Berat (Kg)</label>
                  <input 
                    type="number" 
                    step="0.1" 
                    min="0.1" 
                    value={depositForm.weightKg}
                    onChange={(e) => setDepositForm({...depositForm, weightKg: e.target.value})}
                    placeholder="Contoh: 2.5" 
                    className="w-full border border-outline-variant rounded-xl px-4 py-3 bg-surface-container-low text-body-md focus:border-primary focus:ring-1 focus:ring-primary outline-none" 
                    required 
                  />
                </div>
                <div>
                  <label className="block text-label-md font-label-md text-on-surface mb-1">Metode Penyerahan</label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <label className={`flex items-center gap-2 p-3 border rounded-xl cursor-pointer transition-colors ${depositForm.method === 'dropoff' ? 'border-primary bg-primary/5' : 'border-outline-variant hover:bg-surface-container'}`}>
                      <input 
                        type="radio" 
                        name="metode" 
                        value="dropoff"
                        checked={depositForm.method === 'dropoff'}
                        onChange={(e) => setDepositForm({...depositForm, method: e.target.value})}
                        className="text-primary focus:ring-primary hidden" 
                      />
                      <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${depositForm.method === 'dropoff' ? 'border-primary' : 'border-outline-variant'}`}>
                        {depositForm.method === 'dropoff' && <div className="w-2.5 h-2.5 rounded-full bg-primary" />}
                      </div>
                      <span className="text-[13px] sm:text-body-sm font-bold text-on-surface">Antar ke Bank Sampah</span>
                    </label>
                    <label className={`flex items-center gap-2 p-3 border rounded-xl cursor-pointer transition-colors ${depositForm.method === 'pickup' ? 'border-primary bg-primary/5' : 'border-outline-variant hover:bg-surface-container'}`}>
                      <input 
                        type="radio" 
                        name="metode" 
                        value="pickup"
                        checked={depositForm.method === 'pickup'}
                        onChange={(e) => setDepositForm({...depositForm, method: e.target.value})}
                        className="text-primary focus:ring-primary hidden" 
                      />
                      <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${depositForm.method === 'pickup' ? 'border-primary' : 'border-outline-variant'}`}>
                        {depositForm.method === 'pickup' && <div className="w-2.5 h-2.5 rounded-full bg-primary" />}
                      </div>
                      <span className="text-[13px] sm:text-body-sm font-bold text-on-surface">Jemput ke Alamat</span>
                    </label>
                  </div>
                </div>

                {depositForm.method === 'pickup' && (
                  <div className="animate-in fade-in zoom-in-95 duration-200 bg-surface-container-low p-3 rounded-xl border border-primary/20">
                    <label className="block text-[13px] font-bold text-on-surface mb-2">Pilih Jam Penjemputan</label>
                    <div className="grid grid-cols-2 gap-2">
                       <label className={`flex items-center gap-2 p-2.5 border rounded-xl cursor-pointer transition-colors ${depositForm.pickupTime === 'Pagi' ? 'border-[#166534] bg-[#F0FDF4] text-[#166534]' : 'border-outline-variant bg-white hover:bg-surface-container'}`}>
                         <input type="radio" name="waktu" value="Pagi" checked={depositForm.pickupTime === 'Pagi'} onChange={(e) => setDepositForm({...depositForm, pickupTime: 'Pagi'})} className="hidden" />
                         <span className="text-[18px]">🌅</span>
                         <div className="flex flex-col">
                           <span className="text-[13px] font-bold leading-tight">Pagi Hari</span>
                           <span className="text-[10px] font-medium opacity-80">08:00 - 10:00</span>
                         </div>
                       </label>
                       <label className={`flex items-center gap-2 p-2.5 border rounded-xl cursor-pointer transition-colors ${depositForm.pickupTime === 'Sore' ? 'border-[#C2410C] bg-[#FFF7ED] text-[#C2410C]' : 'border-outline-variant bg-white hover:bg-surface-container'}`}>
                         <input type="radio" name="waktu" value="Sore" checked={depositForm.pickupTime === 'Sore'} onChange={(e) => setDepositForm({...depositForm, pickupTime: 'Sore'})} className="hidden" />
                         <span className="text-[18px]">🌇</span>
                         <div className="flex flex-col">
                           <span className="text-[13px] font-bold leading-tight">Sore Hari</span>
                           <span className="text-[10px] font-medium opacity-80">15:00 - 17:00</span>
                         </div>
                       </label>
                    </div>
                  </div>
                )}

                <div className="pt-4 mt-2 border-t border-outline-variant/30">
                  <button 
                    type="submit" 
                    disabled={isSubmitting}
                    className={`w-full text-white font-bold py-3 rounded-xl shadow-lg flex justify-center items-center gap-2 transition-all ${isSubmitting ? 'bg-primary/70 cursor-not-allowed' : 'bg-primary hover:bg-[#004d22]'}`}
                  >
                    {isSubmitting ? (
                       <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (
                       <><span className="material-symbols-outlined">send</span> Ajukan Setoran</>
                    )}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Panduan Modal */}
      <AnimatePresence>
        {isPanduanModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-8">
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              exit={{ opacity: 0 }} 
              className="absolute inset-0 bg-black/60 backdrop-blur-md cursor-pointer"
              onClick={() => setIsPanduanModalOpen(false)}
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="bg-surface-container-lowest rounded-[32px] p-0 w-full max-w-4xl shadow-2xl relative z-10 border border-white/20 max-h-[90vh] overflow-hidden flex flex-col"
            >
              {/* Header with cool background */}
              <div className="bg-gradient-to-r from-primary to-[#004d22] p-6 md:p-8 relative overflow-hidden shrink-0">
                <div className="absolute right-0 top-0 opacity-10 pointer-events-none">
                  <span className="material-symbols-outlined text-[150px] -mt-10 -mr-10">menu_book</span>
                </div>
                <div className="flex justify-between items-start relative z-10">
                  <div className="text-white">
                    <h2 className="text-[28px] md:text-[32px] font-black mb-2 tracking-tight">Panduan Cerdas Pemilahan</h2>
                    <p className="text-white/80 font-medium text-[15px] max-w-md leading-relaxed">Pelajari cara memilah sampah yang benar untuk memaksimalkan Eco Poin Anda dan menjaga lingkungan Kadia.</p>
                  </div>
                  <button onClick={() => setIsPanduanModalOpen(false)} className="text-white/80 hover:text-white bg-black/20 hover:bg-black/40 transition-colors w-10 h-10 rounded-full flex items-center justify-center backdrop-blur-sm shrink-0">
                    <span className="material-symbols-outlined">close</span>
                  </button>
                </div>
              </div>
              
              <div className="p-6 md:p-8 overflow-y-auto bg-surface-bright/50">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  
                  {/* Card 1: Organik */}
                  <div className="bg-white rounded-[24px] p-6 border border-[#22C55E]/20 shadow-[0_8px_30px_rgba(34,197,94,0.04)] hover:shadow-[0_8px_30px_rgba(34,197,94,0.12)] hover:-translate-y-1 transition-all group">
                    <div className="flex items-center gap-4 mb-4">
                      <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#86EFAC] to-[#22C55E] text-white flex items-center justify-center shadow-md group-hover:scale-110 transition-transform">
                        <span className="material-symbols-outlined text-[28px]" style={{ fontVariationSettings: "'FILL' 1" }}>compost</span>
                      </div>
                      <div>
                        <h3 className="text-[18px] font-black text-on-surface">Sampah Organik</h3>
                        <span className="inline-block px-2.5 py-1 bg-[#DCFCE7] text-[#166534] text-[11px] font-extrabold uppercase tracking-wider rounded-md mt-1">Dapat Dikompos</span>
                      </div>
                    </div>
                    <p className="text-[14px] text-on-surface-variant mb-5 font-medium leading-relaxed">Sisa makanan, kulit buah, dedaunan, cangkang telur, dan sisa sayuran dapur.</p>
                    <div className="bg-surface-container-lowest p-3.5 rounded-xl border border-outline-variant/30">
                      <p className="text-[13px] font-bold text-primary mb-1.5 flex items-center gap-1.5"><span className="material-symbols-outlined text-[16px]">check_circle</span> Cara Mengolah:</p>
                      <p className="text-[13px] text-on-surface-variant leading-relaxed font-medium">Tiriskan airnya, potong kecil-kecil, lalu masukkan ke dalam wadah kedap udara atau langsung ke tong komposter komunal.</p>
                    </div>
                  </div>

                  {/* Card 2: Plastik */}
                  <div className="bg-white rounded-[24px] p-6 border border-[#3B82F6]/20 shadow-[0_8px_30px_rgba(59,130,246,0.04)] hover:shadow-[0_8px_30px_rgba(59,130,246,0.12)] hover:-translate-y-1 transition-all group">
                    <div className="flex items-center gap-4 mb-4">
                      <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#93C5FD] to-[#3B82F6] text-white flex items-center justify-center shadow-md group-hover:scale-110 transition-transform">
                        <span className="material-symbols-outlined text-[28px]" style={{ fontVariationSettings: "'FILL' 1" }}>local_drink</span>
                      </div>
                      <div>
                        <h3 className="text-[18px] font-black text-on-surface">Plastik & Botol</h3>
                        <span className="inline-block px-2.5 py-1 bg-[#DBEAFE] text-[#1E40AF] text-[11px] font-extrabold uppercase tracking-wider rounded-md mt-1">Anorganik Berharga</span>
                      </div>
                    </div>
                    <p className="text-[14px] text-on-surface-variant mb-5 font-medium leading-relaxed">Botol air mineral (PET), gelas plastik, galon, dan kemasan plastik bersih.</p>
                    <div className="bg-surface-container-lowest p-3.5 rounded-xl border border-outline-variant/30">
                      <p className="text-[13px] font-bold text-[#2563EB] mb-1.5 flex items-center gap-1.5"><span className="material-symbols-outlined text-[16px]">check_circle</span> Cara Mengolah:</p>
                      <p className="text-[13px] text-on-surface-variant leading-relaxed font-medium">Cuci bersih dari sisa makanan/minuman, keringkan. Remukkan botol atau tumpuk gelas agar menghemat ruang penyimpanan.</p>
                    </div>
                  </div>

                  {/* Card 3: Kertas */}
                  <div className="bg-white rounded-[24px] p-6 border border-[#F59E0B]/20 shadow-[0_8px_30px_rgba(245,158,11,0.04)] hover:shadow-[0_8px_30px_rgba(245,158,11,0.12)] hover:-translate-y-1 transition-all group">
                    <div className="flex items-center gap-4 mb-4">
                      <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#FCD34D] to-[#F59E0B] text-white flex items-center justify-center shadow-md group-hover:scale-110 transition-transform">
                        <span className="material-symbols-outlined text-[28px]" style={{ fontVariationSettings: "'FILL' 1" }}>inventory_2</span>
                      </div>
                      <div>
                        <h3 className="text-[18px] font-black text-on-surface">Kertas & Kardus</h3>
                        <span className="inline-block px-2.5 py-1 bg-[#FEF3C7] text-[#B45309] text-[11px] font-extrabold uppercase tracking-wider rounded-md mt-1">Anorganik Kering</span>
                      </div>
                    </div>
                    <p className="text-[14px] text-on-surface-variant mb-5 font-medium leading-relaxed">Kertas HVS, koran bekas, buku bekas, kotak sepatu, dan kardus kemasan.</p>
                    <div className="bg-surface-container-lowest p-3.5 rounded-xl border border-outline-variant/30">
                      <p className="text-[13px] font-bold text-[#D97706] mb-1.5 flex items-center gap-1.5"><span className="material-symbols-outlined text-[16px]">check_circle</span> Cara Mengolah:</p>
                      <p className="text-[13px] text-on-surface-variant leading-relaxed font-medium">Pastikan benar-benar kering dan tidak terkena minyak. Lipat kardus menjadi pipih dan ikat rapi menggunakan tali bangunan.</p>
                    </div>
                  </div>

                  {/* Card 4: B3 */}
                  <div className="bg-white rounded-[24px] p-6 border border-[#EF4444]/20 shadow-[0_8px_30px_rgba(239,68,68,0.04)] hover:shadow-[0_8px_30px_rgba(239,68,68,0.12)] hover:-translate-y-1 transition-all group">
                    <div className="flex items-center gap-4 mb-4">
                      <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#FCA5A5] to-[#EF4444] text-white flex items-center justify-center shadow-md group-hover:scale-110 transition-transform">
                        <span className="material-symbols-outlined text-[28px]" style={{ fontVariationSettings: "'FILL' 1" }}>battery_charging_full</span>
                      </div>
                      <div>
                        <h3 className="text-[18px] font-black text-on-surface">Sampah B3</h3>
                        <span className="inline-block px-2.5 py-1 bg-[#FEE2E2] text-[#B91C1C] text-[11px] font-extrabold uppercase tracking-wider rounded-md mt-1">Berbahaya & Beracun</span>
                      </div>
                    </div>
                    <p className="text-[14px] text-on-surface-variant mb-5 font-medium leading-relaxed">Baterai bekas, lampu neon, botol pestisida, kaleng aerosol, dan obat kadaluarsa.</p>
                    <div className="bg-[#FEF2F2] p-3.5 rounded-xl border border-[#FECACA]">
                      <p className="text-[13px] font-bold text-[#DC2626] mb-1.5 flex items-center gap-1.5"><span className="material-symbols-outlined text-[16px]">warning</span> Perhatian Khusus:</p>
                      <p className="text-[13px] text-[#991B1B] leading-relaxed font-medium">JANGAN dicampur dengan sampah lain! Masukkan ke wadah tertutup khusus dan bawa langsung ke Dropbox B3 terdekat.</p>
                    </div>
                  </div>

                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Toast Notification */}
      <AnimatePresence>
        {toast.show && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className={`fixed bottom-8 left-1/2 -translate-x-1/2 z-[200] px-6 py-4 rounded-2xl shadow-2xl flex items-center gap-3 border backdrop-blur-md ${toast.type === 'error' ? 'bg-[#FEF2F2]/90 border-[#FECACA] text-[#991B1B]' : 'bg-[#F0FDF4]/90 border-[#BBF7D0] text-[#166534]'}`}
          >
            <span className="material-symbols-outlined text-[24px]" style={{ fontVariationSettings: "'FILL' 1" }}>
              {toast.type === 'error' ? 'error' : 'check_circle'}
            </span>
            <span className="font-bold text-[15px]">{toast.message}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Calendar Modal */}
      <AnimatePresence>
        {isCalendarModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              exit={{ opacity: 0 }} 
              className="absolute inset-0 bg-black/40 backdrop-blur-sm"
              onClick={() => setIsCalendarModalOpen(false)}
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-surface-container-lowest rounded-[32px] p-0 w-full max-w-[480px] shadow-2xl relative z-10 border border-outline-variant/30 overflow-hidden flex flex-col max-h-[85vh]"
            >
              {/* Header */}
              <div className="bg-[#FEF08A] p-5 md:p-6 relative overflow-hidden shrink-0 border-b border-[#FDE047]">
                <div className="absolute right-0 top-0 opacity-10 pointer-events-none">
                  <span className="material-symbols-outlined text-[120px] -mt-8 -mr-8 text-[#854D0E]">calendar_month</span>
                </div>
                <div className="flex justify-between items-start relative z-10">
                  <div>
                    <h2 className="text-[24px] font-black mb-0.5 tracking-tight text-[#713F12]">Jadwal Jemput</h2>
                    <p className="text-[#A16207] font-bold text-[14px]">Juni 2026</p>
                  </div>
                  <button onClick={() => setIsCalendarModalOpen(false)} className="text-[#854D0E] hover:bg-[#FDE047] transition-colors w-8 h-8 rounded-full flex items-center justify-center">
                    <span className="material-symbols-outlined">close</span>
                  </button>
                </div>
              </div>
              
              <div className="p-5 overflow-y-auto custom-scrollbar">
                {/* Calendar Grid */}
                <div className="grid grid-cols-7 gap-1.5 mb-5">
                  {['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'].map(day => (
                    <div key={day} className="text-center text-[12px] font-bold text-on-surface-variant mb-1">{day}</div>
                  ))}
                  
                  {currentMonthDays.map(day => {
                    const hasSchedule = !!pickupSchedules[day];
                    const isSelected = selectedDate === day;
                    return (
                      <button 
                        key={day}
                        onClick={() => setSelectedDate(day)}
                        className={`aspect-square rounded-2xl flex flex-col items-center justify-center relative transition-all border-2 
                          ${isSelected ? 'border-primary bg-primary/10' : 'border-transparent hover:bg-surface-container'}
                          ${hasSchedule ? 'font-bold text-on-surface' : 'text-on-surface-variant font-medium'}
                        `}
                      >
                        <span className="text-[16px]">{day}</span>
                        {hasSchedule && (
                          <div className={`w-1.5 h-1.5 rounded-full mt-1 ${isSelected ? 'bg-primary' : 'bg-[#EAB308]'}`}></div>
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Selected Date Details */}
                {selectedDate ? (
                  pickupSchedules[selectedDate] ? (
                    <div className="bg-surface-bright rounded-[20px] p-4 border border-outline-variant/30 animate-in fade-in slide-in-from-bottom-2 mt-2">
                      <h3 className="text-[14px] font-bold text-on-surface mb-3 flex items-center gap-2">
                        <span className="material-symbols-outlined text-primary text-[18px]">event_available</span>
                        Jadwal: {selectedDate} Juni
                      </h3>
                      <div className="space-y-2.5 mb-4">
                        {pickupSchedules[selectedDate].pagi && (
                          <div className="flex items-center gap-3 p-2.5 rounded-xl bg-[#F0FDF4] border border-[#BBF7D0]">
                            <span className="text-[20px]">🌅</span>
                            <div>
                              <p className="text-[11px] font-extrabold text-[#166534] uppercase tracking-wider mb-0.5">Pagi (08:00 - 10:00)</p>
                              <p className="text-[13px] font-bold text-on-surface leading-tight">{pickupSchedules[selectedDate].pagi}</p>
                            </div>
                          </div>
                        )}
                        {pickupSchedules[selectedDate].sore && (
                          <div className="flex items-center gap-3 p-2.5 rounded-xl bg-[#FFF7ED] border border-[#FFEDD5]">
                            <span className="text-[20px]">🌇</span>
                            <div>
                              <p className="text-[11px] font-extrabold text-[#C2410C] uppercase tracking-wider mb-0.5">Sore (15:00 - 17:00)</p>
                              <p className="text-[13px] font-bold text-on-surface leading-tight">{pickupSchedules[selectedDate].sore}</p>
                            </div>
                          </div>
                        )}
                      </div>
                      <button 
                        onClick={() => {
                          setIsCalendarModalOpen(false);
                          setDepositForm({ ...depositForm, method: 'pickup', pickupDate: selectedDate, pickupTime: 'Pagi' });
                          setIsSetorModalOpen(true);
                        }}
                        className="w-full bg-primary text-white font-bold py-3 rounded-xl hover:bg-[#004d22] transition-colors shadow-md flex items-center justify-center gap-2 active:scale-95 text-[14px]"
                      >
                        <span className="material-symbols-outlined text-[18px]">add_circle</span> Daftarkan Tanggal Ini
                      </button>
                    </div>
                  ) : (
                    <div className="bg-surface-container-lowest rounded-[20px] p-5 border border-outline-variant/20 text-center animate-in fade-in slide-in-from-bottom-2 mt-2">
                      <span className="material-symbols-outlined text-[40px] text-outline-variant mb-1">event_busy</span>
                      <p className="text-[14px] font-bold text-on-surface mb-0.5">Tidak ada penjemputan</p>
                      <p className="text-[13px] text-on-surface-variant leading-snug">Tidak ada jadwal truk penjemput untuk tanggal {selectedDate}.</p>
                    </div>
                  )
                ) : (
                  <div className="text-center py-3 opacity-50">
                    <p className="text-[13px] font-medium">Klik pada salah satu tanggal untuk melihat jadwal.</p>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </DashboardLayout>
  );
};

export default Dashboard;
