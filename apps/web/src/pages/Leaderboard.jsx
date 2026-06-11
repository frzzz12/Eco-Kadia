import { useState, useEffect } from 'react';
import DashboardLayout from '../components/DashboardLayout';
import { useAuth } from '../context/AuthContext';
import api from '../lib/api';

const Leaderboard = () => {
  const [timeframe, setTimeframe] = useState('Bulan Ini');
  const [leaderboard, setLeaderboard] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const { profile } = useAuth();

  useEffect(() => {
    api.get('/users/leaderboard')
      .then(res => setLeaderboard(res.data))
      .catch(err => console.error(err))
      .finally(() => setIsLoading(false));
  }, []);

  const top3 = leaderboard.slice(0, 3);
  const restList = leaderboard.slice(3);
  const myRank = leaderboard.findIndex(u => u.id === profile?.userId) + 1;

  return (
    <DashboardLayout activePage="leaderboard">
      <main className="flex-1 w-full pb-[90px] md:pb-8 overflow-x-hidden relative pt-24 md:pt-28">
        
        {/* Atmospheric Background Element */}
        <div className="absolute top-0 right-0 w-full md:w-3/4 h-[400px] bg-gradient-to-br from-primary-fixed/20 to-transparent rounded-bl-full -z-10 pointer-events-none blur-3xl opacity-60"></div>
        
        <div className="max-w-6xl mx-auto p-4 md:p-10 space-y-8 md:space-y-12">
          
          {/* Page Header & Controls */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <h1 className="text-[32px] md:text-[48px] font-bold text-on-surface mb-2 tracking-tight">Pahlawan Lingkungan</h1>
              <p className="text-[18px] text-on-surface-variant">Peringkat kontribusi warga Kecamatan Kadia dalam menjaga kebersihan lingkungan.</p>
            </div>
            {/* Segmented Toggle */}
            <div className="flex p-1 bg-surface-container rounded-xl shadow-inner border border-surface-variant/50 w-full md:w-auto self-start">
              {['Bulan Ini', 'Sepanjang Waktu'].map((tf) => (
                <button 
                  key={tf}
                  onClick={() => setTimeframe(tf)}
                  className={`flex-1 md:flex-none px-6 py-2.5 rounded-lg font-bold text-[14px] transition-all ${
                    timeframe === tf
                      ? 'bg-surface shadow-sm text-primary'
                      : 'text-on-surface-variant hover:bg-surface-variant/30'
                  }`}
                >
                  {tf}
                </button>
              ))}
            </div>
          </div>

          {/* Podium Section (Bento Style) */}
          {isLoading ? (
            <div className="text-center py-20 text-on-surface-variant">Memuat data peringkat...</div>
          ) : leaderboard.length > 0 ? (
            <section className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8 items-end mb-8 pt-10">
              
              {/* Rank 2 (Silver) */}
              {top3[1] && (
              <div className="order-2 md:order-1 bg-white/70 backdrop-blur-md rounded-2xl p-6 flex flex-col items-center relative transform transition-transform hover:-translate-y-2 shadow-[0_8px_32px_-4px_rgba(22,163,74,0.12)] border-t-4 border-surface-dim">
                <div className="absolute -top-8 w-16 h-16 bg-surface-dim rounded-full flex items-center justify-center shadow-md border-4 border-surface text-on-surface font-bold text-[20px]">2</div>
                <div className="relative mb-4">
                  <div className="w-24 h-24 rounded-full overflow-hidden border-4 border-surface-dim bg-surface-variant flex items-center justify-center relative">
                    <img alt={top3[1].name} className="w-full h-full object-cover" src={top3[1].avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${top3[1].name || top3[1].id}&backgroundColor=b6e3f4,c0aede,d1d4f9`} />
                  </div>
                  {top3[1].tier && (
                    <div className="absolute inset-0 z-20 pointer-events-none flex items-center justify-center">
                      <img src={top3[1].tier === 'emas' ? '/badges/gold.png' : top3[1].tier === 'perak' ? '/badges/silver.png' : '/badges/bronze.png'} alt="User Badge Frame" className="w-full h-full object-contain drop-shadow-md" style={{ transform: 'scale(1.5)' }} />
                    </div>
                  )}
                </div>
                <h3 className="text-[20px] text-on-surface font-bold text-center">{top3[1].name || 'Anonim'}</h3>
                <p className="text-[14px] text-on-surface-variant mb-4">Warga</p>
                <div className="w-full bg-surface-container rounded-xl p-3 text-center">
                  <span className="block text-primary font-bold text-[20px]">{top3[1].points || 0}</span>
                  <span className="text-[12px] font-semibold text-on-surface-variant">EcoPoints</span>
                </div>
              </div>
              )}
              
              {/* Rank 1 (Gold / Champion) */}
              {top3[0] && (
              <div className="order-1 md:order-2 bg-gradient-to-b from-surface-container-lowest to-surface rounded-2xl p-8 flex flex-col items-center relative transform transition-transform hover:-translate-y-2 shadow-[0_12px_40px_-8px_rgba(254,166,25,0.2)] border border-secondary-container/30 z-10">
                <div className="absolute -top-10">
                  <span className="material-symbols-outlined text-[64px] text-secondary-container drop-shadow-md" style={{ fontVariationSettings: "'FILL' 1" }}>workspace_premium</span>
                </div>
                <div className="relative mt-4 mb-4">
                  <div className="w-32 h-32 rounded-full overflow-hidden border-4 border-secondary-container p-1 bg-surface relative flex items-center justify-center">
                    <img alt={top3[0].name} className="w-full h-full object-cover rounded-full" src={top3[0].avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${top3[0].name || top3[0].id}&backgroundColor=c0aede,ffdfbf,d1d4f9`} />
                  </div>
                  {top3[0].tier && (
                    <div className="absolute inset-0 z-20 pointer-events-none flex items-center justify-center">
                      <img src={top3[0].tier === 'emas' ? '/badges/gold.png' : top3[0].tier === 'perak' ? '/badges/silver.png' : '/badges/bronze.png'} alt="User Badge Frame" className="w-full h-full object-contain drop-shadow-md" style={{ transform: 'scale(1.5)' }} />
                    </div>
                  )}
                </div>
                <div className="text-center mb-6">
                  <span className="inline-block px-3 py-1 bg-secondary-container/10 text-secondary-container text-[12px] font-semibold rounded-full mb-2 border border-secondary-container/20">Champion of the Month</span>
                  <h3 className="text-[32px] font-bold bg-clip-text text-transparent bg-gradient-to-br from-[#fea619] to-[#ffb95f]">{top3[0].name || 'Anonim'}</h3>
                  <p className="text-[16px] text-on-surface-variant">Warga Kadia</p>
                </div>
                <div className="w-full grid grid-cols-1 gap-4">
                  <div className="bg-surface-container-low rounded-xl p-4 text-center border border-outline-variant/30">
                    <span className="material-symbols-outlined text-secondary-container mb-1">stars</span>
                    <span className="block text-secondary-container font-bold text-[20px]">{top3[0].points || 0}</span>
                    <span className="text-[12px] font-semibold text-on-surface-variant">EcoPoints Total</span>
                  </div>
                </div>
              </div>
              )}
  
              {/* Rank 3 (Bronze) */}
              {top3[2] && (
              <div className="order-3 md:order-3 bg-white/70 backdrop-blur-md rounded-2xl p-6 flex flex-col items-center relative transform transition-transform hover:-translate-y-2 shadow-[0_8px_32px_-4px_rgba(22,163,74,0.12)] border-t-4 border-secondary-fixed-dim">
                <div className="absolute -top-8 w-16 h-16 bg-secondary-fixed-dim rounded-full flex items-center justify-center shadow-md border-4 border-surface text-on-surface font-bold text-[20px]">3</div>
                <div className="relative mb-4">
                  <div className="w-24 h-24 rounded-full overflow-hidden border-4 border-secondary-fixed-dim bg-surface-variant flex items-center justify-center relative">
                    <img alt={top3[2].name} className="w-full h-full object-cover" src={top3[2].avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${top3[2].name || top3[2].id}&backgroundColor=ffdfbf,ffd5dc,d1d4f9`} />
                  </div>
                  {top3[2].tier && (
                    <div className="absolute inset-0 z-20 pointer-events-none flex items-center justify-center">
                      <img src={top3[2].tier === 'emas' ? '/badges/gold.png' : top3[2].tier === 'perak' ? '/badges/silver.png' : '/badges/bronze.png'} alt="User Badge Frame" className="w-full h-full object-contain drop-shadow-md" style={{ transform: 'scale(1.5)' }} />
                    </div>
                  )}
                </div>
                <h3 className="text-[20px] text-on-surface font-bold text-center">{top3[2].name || 'Anonim'}</h3>
                <p className="text-[14px] text-on-surface-variant mb-4">Warga</p>
                <div className="w-full bg-surface-container rounded-xl p-3 text-center">
                  <span className="block text-primary font-bold text-[20px]">{top3[2].points || 0}</span>
                  <span className="text-[12px] font-semibold text-on-surface-variant">EcoPoints</span>
                </div>
              </div>
              )}
              
            </section>
          ) : (
            <div className="text-center py-20 text-on-surface-variant">Belum ada data.</div>
          )}

          {/* Leaderboard Table List */}
          <section className="bg-surface rounded-2xl shadow-[0_4px_20px_-2px_rgba(22,163,74,0.08)] border border-outline-variant/20 overflow-hidden">
            <div className="overflow-x-auto" style={{ scrollbarWidth: 'thin' }}>
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-surface-container-low text-on-surface-variant text-[14px] font-semibold border-b border-outline-variant/30">
                    <th className="p-4 pl-6 w-16 text-center">Peringkat</th>
                    <th className="p-4 w-[300px]">Warga</th>
                    <th className="p-4 text-right">Total Daur Ulang</th>
                    <th className="p-4 text-right">EcoPoints</th>
                    <th className="p-4 pr-6 text-center hidden sm:table-cell">Badges</th>
                  </tr>
                </thead>
                <tbody className="text-[16px] text-on-surface divide-y divide-outline-variant/10">
                  {restList.length > 0 ? restList.map((user, idx) => (
                    <tr key={user.id} className="hover:bg-surface-container-low/50 transition-colors group">
                      <td className="p-4 pl-6 text-center font-bold text-on-surface-variant group-hover:text-primary transition-colors">{idx + 4}</td>
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <img alt={user.name} className="w-10 h-10 rounded-full object-cover flex-shrink-0" src={user.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.name || user.id}&backgroundColor=d1d4f9,b6e3f4,c0aede`} />
                          <div>
                            <span className="font-bold block text-on-surface">{user.name || 'Anonim'}</span>
                            <span className="text-[12px] text-on-surface-variant block font-medium">Warga</span>
                          </div>
                        </div>
                      </td>
                      <td className="p-4 text-right font-medium">-</td>
                      <td className="p-4 text-right text-secondary-container font-medium">{user.points || 0}</td>
                      <td className="p-4 pr-6 hidden sm:table-cell">
                        <div className="flex justify-center gap-1">
                          {user.tier === 'emas' && <span className="material-symbols-outlined text-[#D97706]" style={{ fontVariationSettings: "'FILL' 1" }} title="Emas">military_tech</span>}
                          {user.tier === 'perak' && <span className="material-symbols-outlined text-[#9CA3AF]" style={{ fontVariationSettings: "'FILL' 1" }} title="Perak">military_tech</span>}
                          {user.tier === 'perunggu' && <span className="material-symbols-outlined text-[#B45309]" style={{ fontVariationSettings: "'FILL' 1" }} title="Perunggu">military_tech</span>}
                        </div>
                      </td>
                    </tr>
                  )) : (
                    <tr>
                      <td colSpan="5" className="p-8 text-center text-on-surface-variant">Belum ada warga lain di peringkat ini. Jadilah yang pertama!</td>
                    </tr>
                  )}
                  {/* Decorative fading row indicating more */}
                  <tr>
                    <td className="p-4 text-center text-on-surface-variant/50 text-[14px] font-medium" colSpan="5">
                      <span className="material-symbols-outlined text-[16px] align-middle mr-1">more_horiz</span>
                      Menampilkan Top 50 Warga
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

        </div>

        {/* Sticky Bottom User Rank Panel */}
        <div className="fixed bottom-[80px] md:bottom-6 left-0 md:left-auto md:right-6 w-full md:w-auto px-4 md:px-0 z-30 pointer-events-none">
          <div className="bg-primary-container/95 text-on-primary-container backdrop-blur-md rounded-xl md:rounded-full px-5 py-3 shadow-lg border border-primary-fixed/30 flex items-center justify-between gap-6 pointer-events-auto transform transition-all hover:scale-[1.02]">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full border-2 border-primary-fixed overflow-hidden flex-shrink-0 bg-surface">
                <img alt="Your avatar" className="w-full h-full object-cover" src={profile?.avatarUrl || "https://lh3.googleusercontent.com/aida-public/AB6AXuCrO7NQ7Sh7v9kqPYVcSorGyTvkCRnyeHXIRRIm85r-8fGoFjE9Qbmruh7pnwvjfw3pZjAuoUTcwlGvq7UW4oo8EYb-ehUfZu9SDhzxTocTLsKKHwGkbuEwGcIKfeABKAQwh9bARsQk-hlTIfDYUoixKTtMfand9TsjOCLfGpjAmqqerP5UP4jP1uAx_EspxmjvNlTzzgf5Q7sm5xRHkT_gCCwC3dFJ4MkV8JKLN2wJPv_ev_nulhGH3VulCCngm3nV-6PiBk8FO_s"} />
              </div>
              <div>
                <span className="text-[10px] font-semibold text-primary-fixed block opacity-90 uppercase tracking-wider mb-0.5">Peringkat Anda</span>
                <span className="text-[15px] font-bold block leading-none">{myRank > 0 ? `Peringkat #${myRank}` : 'Peringkat >10'}</span>
              </div>
            </div>
            <div className="text-right border-l border-primary-fixed/30 pl-4">
              <span className="block text-primary-fixed font-bold text-[18px] leading-none mb-1">
                {(profile?.totalPoints || 0).toLocaleString('id-ID')}
              </span>
              <span className="text-[11px] font-semibold opacity-90 leading-none block mt-1">Eco Pts</span>
            </div>
          </div>
        </div>

      </main>
    </DashboardLayout>
  );
};

export default Leaderboard;
