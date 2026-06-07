import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import ChatbotModal from './ChatbotModal';
import { useAuth } from '../context/AuthContext';

const DashboardLayout = ({ children, activePage = 'dashboard' }) => {
  const navigate = useNavigate();
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  
  const { profile } = useAuth();
  
  const avatarUrl = profile?.avatarUrl || "https://api.dicebear.com/7.x/avataaars/svg?seed=Siti&backgroundColor=c0aede,ffdfbf,d1d4f9";

  const getLinkClass = (page) => {
    if (activePage === page) {
      return "flex items-center gap-md px-md py-sm text-on-primary-container bg-primary-container dark:bg-primary dark:text-on-primary rounded-lg font-bold transition-all";
    }
    return "flex items-center gap-md px-md py-sm text-on-surface-variant dark:text-surface-variant hover:bg-surface-variant/50 hover:translate-x-1 transition-transform duration-200 rounded-lg";
  };

  const getMobileLinkClass = (page) => {
    if (activePage === page) {
      return "flex flex-col items-center justify-center bg-primary-container dark:bg-primary text-on-primary-container dark:text-on-primary rounded-xl px-2 sm:px-4 py-1.5 sm:py-2 scale-100 shadow-md transition-transform flex-1 max-w-[4rem] sm:max-w-none";
    }
    return "flex flex-col items-center justify-center text-on-surface-variant dark:text-surface-variant hover:bg-surface-container-high/50 rounded-xl px-1 sm:px-3 py-1 flex-1 max-w-[4rem] sm:max-w-none";
  };

  return (
    <div className="bg-background text-on-background min-h-screen flex overflow-x-hidden font-body-md">
      {/* Overlay for Mobile Menu */}
      {isMobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[60] lg:hidden transition-opacity"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* SideNavBar */}
      <nav className={`flex flex-col h-[100dvh] py-lg px-md gap-sm bg-surface dark:bg-inverse-surface w-64 fixed left-0 top-0 shadow-xl lg:shadow-md bg-surface-container-low dark:bg-surface-container-highest z-[70] lg:z-40 border-r border-outline-variant/30 transition-transform duration-300 ease-in-out ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}>
        <div className="mb-xl flex items-center gap-sm">
          <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center text-on-primary font-bold">
            <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>eco</span>
          </div>
          <div>
            <h1 className="text-headline-md font-headline-md font-extrabold text-primary">EcoKadia</h1>
            <p className="text-label-sm font-label-sm text-on-surface-variant">Kecamatan Kadia</p>
          </div>
        </div>
        <div className="flex-1 flex flex-col gap-xs overflow-y-auto pr-2 pb-4" style={{ scrollbarWidth: 'thin', scrollbarColor: 'var(--primary) transparent' }}>
          <Link onClick={() => setIsMobileMenuOpen(false)} to="/dashboard" className={getLinkClass('dashboard')}>
            <span className="material-symbols-outlined">dashboard</span>
            <span className="text-label-md font-label-md">Dashboard</span>
          </Link>
          <Link onClick={() => setIsMobileMenuOpen(false)} to="/klasifikasi" className={getLinkClass('klasifikasi')}>
            <span className="material-symbols-outlined">category</span>
            <span className="text-label-md font-label-md">Klasifikasi Sampah</span>
          </Link>
          <Link onClick={() => setIsMobileMenuOpen(false)} to="/setoran" className={getLinkClass('setoran')}>
            <span className="material-symbols-outlined">recycling</span>
            <span className="text-label-md font-label-md">Setoran Sampah</span>
          </Link>
          <Link onClick={() => setIsMobileMenuOpen(false)} to="/peta" className={getLinkClass('peta')}>
            <span className="material-symbols-outlined">map</span>
            <span className="text-label-md font-label-md">Peta</span>
          </Link>
          <Link onClick={() => setIsMobileMenuOpen(false)} to="/riwayat" className={getLinkClass('riwayat')}>
            <span className="material-symbols-outlined">history</span>
            <span className="text-label-md font-label-md">Riwayat</span>
          </Link>
          <Link onClick={() => setIsMobileMenuOpen(false)} to="/reward" className={getLinkClass('reward')}>
            <span className="material-symbols-outlined">military_tech</span>
            <span className="text-label-md font-label-md">Reward</span>
          </Link>
          <Link onClick={() => setIsMobileMenuOpen(false)} to="/marketplace" className={getLinkClass('marketplace')}>
            <span className="material-symbols-outlined">storefront</span>
            <span className="text-label-md font-label-md">Marketplace</span>
          </Link>
          <Link onClick={() => setIsMobileMenuOpen(false)} to="/forum" className={getLinkClass('forum')}>
            <span className="material-symbols-outlined">forum</span>
            <span className="text-label-md font-label-md">Forum</span>
          </Link>
          <Link onClick={() => setIsMobileMenuOpen(false)} to="/leaderboard" className={getLinkClass('leaderboard')}>
            <span className="material-symbols-outlined">leaderboard</span>
            <span className="text-label-md font-label-md">Leaderboard</span>
          </Link>
          <Link onClick={() => setIsMobileMenuOpen(false)} to="/edukasi" className={getLinkClass('edukasi')}>
            <span className="material-symbols-outlined">menu_book</span>
            <span className="text-label-md font-label-md">Edukasi</span>
          </Link>
          <Link onClick={() => setIsMobileMenuOpen(false)} to="/lapor" className={getLinkClass('lapor')}>
            <span className="material-symbols-outlined">campaign</span>
            <span className="text-label-md font-label-md">Lapor Masalah</span>
          </Link>
        </div>
        <div className="mt-auto pt-md border-t border-outline-variant/30">
          <button 
            onClick={() => { setIsChatOpen(true); setIsMobileMenuOpen(false); }}
            className="w-full flex items-center justify-center gap-sm py-sm px-md bg-secondary-container text-on-secondary-container rounded-full font-label-md text-label-md hover:opacity-90 transition-opacity"
          >
            <span className="material-symbols-outlined">smart_toy</span>
            <span>EcoBot Chat</span>
          </button>
        </div>
      </nav>

      {/* Main Content Area */}
      <div className="flex-1 lg:ml-64 flex flex-col min-h-screen relative w-full">
        {/* TopAppBar */}
        {activePage !== 'peta' && (
          <header className="fixed top-0 left-0 lg:left-64 right-0 z-40 flex justify-between items-center px-margin-mobile md:px-margin-desktop py-md bg-surface/70 dark:bg-inverse-surface/70 backdrop-blur-xl border-b border-outline-variant/20 shadow-sm transition-all h-20">
            <div className="flex items-center gap-md">
              {/* Mobile Menu Button */}
              <button 
                onClick={() => setIsMobileMenuOpen(true)}
                className="lg:hidden text-on-surface p-1 rounded-lg hover:bg-surface-variant transition-colors"
              >
                <span className="material-symbols-outlined">menu</span>
              </button>
              {activePage !== 'marketplace' && activePage !== 'forum' && activePage !== 'leaderboard' && activePage !== 'edukasi' ? (
                <div className="hidden lg:flex items-center relative group">
                  <span className="material-symbols-outlined absolute left-4 text-on-surface-variant group-focus-within:text-primary transition-colors text-[20px] pointer-events-none">search</span>
                  <input 
                    className="w-72 bg-white border-2 border-outline-variant/40 hover:border-primary/50 focus:border-primary focus:ring-4 focus:ring-primary/10 rounded-full py-2.5 pl-11 pr-4 text-[14px] font-bold text-on-surface outline-none transition-all placeholder:text-on-surface-variant/60 shadow-sm" 
                    placeholder="Cari di EcoKadia..." 
                    type="text" 
                  />
                </div>
              ) : (
                <h2 className="hidden lg:block font-headline-md text-[20px] font-black text-on-surface capitalize tracking-wide">{activePage}</h2>
              )}
            </div>
            <div className="flex items-center gap-md">
              <button className="text-on-surface-variant hover:text-primary transition-colors hover:bg-primary/5 p-2 rounded-full relative" onClick={() => setIsNotifOpen(!isNotifOpen)}>
                <span className="material-symbols-outlined">notifications</span>
                <span className="absolute top-2 right-2 w-2 h-2 bg-error rounded-full"></span>
              </button>
              <Link to="/profil" className="w-10 h-10 rounded-full bg-secondary-container overflow-hidden border-2 border-surface shadow-sm cursor-pointer hover:border-primary transition-colors">
                <img alt="User profile avatar" className="w-full h-full object-cover" src={avatarUrl} />
              </Link>
            </div>
          </header>
        )}

        {/* Notification Dropdown Panel */}
        <div className={`fixed top-20 right-4 lg:right-8 w-[calc(100vw-2rem)] sm:w-80 md:w-[400px] bg-white/80 backdrop-blur-xl border border-white/40 rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.12)] z-[60] overflow-hidden flex flex-col transform origin-top-right transition-all duration-300 ${isNotifOpen ? 'scale-100 opacity-100' : 'scale-95 opacity-0 pointer-events-none'}`}>
          <div className="px-lg py-md border-b border-outline-variant/30 flex justify-between items-center bg-surface/80">
            <h3 className="text-headline-sm font-headline-sm font-bold text-on-surface">Notifikasi</h3>
            <button className="text-label-sm font-label-sm text-primary font-medium hover:underline">Tandai semua dibaca</button>
          </div>
          <div className="flex-1 overflow-y-auto max-h-[614px]">
            {/* Notification Items */}
            <div className="px-lg py-md border-b border-outline-variant/10 hover:bg-surface-container-low transition-colors cursor-pointer flex gap-md bg-primary/5">
              <div className="w-10 h-10 rounded-full bg-primary-container text-primary flex items-center justify-center flex-shrink-0 mt-1">
                <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>check_circle</span>
              </div>
              <div>
                <h4 className="text-label-md font-label-md text-on-surface font-bold mb-xs">Setoran Berhasil</h4>
                <p className="text-body-md font-body-md text-on-surface-variant text-sm leading-snug">Setoran 2.5kg plastik botol telah dikonfirmasi oleh Bank Sampah Kadia.</p>
                <span className="text-label-sm font-label-sm text-outline mt-sm block">Baru saja</span>
              </div>
            </div>
            <div className="px-lg py-md border-b border-outline-variant/10 hover:bg-surface-container-low transition-colors cursor-pointer flex gap-md bg-primary/5">
              <div className="w-10 h-10 rounded-full bg-secondary-fixed text-on-secondary-container flex items-center justify-center flex-shrink-0 mt-1">
                <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>stars</span>
              </div>
              <div>
                <h4 className="text-label-md font-label-md text-on-surface font-bold mb-xs">Reward Baru Tersedia</h4>
                <p className="text-body-md font-body-md text-on-surface-variant text-sm leading-snug">Voucher diskon 20% di Toko Sayur Lestari sekarang bisa ditukar dengan 500 Poin.</p>
                <span className="text-label-sm font-label-sm text-outline mt-sm block">2 jam yang lalu</span>
              </div>
            </div>
            <div className="px-lg py-md border-b border-outline-variant/10 hover:bg-surface-container-low transition-colors cursor-pointer flex gap-md">
              <div className="w-10 h-10 rounded-full bg-surface-variant text-on-surface-variant flex items-center justify-center flex-shrink-0 mt-1">
                <span className="material-symbols-outlined">forum</span>
              </div>
              <div>
                <h4 className="text-label-md font-label-md text-on-surface font-bold mb-xs">Pengumuman Forum</h4>
                <p className="text-body-md font-body-md text-on-surface-variant text-sm leading-snug">Diskusi baru tentang "Cara Efektif Kompos di Rumah" telah dipublikasikan.</p>
                <span className="text-label-sm font-label-sm text-outline mt-sm block">Kemarin</span>
              </div>
            </div>
            <div className="px-lg py-md hover:bg-surface-container-low transition-colors cursor-pointer flex gap-md">
              <div className="w-10 h-10 rounded-full bg-tertiary-container text-on-tertiary-container flex items-center justify-center flex-shrink-0 mt-1">
                <span className="material-symbols-outlined">local_shipping</span>
              </div>
              <div>
                <h4 className="text-label-md font-label-md text-on-surface font-bold mb-xs">Jadwal Penjemputan</h4>
                <p className="text-body-md font-body-md text-on-surface-variant text-sm leading-snug">Pengingat: Truk sampah organik akan tiba besok pagi pukul 07:00 WITA.</p>
                <span className="text-label-sm font-label-sm text-outline mt-sm block">Kemarin</span>
              </div>
            </div>
          </div>
          <div className="px-lg py-sm border-t border-outline-variant/30 bg-surface/50 text-center">
            <button className="text-label-md font-label-md text-primary font-bold hover:text-primary-container transition-colors py-2">Lihat Semua Notifikasi</button>
          </div>
        </div>

        {/* Overlay to close notification panel when clicking outside */}
        {isNotifOpen && (
          <div 
            className="fixed inset-0 z-50 bg-black/5 backdrop-blur-[2px] transition-all" 
            onClick={() => setIsNotifOpen(false)}
          ></div>
        )}

        {/* Dynamic Children (Page Content) */}
        {children}

      </div>

      {/* BottomNavBar (Mobile & Tablet) */}
      <nav className="fixed bottom-0 left-0 w-full z-40 flex justify-between sm:justify-around items-center px-2 sm:px-4 pb-4 pt-2 lg:hidden bg-surface/90 dark:bg-inverse-surface/90 backdrop-blur-lg border-t border-outline-variant/20 shadow-[0_-4px_20px_-2px_rgba(22,163,74,0.1)] rounded-t-2xl gap-1">
        <Link className={getMobileLinkClass('dashboard')} to="/dashboard">
          <span className="material-symbols-outlined text-[22px] sm:text-[24px]" style={{ fontVariationSettings: activePage === 'dashboard' ? "'FILL' 1" : "" }}>home</span>
          <span className="text-[10px] sm:text-label-sm-mobile font-bold mt-0.5 sm:mt-1 truncate w-full text-center">Home</span>
        </Link>
        <Link className={getMobileLinkClass('klasifikasi')} to="/klasifikasi">
          <span className="material-symbols-outlined text-[22px] sm:text-[24px]" style={{ fontVariationSettings: activePage === 'klasifikasi' ? "'FILL' 1" : "" }}>category</span>
          <span className="text-[10px] sm:text-label-sm-mobile font-bold mt-0.5 sm:mt-1 truncate w-full text-center">Kategori</span>
        </Link>
        <Link className={getMobileLinkClass('setoran')} to="/setoran">
          <span className="material-symbols-outlined text-[22px] sm:text-[24px]" style={{ fontVariationSettings: activePage === 'setoran' ? "'FILL' 1" : "" }}>add_circle</span>
          <span className="text-[10px] sm:text-label-sm-mobile font-bold mt-0.5 sm:mt-1 truncate w-full text-center">Setor</span>
        </Link>
        <Link className={getMobileLinkClass('peta')} to="/peta">
          <span className="material-symbols-outlined text-[22px] sm:text-[24px]" style={{ fontVariationSettings: activePage === 'peta' ? "'FILL' 1" : "" }}>map</span>
          <span className="text-[10px] sm:text-label-sm-mobile font-bold mt-0.5 sm:mt-1 truncate w-full text-center">Maps</span>
        </Link>
        <Link className={getMobileLinkClass('riwayat')} to="/riwayat">
          <span className="material-symbols-outlined text-[22px] sm:text-[24px]" style={{ fontVariationSettings: activePage === 'riwayat' ? "'FILL' 1" : "" }}>history</span>
          <span className="text-[10px] sm:text-label-sm-mobile font-bold mt-0.5 sm:mt-1 truncate w-full text-center">Riwayat</span>
        </Link>
        <Link className={getMobileLinkClass('reward')} to="/reward">
          <span className="material-symbols-outlined text-[22px] sm:text-[24px]" style={{ fontVariationSettings: activePage === 'reward' ? "'FILL' 1" : "" }}>stars</span>
          <span className="text-[10px] sm:text-label-sm-mobile font-bold mt-0.5 sm:mt-1 truncate w-full text-center">Reward</span>
        </Link>
      </nav>

      <ChatbotModal isOpen={isChatOpen} onClose={() => setIsChatOpen(false)} />
    </div>
  );
};

export default DashboardLayout;
