import { useState } from 'react';
import DashboardLayout from '../components/DashboardLayout';
import { useAuth } from '../context/AuthContext';

const Leaderboard = () => {
  const [timeframe, setTimeframe] = useState('Bulan Ini');
  const { profile } = useAuth();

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
          <section className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8 items-end mb-8 pt-10">
            
            {/* Rank 2 (Silver) */}
            <div className="order-2 md:order-1 bg-white/70 backdrop-blur-md rounded-2xl p-6 flex flex-col items-center relative transform transition-transform hover:-translate-y-2 shadow-[0_8px_32px_-4px_rgba(22,163,74,0.12)] border-t-4 border-surface-dim">
              <div className="absolute -top-8 w-16 h-16 bg-surface-dim rounded-full flex items-center justify-center shadow-md border-4 border-surface text-on-surface font-bold text-[20px]">2</div>
              <div className="w-24 h-24 rounded-full overflow-hidden mb-4 border-4 border-surface-dim">
                <img alt="Avatar Juara 2" className="w-full h-full object-cover" src="https://lh3.googleusercontent.com/aida-public/AB6AXuCFRNaFx-Yrrg1KRBAtnrvWzhZ7LHl-0KByPXphQ28uQ0Sou2yELU1ORU44tudz-NtgqbRK71Du2pcD1G_HTYj5FFcbeEU7L9KG3QIL5V4hvvEYBfWfe6agt2X2ErP3QABQwvwZIGk1JL51AqKrCqoETIkX1kSR-LhhryROY7mo2w85BJTwKSLY_HROQIPKDi0V8jltBqPpz-BLZWWSD69qxr-v3OQ9rzuhQlBfD_eHFFInmJYa9x3jSFzBibAT-XqLsYpDeT4b1Gg" />
              </div>
              <h3 className="text-[20px] text-on-surface font-bold text-center">Siti Aminah</h3>
              <p className="text-[14px] text-on-surface-variant mb-4">RW 03</p>
              <div className="w-full bg-surface-container rounded-xl p-3 text-center">
                <span className="block text-primary font-bold text-[20px]">45 kg</span>
                <span className="text-[12px] font-semibold text-on-surface-variant">Sampah Terdaur</span>
              </div>
            </div>
            
            {/* Rank 1 (Gold / Champion) */}
            <div className="order-1 md:order-2 bg-gradient-to-b from-surface-container-lowest to-surface rounded-2xl p-8 flex flex-col items-center relative transform transition-transform hover:-translate-y-2 shadow-[0_12px_40px_-8px_rgba(254,166,25,0.2)] border border-secondary-container/30 z-10">
              <div className="absolute -top-10">
                <span className="material-symbols-outlined text-[64px] text-secondary-container drop-shadow-md" style={{ fontVariationSettings: "'FILL' 1" }}>workspace_premium</span>
              </div>
              <div className="w-32 h-32 rounded-full overflow-hidden mb-4 border-4 border-secondary-container p-1 bg-surface mt-4 relative">
                <img alt="Avatar Juara 1" className="w-full h-full object-cover rounded-full" src="https://lh3.googleusercontent.com/aida-public/AB6AXuAS5tVktxn40a-0BGG_UelAWEsCQJfdORJEo7PxQT5EO7sbcL-68aR02TZaYisITonMYTFPSuo5Gf500Si26xwOLAzNWwE5UGzHl3_4UuHtv4nuemaDkPZAmbGwdrAERVSRKuv13H6b5uA9WkKtYfuKRlS1tjo3BHGrQJwEtEtSux5kHhBm4LDwD0Qj-4UF9t57dwmKgU4hT112drPBgQpbD0Se9rpfsfysMVmnTf9mzPyq9fIpwcoN-QXzdA7FU4fa_SUMKKL20tQ" />
              </div>
              <div className="text-center mb-6">
                <span className="inline-block px-3 py-1 bg-secondary-container/10 text-secondary-container text-[12px] font-semibold rounded-full mb-2 border border-secondary-container/20">Champion of the Month</span>
                <h3 className="text-[32px] font-bold bg-clip-text text-transparent bg-gradient-to-br from-[#fea619] to-[#ffb95f]">Budi Santoso</h3>
                <p className="text-[16px] text-on-surface-variant">RW 01</p>
              </div>
              <div className="w-full grid grid-cols-2 gap-4">
                <div className="bg-surface-container-low rounded-xl p-4 text-center border border-outline-variant/30">
                  <span className="material-symbols-outlined text-primary mb-1">recycling</span>
                  <span className="block text-primary font-bold text-[20px]">62 kg</span>
                  <span className="text-[12px] font-semibold text-on-surface-variant">Terdaur</span>
                </div>
                <div className="bg-surface-container-low rounded-xl p-4 text-center border border-outline-variant/30">
                  <span className="material-symbols-outlined text-secondary-container mb-1">stars</span>
                  <span className="block text-secondary-container font-bold text-[20px]">1.2K</span>
                  <span className="text-[12px] font-semibold text-on-surface-variant">EcoPoints</span>
                </div>
              </div>
            </div>

            {/* Rank 3 (Bronze) */}
            <div className="order-3 md:order-3 bg-white/70 backdrop-blur-md rounded-2xl p-6 flex flex-col items-center relative transform transition-transform hover:-translate-y-2 shadow-[0_8px_32px_-4px_rgba(22,163,74,0.12)] border-t-4 border-secondary-fixed-dim">
              <div className="absolute -top-8 w-16 h-16 bg-secondary-fixed-dim rounded-full flex items-center justify-center shadow-md border-4 border-surface text-on-surface font-bold text-[20px]">3</div>
              <div className="w-24 h-24 rounded-full overflow-hidden mb-4 border-4 border-secondary-fixed-dim">
                <img alt="Avatar Juara 3" className="w-full h-full object-cover" src="https://lh3.googleusercontent.com/aida-public/AB6AXuAQeVK211OzCnHI5tO7k-oInTfZieWU-NGpCpnK6E6GD4yALkWbyOmEWAtlVpKEH_A8fqYt1JW28d7cpsQoAn_9IdZR6sBWhoHTTCZfyRpmWC378sF58dGEVXDdFzh3xcY8lochepRQyXRF4_nZbKaH44oBMlbXNrX64H-0qZcJWSyC_dBaWqvaGOWIk42xopCi9Bh4wtR_Y074h9SH3k4NOgERYJopTcyIEWyqKAO8sJ9ccBvex6bOJ2wFrffGS4dzrOj6gUlgLss" />
              </div>
              <h3 className="text-[20px] text-on-surface font-bold text-center">Ibu Kartini</h3>
              <p className="text-[14px] text-on-surface-variant mb-4">RW 05</p>
              <div className="w-full bg-surface-container rounded-xl p-3 text-center">
                <span className="block text-primary font-bold text-[20px]">38 kg</span>
                <span className="text-[12px] font-semibold text-on-surface-variant">Sampah Terdaur</span>
              </div>
            </div>
            
          </section>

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
                  
                  {/* Row 4 */}
                  <tr className="hover:bg-surface-container-low/50 transition-colors group">
                    <td className="p-4 pl-6 text-center font-bold text-on-surface-variant group-hover:text-primary transition-colors">4</td>
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-tertiary-container text-on-tertiary-container flex items-center justify-center font-bold text-[14px] flex-shrink-0">
                          AD
                        </div>
                        <div>
                          <span className="font-bold block text-on-surface">Agus Dermawan</span>
                          <span className="text-[12px] text-on-surface-variant block font-medium">RW 02</span>
                        </div>
                      </div>
                    </td>
                    <td className="p-4 text-right font-medium">32 kg</td>
                    <td className="p-4 text-right text-secondary-container font-medium">850</td>
                    <td className="p-4 pr-6 hidden sm:table-cell">
                      <div className="flex justify-center gap-1">
                        <span className="material-symbols-outlined text-tertiary" style={{ fontVariationSettings: "'FILL' 1" }} title="Penyetor Konsisten">local_fire_department</span>
                        <span className="material-symbols-outlined text-primary" style={{ fontVariationSettings: "'FILL' 1" }} title="Pahlawan Plastik">water_drop</span>
                      </div>
                    </td>
                  </tr>

                  {/* Row 5 */}
                  <tr className="hover:bg-surface-container-low/50 transition-colors group">
                    <td className="p-4 pl-6 text-center font-bold text-on-surface-variant group-hover:text-primary transition-colors">5</td>
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <img alt="Avatar Dian" className="w-10 h-10 rounded-full object-cover flex-shrink-0" src="https://lh3.googleusercontent.com/aida-public/AB6AXuB_zmx_kvqyhGY6prtrHjXZnMUmWWywX3YOyUIc45xOTYYvw7Trhqc50DDMt_NjzgX8lZIhEnhdXI0tO8cOPi9khd3ofZkp24WQ2NmqMiI5HtjsThjGnd98MHdDFfOYEez_hejcNx-t6L80EUdeiLcDq551fLbfKEgWlLRkNb2PWcpzGe5WhyXco3iJbDpVFgo68xkCGE5n4rqFRFtDMVWMbTnDzN0sb-gjUOPWtvVnLxRE_waDEa3_RfTTeu2ymRlhhHp1O0spN2Y" />
                        <div>
                          <span className="font-bold block text-on-surface">Dian Pertiwi</span>
                          <span className="text-[12px] text-on-surface-variant block font-medium">RW 04</span>
                        </div>
                      </div>
                    </td>
                    <td className="p-4 text-right font-medium">29 kg</td>
                    <td className="p-4 text-right text-secondary-container font-medium">720</td>
                    <td className="p-4 pr-6 hidden sm:table-cell">
                      <div className="flex justify-center gap-1">
                        <span className="material-symbols-outlined text-primary" style={{ fontVariationSettings: "'FILL' 1" }} title="Penggerak Komunitas">group</span>
                      </div>
                    </td>
                  </tr>

                  {/* Row 6 */}
                  <tr className="hover:bg-surface-container-low/50 transition-colors group">
                    <td className="p-4 pl-6 text-center font-bold text-on-surface-variant group-hover:text-primary transition-colors">6</td>
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-primary-container text-on-primary-container flex items-center justify-center font-bold text-[14px] flex-shrink-0">
                          FA
                        </div>
                        <div>
                          <span className="font-bold block text-on-surface">Fajar Anwar</span>
                          <span className="text-[12px] text-on-surface-variant block font-medium">RW 01</span>
                        </div>
                      </div>
                    </td>
                    <td className="p-4 text-right font-medium">25 kg</td>
                    <td className="p-4 text-right text-secondary-container font-medium">600</td>
                    <td className="p-4 pr-6 hidden sm:table-cell">
                      <div className="flex justify-center gap-1">
                        <span className="material-symbols-outlined text-surface-tint" style={{ fontVariationSettings: "'FILL' 1" }} title="Daur Ulang Organik">compost</span>
                      </div>
                    </td>
                  </tr>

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
                <span className="text-[15px] font-bold block leading-none">{profile?.name ? `Halo, ${profile.name.split(' ')[0]}` : 'Peringkat #42'}</span>
              </div>
            </div>
            <div className="text-right border-l border-primary-fixed/30 pl-4">
              <span className="block text-primary-fixed font-bold text-[18px] leading-none mb-1">12 kg</span>
              <span className="text-[11px] font-semibold opacity-90 leading-none block mt-1">350 Pts</span>
            </div>
          </div>
        </div>

      </main>
    </DashboardLayout>
  );
};

export default Leaderboard;
