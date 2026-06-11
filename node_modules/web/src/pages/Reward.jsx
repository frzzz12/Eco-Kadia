import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import DashboardLayout from '../components/DashboardLayout';
import { useAuth } from '../context/AuthContext';
import api from '../lib/api';

const Reward = () => {
  const navigate = useNavigate();
  const { profile, refetchProfile } = useAuth();
  
  const points = profile?.totalPoints || 0;
  let currentTier = 'Warga';
  let nextTierPoints = 1000;
  let progressPercentage = (points / 1000) * 100;
  let tierColor = 'text-[#7ffc97]';
  let tierBg = 'from-[#7ffc97] to-primary';
  let tierIcon = 'eco';
  
  if (points >= 10000) {
    currentTier = 'Emas';
    nextTierPoints = points;
    progressPercentage = 100;
    tierColor = 'text-[#fcd34d]';
    tierBg = 'from-[#fcd34d] to-[#f59e0b]';
    tierIcon = 'military_tech';
  } else if (points >= 5000) {
    currentTier = 'Perak';
    nextTierPoints = 10000;
    progressPercentage = ((points - 5000) / 5000) * 100;
    tierColor = 'text-[#9ca3af]';
    tierBg = 'from-[#d1d5db] to-[#9ca3af]';
    tierIcon = 'workspace_premium';
  } else if (points >= 1000) {
    currentTier = 'Perunggu';
    nextTierPoints = 5000;
    progressPercentage = ((points - 1000) / 4000) * 100;
    tierColor = 'text-[#cd7f32]';
    tierBg = 'from-[#fca5a5] to-[#cd7f32]';
    tierIcon = 'workspace_premium';
  }

  const [filter, setFilter] = useState('semua'); // 'semua', 'voucher', 'barang'
  const [rewards, setRewards] = useState([]);
  const [history, setHistory] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRedeeming, setIsRedeeming] = useState(false);
  const [selectedRewardToRedeem, setSelectedRewardToRedeem] = useState(null);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [showTierModal, setShowTierModal] = useState(false);
  const [redeemedReward, setRedeemedReward] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [rewRes, histRes] = await Promise.all([
          api.get('/rewards'),
          api.get('/rewards/history').catch(() => ({ data: [] }))
        ]);
        setRewards(rewRes.data);
        setHistory(histRes.data.slice(0, 5)); // Just take top 5 recent for sidebar
      } catch (err) {
        console.error("Failed to load rewards", err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleRedeemClick = (reward) => {
    setSelectedRewardToRedeem(reward);
  };

  const executeRedeem = async () => {
    if (!selectedRewardToRedeem) return;
    
    setIsRedeeming(true);
    try {
      await api.post(`/rewards/${selectedRewardToRedeem.id}/redeem`);
      await refetchProfile();
      
      const histRes = await api.get('/rewards/history');
      setHistory(histRes.data.slice(0, 5));
      
      setRedeemedReward(selectedRewardToRedeem);
      setSelectedRewardToRedeem(null);
      setShowSuccessModal(true);
    } catch (err) {
      alert(err.response?.data?.error || 'Gagal menukar reward. Poin tidak mencukupi atau stok habis.');
    } finally {
      setIsRedeeming(false);
    }
  };

  const filteredRewards = rewards.filter(r => filter === 'semua' || r.category === filter);

  return (
    <DashboardLayout activePage="reward">
      <main className="flex-1 px-margin-mobile md:px-margin-desktop py-28 md:py-32 pb-24 md:pb-xl w-full max-w-7xl mx-auto">
        
        <div className="mb-10">
          <h1 className="font-headline-md text-[32px] leading-[40px] font-extrabold text-on-surface mb-2">Pusat Reward</h1>
          <p className="font-body-md text-body-md text-on-surface-variant">Tukarkan EcoPoints Anda dengan hadiah eksklusif di wilayah Kadia.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-lg mb-12">
          
          {/* Premium Balance Card */}
          <div className="lg:col-span-1 bg-gradient-to-br from-primary to-[#004d22] text-white rounded-[2rem] p-5 sm:p-6 md:p-8 shadow-[0_20px_40px_-15px_rgba(0,107,44,0.5)] border border-white/20 relative overflow-hidden flex flex-col justify-between h-full group hover:shadow-[0_20px_50px_-10px_rgba(0,107,44,0.6)] transition-all duration-500 min-h-[350px]">
            {/* Abstract Decorative Shapes */}
            <div className="absolute -right-10 -top-10 w-48 h-48 bg-white/10 rounded-full blur-2xl pointer-events-none group-hover:scale-110 transition-transform duration-700"></div>
            <div className="absolute -left-20 -bottom-20 w-64 h-64 bg-[#7ffc97]/10 rounded-full blur-3xl pointer-events-none"></div>
            <div className="absolute right-5 top-32 group-hover:rotate-12 transition-transform duration-700">
               <span className="material-symbols-outlined text-[140px] text-white/[0.07] -rotate-12 pointer-events-none" style={{ fontVariationSettings: "'FILL' 1" }}>stars</span>
            </div>
            
            <div className="relative z-10 mb-8">
              <div className="flex justify-between items-start mb-6">
                <h3 className="font-label-md text-[16px] text-white/90 uppercase tracking-widest font-bold">Saldo Eco Poin</h3>
                <div className="bg-white/20 backdrop-blur-md p-2.5 rounded-xl border border-white/30 shadow-sm">
                  <span className="material-symbols-outlined text-white text-[24px]">account_balance_wallet</span>
                </div>
              </div>
              <div className="flex items-baseline gap-2">
                <span className="font-display-lg text-[48px] sm:text-[56px] md:text-[64px] font-black leading-none tracking-tight drop-shadow-md">
                  {(profile?.totalPoints || 0).toLocaleString('id-ID')}
                </span>
                <span className="font-label-lg text-white/90 font-bold text-[18px] sm:text-[20px]">Pts</span>
              </div>
            </div>
            
            <div className="relative z-10 space-y-5 bg-black/10 backdrop-blur-sm p-5 rounded-2xl border border-white/10">
              <div>
                <div className="flex justify-between text-[13px] font-bold text-white/90 mb-3">
                  <span className="flex items-center gap-1.5">
                    <span className={`material-symbols-outlined text-[18px] ${tierColor}`} style={{ fontVariationSettings: "'FILL' 1" }}>{tierIcon}</span> 
                    Tier Saat Ini: {currentTier}
                  </span>
                  <span>{points.toLocaleString('id-ID')} Pts</span>
                </div>
                <div className="h-2.5 w-full bg-black/20 rounded-full overflow-hidden shadow-inner">
                  <div className={`h-full bg-gradient-to-r ${tierBg} rounded-full shadow-sm transition-all duration-1000`} style={{ width: `${progressPercentage}%` }}></div>
                </div>
              </div>
              <button 
                onClick={() => setShowTierModal(true)}
                className="w-full py-3.5 bg-white text-primary font-black rounded-xl hover:bg-surface-container-lowest transition-all shadow-[0_4px_15px_rgba(0,0,0,0.1)] active:scale-95 flex items-center justify-center gap-2 group/btn"
              >
                Lihat Detail Tier <span className="material-symbols-outlined text-[20px] group-hover/btn:translate-x-1 transition-transform">arrow_forward</span>
              </button>
            </div>
          </div>

          {/* Activity Timeline */}
          <div className="lg:col-span-2 bg-white rounded-[2rem] p-5 md:p-8 shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-outline-variant/20 flex flex-col h-full">
            <div className="flex justify-between items-center mb-6">
              <h3 className="font-headline-sm text-[22px] text-on-surface flex items-center gap-2 font-black">
                <span className="material-symbols-outlined text-primary text-[28px]">history</span>
                Aktivitas Terbaru
              </h3>
              <button onClick={() => navigate('/riwayat?filter=penukaran')} className="text-primary font-bold text-[14px] hover:underline">Lihat Semua</button>
            </div>
            
            <div className="space-y-4 flex-1">
              {history.length > 0 ? history.map((activity) => {
                const dateObj = new Date(activity.createdAt);
                return (
                  <div key={activity.id} className="flex items-center justify-between p-4 md:p-5 bg-surface-container-lowest border border-outline-variant/30 hover:border-primary/30 hover:shadow-md rounded-2xl transition-all cursor-pointer group">
                    <div className="flex items-center gap-4">
                      <div className="w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 bg-tertiary/10 text-tertiary group-hover:bg-tertiary group-hover:text-white transition-colors">
                        <span className="material-symbols-outlined text-[28px]" style={{ fontVariationSettings: "'FILL' 1" }}>card_giftcard</span>
                      </div>
                      <div>
                        <p className="font-bold text-[15px] sm:text-[16px] text-on-surface mb-1 group-hover:text-primary transition-colors">Penukaran Reward #{activity.id.split('-')[0]}</p>
                        <p className="font-medium text-[13px] sm:text-[14px] text-on-surface-variant flex items-center gap-1.5">
                          <span className="material-symbols-outlined text-[14px] sm:text-[16px]">schedule</span> {dateObj.toLocaleDateString('id-ID')}
                        </p>
                      </div>
                    </div>
                    <div className="font-black text-[16px] sm:text-[20px] px-3 sm:px-4 py-1.5 sm:py-2 rounded-xl bg-error/10 text-error">
                      -{activity.points}
                    </div>
                  </div>
                );
              }) : (
                <div className="text-center py-10 opacity-50">Belum ada riwayat penukaran</div>
              )}
            </div>
          </div>

        </div>

        {/* Rewards Grid */}
        <div>
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
            <h2 className="font-headline-md text-headline-md font-bold text-on-surface">Reward Tersedia</h2>
            
            <div className="flex gap-2 bg-surface-container-lowest p-1.5 rounded-full border border-outline-variant/30 shadow-sm w-full md:w-auto overflow-x-auto" style={{ scrollbarWidth: 'none' }}>
              <button 
                onClick={() => setFilter('semua')}
                className={`px-5 py-2 rounded-full font-label-md font-bold whitespace-nowrap transition-all ${filter === 'semua' ? 'bg-primary-container text-on-primary-container shadow-sm' : 'text-on-surface-variant hover:bg-surface-variant/50'}`}
              >
                Semua
              </button>
              <button 
                onClick={() => setFilter('voucher')}
                className={`px-5 py-2 rounded-full font-label-md font-bold whitespace-nowrap transition-all ${filter === 'voucher' ? 'bg-primary-container text-on-primary-container shadow-sm' : 'text-on-surface-variant hover:bg-surface-variant/50'}`}
              >
                Voucher
              </button>
              <button 
                onClick={() => setFilter('barang')}
                className={`px-5 py-2 rounded-full font-label-md font-bold whitespace-nowrap transition-all ${filter === 'barang' ? 'bg-primary-container text-on-primary-container shadow-sm' : 'text-on-surface-variant hover:bg-surface-variant/50'}`}
              >
                Barang Fisik
              </button>
            </div>
          </div>

          {isLoading ? (
          <div className="text-center py-20 text-on-surface-variant">Memuat reward...</div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            <AnimatePresence>
              {filteredRewards.map((reward) => (
                <motion.div 
                  layout
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  key={reward.id}
                  className={`bg-white rounded-[2rem] overflow-hidden border ${reward.isAvailable ? 'border-outline-variant/30 hover:shadow-[0_20px_40px_rgb(22,163,74,0.12)] hover:-translate-y-2 cursor-pointer' : 'border-outline-variant/10 opacity-70 cursor-not-allowed'} transition-all duration-500 group flex flex-col`}
                >
                  <div className="relative h-48 w-full overflow-hidden bg-surface-variant shrink-0">
                    <img src={reward.imageUrl} alt={reward.title} className={`w-full h-full object-cover ${reward.isAvailable ? 'group-hover:scale-110 transition-transform duration-700 ease-out' : 'grayscale'}`} />
                    {!reward.isAvailable && (
                      <div className="absolute inset-0 bg-surface/50 backdrop-blur-sm flex items-center justify-center">
                        <span className="bg-error/10 text-error font-bold px-4 py-2 rounded-full border border-error/20 backdrop-blur-md">Stok Habis</span>
                      </div>
                    )}
                    <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-md px-3 py-1.5 rounded-lg font-label-sm font-black text-primary flex items-center gap-1.5 shadow-sm">
                      <span className="material-symbols-outlined text-[16px]">{reward.category === 'voucher' ? 'loyalty' : 'inventory_2'}</span>
                      {reward.category === 'voucher' ? 'Voucher' : 'Barang'}
                    </div>
                  </div>
                  
                  <div className="p-5 flex flex-col flex-1">
                    <h4 className="font-headline-sm text-[18px] text-on-surface font-bold mb-2 leading-tight">{reward.title}</h4>
                    <p className="font-body-md text-sm text-on-surface-variant mb-6 flex-1">{reward.description}</p>
                    
                    <div className="mt-auto pt-4 flex items-center justify-between border-t border-outline-variant/10">
                      <div className="flex items-center gap-1.5 text-primary">
                        <span className="material-symbols-outlined text-[24px]" style={{ fontVariationSettings: "'FILL' 1" }}>generating_tokens</span>
                        <span className="font-label-lg text-[22px] font-black">{reward.pointsCost}</span>
                      </div>
                      
                      <button 
                        disabled={!reward.isAvailable || (profile?.totalPoints || 0) < reward.pointsCost}
                        onClick={() => handleRedeemClick(reward)}
                        className={`font-bold px-5 py-2.5 rounded-xl transition-all active:scale-95 flex items-center gap-2
                          ${!reward.isAvailable 
                            ? 'bg-surface-variant text-on-surface-variant/50 cursor-not-allowed' 
                            : (profile?.totalPoints || 0) < reward.pointsCost
                              ? 'bg-error/10 text-error hover:bg-error/20 cursor-not-allowed'
                              : 'bg-primary text-white hover:bg-primary-container hover:text-on-primary-container shadow-md'
                          }`}
                      >
                        Tukar Poin
                      </button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
          )}
        </div>

        {/* Confirmation Modal */}
        <AnimatePresence>
          {selectedRewardToRedeem && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
              <motion.div 
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                className="absolute inset-0 bg-black/50 backdrop-blur-sm"
                onClick={!isRedeeming ? () => setSelectedRewardToRedeem(null) : undefined}
              />
              <motion.div 
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                className="bg-surface-container-lowest rounded-3xl w-full max-w-md shadow-2xl relative z-10 overflow-hidden"
              >
                <div className="p-8 text-center">
                  <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6 text-primary">
                    <span className="material-symbols-outlined text-[40px]">redeem</span>
                  </div>
                  <h3 className="text-2xl font-bold text-on-surface mb-2">Konfirmasi Penukaran</h3>
                  <p className="text-on-surface-variant mb-6">
                    Apakah Anda yakin ingin menukar <strong className="text-primary">{selectedRewardToRedeem.pointsCost} Poin</strong> dengan <strong>{selectedRewardToRedeem.title}</strong>?
                  </p>
                  
                  <div className="flex gap-3 w-full">
                    <button 
                      onClick={() => setSelectedRewardToRedeem(null)}
                      disabled={isRedeeming}
                      className="flex-1 py-3 px-4 rounded-xl font-bold text-on-surface-variant hover:bg-surface-variant/50 transition-colors disabled:opacity-50"
                    >
                      Batal
                    </button>
                    <button 
                      onClick={executeRedeem}
                      disabled={isRedeeming}
                      className="flex-1 py-3 px-4 rounded-xl font-bold bg-primary text-white hover:bg-[#004d22] transition-colors shadow-md flex items-center justify-center gap-2 disabled:opacity-70"
                    >
                      {isRedeeming ? (
                        <><span className="material-symbols-outlined animate-spin text-[20px]">sync</span> Memproses...</>
                      ) : (
                        'Ya, Tukar Sekarang'
                      )}
                    </button>
                  </div>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* Success Modal */}
        <AnimatePresence>
          {showSuccessModal && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
              <motion.div 
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                className="absolute inset-0 bg-black/50 backdrop-blur-sm"
                onClick={() => setShowSuccessModal(false)}
              />
              <motion.div 
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                transition={{ type: "spring", bounce: 0.5 }}
                className="bg-surface-container-lowest rounded-3xl w-full max-w-sm shadow-2xl relative z-10 overflow-hidden"
              >
                <div className="bg-gradient-to-br from-primary to-[#004d22] p-6 text-center text-white relative overflow-hidden">
                  <div className="absolute -right-10 -top-10 w-32 h-32 bg-white/10 rounded-full blur-xl"></div>
                  <div className="absolute -left-10 -bottom-10 w-32 h-32 bg-[#7ffc97]/10 rounded-full blur-xl"></div>
                  <div className="relative z-10 w-20 h-20 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center mx-auto mb-4 border border-white/30 shadow-lg">
                    <span className="material-symbols-outlined text-[48px]">check_circle</span>
                  </div>
                  <h3 className="text-2xl font-black relative z-10">Penukaran Berhasil!</h3>
                </div>
                
                <div className="p-8 text-center bg-surface-container-lowest">
                  <p className="text-on-surface-variant mb-6">
                    Hore! Anda berhasil mendapatkan <strong>{redeemedReward?.title}</strong>. Instruksi pengambilan atau kode *voucher* telah dikirim ke email Anda atau dapat dilihat di Riwayat.
                  </p>
                  
                  <button 
                    onClick={() => setShowSuccessModal(false)}
                    className="w-full py-3.5 px-4 rounded-xl font-bold bg-primary text-white hover:bg-[#004d22] transition-colors shadow-md"
                  >
                    Tutup & Lanjutkan
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* Tier Detail Modal */}
        <AnimatePresence>
          {showTierModal && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
              <motion.div 
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                onClick={() => setShowTierModal(false)}
              />
              <motion.div 
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                className="bg-surface-container-lowest rounded-[2rem] w-full max-w-lg shadow-2xl relative z-10 overflow-hidden flex flex-col max-h-[90vh]"
              >
                {/* Header */}
                <div className="bg-gradient-to-r from-primary to-[#004d22] p-6 text-white relative">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl transform translate-x-1/2 -translate-y-1/2"></div>
                  <button 
                    onClick={() => setShowTierModal(false)}
                    className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center rounded-full bg-white/20 hover:bg-white/30 transition-colors backdrop-blur-sm"
                  >
                    <span className="material-symbols-outlined text-[20px]">close</span>
                  </button>
                  <h3 className="text-2xl font-black mb-1">Perjalanan Tier Anda</h3>
                  <p className="text-white/80 text-sm">Kumpulkan poin untuk naik kelas & dapatkan keistimewaan!</p>
                </div>
                
                {/* Scrollable Content */}
                <div className="p-6 overflow-y-auto" style={{ scrollbarWidth: 'none' }}>
                  
                  <div className="bg-surface-variant/30 rounded-2xl p-5 border border-outline-variant/30 mb-6">
                    <div className="flex justify-between items-end mb-2">
                      <div>
                        <p className="text-sm font-bold text-on-surface-variant mb-1">Total Poin Saat Ini</p>
                        <p className="text-3xl font-black text-primary leading-none">{points.toLocaleString('id-ID')}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-xs font-bold text-on-surface-variant mb-1">Tier Selanjutnya</p>
                        <p className="text-sm font-black text-on-surface">
                          {points < 1000 ? 'Perunggu (1.000)' : points < 5000 ? 'Perak (5.000)' : points < 10000 ? 'Emas (10.000)' : 'Maksimum'}
                        </p>
                      </div>
                    </div>
                    <div className="h-3 w-full bg-surface-variant rounded-full overflow-hidden shadow-inner">
                      <div 
                        className="h-full bg-gradient-to-r from-primary to-[#7ffc97] rounded-full shadow-sm transition-all duration-1000" 
                        style={{ width: `${progressPercentage}%` }}
                      ></div>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div className={`p-4 rounded-xl border-2 flex items-center gap-4 transition-all ${points < 1000 ? 'border-primary bg-primary/5 shadow-md' : 'border-outline-variant/30 bg-surface-container-lowest'}`}>
                      <div className={`w-12 h-12 rounded-full flex items-center justify-center shrink-0 ${points < 1000 ? 'bg-primary text-white shadow-lg' : 'bg-surface-variant text-on-surface-variant'}`}>
                        <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>eco</span>
                      </div>
                      <div className="flex-1">
                        <h4 className="font-bold text-on-surface text-lg leading-tight">Warga</h4>
                        <p className="text-sm text-on-surface-variant">0 - 999 Poin</p>
                      </div>
                      {points < 1000 && <span className="bg-primary text-white text-xs font-bold px-3 py-1 rounded-full">Saat Ini</span>}
                      {points >= 1000 && <span className="material-symbols-outlined text-primary">check_circle</span>}
                    </div>

                    <div className={`p-4 rounded-xl border-2 flex items-center gap-4 transition-all ${points >= 1000 && points < 5000 ? 'border-[#cd7f32] bg-[#cd7f32]/5 shadow-md' : 'border-outline-variant/30 bg-surface-container-lowest'}`}>
                      <div className={`w-12 h-12 rounded-full flex items-center justify-center shrink-0 ${points >= 1000 && points < 5000 ? 'bg-[#cd7f32] text-white shadow-lg' : 'bg-surface-variant text-on-surface-variant'}`}>
                        <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>workspace_premium</span>
                      </div>
                      <div className="flex-1">
                        <h4 className="font-bold text-on-surface text-lg leading-tight">Perunggu</h4>
                        <p className="text-sm text-on-surface-variant">1.000 - 4.999 Poin</p>
                      </div>
                      {points >= 1000 && points < 5000 && <span className="bg-[#cd7f32] text-white text-xs font-bold px-3 py-1 rounded-full">Saat Ini</span>}
                      {points >= 5000 && <span className="material-symbols-outlined text-[#cd7f32]">check_circle</span>}
                    </div>

                    <div className={`p-4 rounded-xl border-2 flex items-center gap-4 transition-all ${points >= 5000 && points < 10000 ? 'border-[#9ca3af] bg-[#9ca3af]/10 shadow-md' : 'border-outline-variant/30 bg-surface-container-lowest'}`}>
                      <div className={`w-12 h-12 rounded-full flex items-center justify-center shrink-0 ${points >= 5000 && points < 10000 ? 'bg-[#9ca3af] text-white shadow-lg' : 'bg-surface-variant text-on-surface-variant'}`}>
                        <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>workspace_premium</span>
                      </div>
                      <div className="flex-1">
                        <h4 className="font-bold text-on-surface text-lg leading-tight">Perak</h4>
                        <p className="text-sm text-on-surface-variant">5.000 - 9.999 Poin</p>
                      </div>
                      {points >= 5000 && points < 10000 && <span className="bg-[#9ca3af] text-white text-xs font-bold px-3 py-1 rounded-full">Saat Ini</span>}
                      {points >= 10000 && <span className="material-symbols-outlined text-[#9ca3af]">check_circle</span>}
                    </div>

                    <div className={`p-4 rounded-xl border-2 flex items-center gap-4 transition-all ${points >= 10000 ? 'border-[#fbbf24] bg-[#fbbf24]/10 shadow-md' : 'border-outline-variant/30 bg-surface-container-lowest'}`}>
                      <div className={`w-12 h-12 rounded-full flex items-center justify-center shrink-0 ${points >= 10000 ? 'bg-[#fbbf24] text-white shadow-lg' : 'bg-surface-variant text-on-surface-variant'}`}>
                        <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>military_tech</span>
                      </div>
                      <div className="flex-1">
                        <h4 className="font-bold text-on-surface text-lg leading-tight">Emas</h4>
                        <p className="text-sm text-on-surface-variant">10.000+ Poin</p>
                      </div>
                      {points >= 10000 && <span className="bg-[#fbbf24] text-white text-xs font-bold px-3 py-1 rounded-full">Saat Ini</span>}
                    </div>
                  </div>
                  
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

      </main>
    </DashboardLayout>
  );
};

export default Reward;
