import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import DashboardLayout from '../components/DashboardLayout';

const RECENT_ACTIVITY = [
  { id: 1, title: 'Setoran Plastik - Bank Sampah Kadia', time: 'Hari ini, 10:45 WITA', points: '+120', type: 'earn', icon: 'recycling', iconColor: 'text-primary bg-primary-container' },
  { id: 2, title: 'Tukar Reward: Voucher Belanja', time: 'Kemarin, 14:20 WITA', points: '-500', type: 'spend', icon: 'shopping_bag', iconColor: 'text-error bg-error-container' },
  { id: 3, title: 'Setoran Organik', time: '12 Okt, 09:15 WITA', points: '+85', type: 'earn', icon: 'compost', iconColor: 'text-primary bg-primary-container' },
];

const REWARDS = [
  { id: 1, title: 'Voucher Supermarket', desc: 'Diskon Rp 50.000 di Kadia Mart.', cost: 500, category: 'voucher', available: true, img: 'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?q=80&w=600&auto=format&fit=crop' },
  { id: 2, title: 'Token Listrik PLN', desc: 'Pulsa listrik prabayar senilai Rp 100.000.', cost: 1000, category: 'voucher', available: true, img: 'https://images.unsplash.com/photo-1493106819501-66d381c466f1?q=80&w=600&auto=format&fit=crop' },
  { id: 3, title: 'Tas Belanja Ramah Lingkungan', desc: 'Tas kuat terbuat dari 100% plastik daur ulang.', cost: 300, category: 'barang', available: true, img: 'https://images.unsplash.com/photo-1597484661643-2f5fef640df1?q=80&w=600&auto=format&fit=crop' },
  { id: 4, title: 'Kompos Premium', desc: 'Pupuk organik 5kg dari hasil pengolahan lokal.', cost: 150, category: 'barang', available: false, img: 'https://images.unsplash.com/photo-1592424095400-9bfcd801452a?q=80&w=600&auto=format&fit=crop' },
];

const Reward = () => {
  const [filter, setFilter] = useState('semua'); // 'semua', 'voucher', 'barang'

  const filteredRewards = REWARDS.filter(r => filter === 'semua' || r.category === filter);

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
                <span className="font-display-lg text-[48px] sm:text-[56px] md:text-[64px] font-black leading-none tracking-tight drop-shadow-md">2.450</span>
                <span className="font-label-lg text-white/90 font-bold text-[18px] sm:text-[20px]">Pts</span>
              </div>
            </div>
            
            <div className="relative z-10 space-y-5 bg-black/10 backdrop-blur-sm p-5 rounded-2xl border border-white/10">
              <div>
                <div className="flex justify-between text-[13px] font-bold text-white/90 mb-3">
                  <span className="flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-[18px] text-[#fcd34d]" style={{ fontVariationSettings: "'FILL' 1" }}>military_tech</span> 
                    Tier Emas
                  </span>
                  <span>2.450 / 5.000 Pts</span>
                </div>
                <div className="h-2.5 w-full bg-black/20 rounded-full overflow-hidden shadow-inner">
                  <div className="h-full bg-gradient-to-r from-[#fcd34d] to-[#f59e0b] rounded-full shadow-sm" style={{ width: '49%' }}></div>
                </div>
              </div>
              <button className="w-full py-3.5 bg-white text-primary font-black rounded-xl hover:bg-surface-container-lowest transition-all shadow-[0_4px_15px_rgba(0,0,0,0.1)] active:scale-95 flex items-center justify-center gap-2 group/btn">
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
              <button className="text-primary font-bold text-[14px] hover:underline">Lihat Semua</button>
            </div>
            
            <div className="space-y-4 flex-1">
              {RECENT_ACTIVITY.map((activity) => (
                <div key={activity.id} className="flex items-center justify-between p-4 md:p-5 bg-surface-container-lowest border border-outline-variant/30 hover:border-primary/30 hover:shadow-md rounded-2xl transition-all cursor-pointer group">
                  <div className="flex items-center gap-4">
                    <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 ${activity.type === 'earn' ? 'bg-primary/10 text-primary group-hover:bg-primary group-hover:text-white transition-colors' : 'bg-error/10 text-error group-hover:bg-error group-hover:text-white transition-colors'}`}>
                      <span className="material-symbols-outlined text-[28px]" style={{ fontVariationSettings: "'FILL' 1" }}>{activity.icon}</span>
                    </div>
                    <div>
                      <p className="font-bold text-[15px] sm:text-[16px] text-on-surface mb-1 group-hover:text-primary transition-colors">{activity.title}</p>
                      <p className="font-medium text-[13px] sm:text-[14px] text-on-surface-variant flex items-center gap-1.5">
                        <span className="material-symbols-outlined text-[14px] sm:text-[16px]">schedule</span> {activity.time}
                      </p>
                    </div>
                  </div>
                  <div className={`font-black text-[16px] sm:text-[20px] px-3 sm:px-4 py-1.5 sm:py-2 rounded-xl ${activity.type === 'earn' ? 'bg-primary/10 text-primary' : 'bg-error/10 text-error'}`}>
                    {activity.points}
                  </div>
                </div>
              ))}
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

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <AnimatePresence mode="popLayout">
              {filteredRewards.map((reward) => (
                <motion.div 
                  layout
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.2 }}
                  key={reward.id} 
                  className={`bg-surface-container-lowest rounded-2xl overflow-hidden shadow-[0_4px_20px_-2px_rgba(22,163,74,0.08)] border border-outline-variant/20 flex flex-col group ${reward.available ? 'hover:shadow-lg hover:-translate-y-1' : 'opacity-60'} transition-all duration-300`}
                >
                  <div className={`h-44 relative overflow-hidden ${!reward.available ? 'grayscale' : ''}`}>
                    <img 
                      src={reward.img} 
                      alt={reward.title} 
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" 
                    />
                    
                    <div className="absolute top-3 right-3 bg-surface/95 backdrop-blur-sm px-3.5 py-1.5 rounded-full flex items-center gap-1.5 shadow-md">
                      <span className="material-symbols-outlined text-secondary text-[16px]" style={{ fontVariationSettings: "'FILL' 1" }}>generating_tokens</span>
                      <span className="font-label-md text-on-surface font-black leading-none pt-0.5">{reward.cost}</span>
                    </div>

                    {!reward.available && (
                      <div className="absolute inset-0 bg-surface-container-lowest/50 backdrop-blur-[2px] flex items-center justify-center">
                        <span className="bg-inverse-surface text-inverse-on-surface px-4 py-1.5 rounded-full font-label-md font-bold shadow-lg">Stok Habis</span>
                      </div>
                    )}
                  </div>
                  
                  <div className="p-5 flex flex-col flex-1">
                    <h4 className="font-headline-sm text-[18px] text-on-surface font-bold mb-2 leading-tight">{reward.title}</h4>
                    <p className="font-body-md text-sm text-on-surface-variant mb-6 flex-1">{reward.desc}</p>
                    
                    <button 
                      disabled={!reward.available}
                      className={`w-full py-3 font-label-md font-bold rounded-xl transition-all shadow-sm flex items-center justify-center gap-2 ${
                        reward.available 
                          ? 'bg-primary text-on-primary hover:brightness-110 active:scale-95' 
                          : 'bg-surface-variant text-on-surface-variant cursor-not-allowed'
                      }`}
                    >
                      {reward.available ? (
                        <>Tukarkan</>
                      ) : (
                        <>Tidak Tersedia</>
                      )}
                    </button>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>

      </main>
    </DashboardLayout>
  );
};

export default Reward;
