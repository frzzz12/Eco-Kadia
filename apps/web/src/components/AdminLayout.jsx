import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { signOut } from '../lib/auth-client';
import api from '../lib/api';

const AdminLayout = ({ children, activePage = 'dashboard' }) => {
  const navigate = useNavigate();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { profile } = useAuth();

  const handleLogout = async () => {
    try {
      await signOut();
      navigate('/login');
    } catch (err) {
      console.error(err);
      navigate('/login');
    }
  };

  const navItems = [
    { id: 'dashboard', icon: 'dashboard', label: 'Ringkasan', path: '/admin' },
    { id: 'users', icon: 'group', label: 'Kelola Pengguna', path: '/admin/users' },
    { id: 'deposits', icon: 'recycling', label: 'Setoran Sampah', path: '/admin/deposits' },
    { id: 'categories', icon: 'category', label: 'Kategori Sampah', path: '/admin/categories' },
    { id: 'marketplace', icon: 'storefront', label: 'Marketplace Mitra', path: '/admin/marketplace' },
    { id: 'rewards', icon: 'card_giftcard', label: 'Validasi Reward', path: '/admin/rewards' },
    { id: 'complaints', icon: 'report', label: 'Laporan Warga', path: '/admin/complaints' },
    { id: 'articles', icon: 'menu_book', label: 'Artikel & Edukasi', path: '/admin/articles' },
    { id: 'locations', icon: 'map', label: 'Kelola Lokasi', path: '/admin/locations' },
    { id: 'reports', icon: 'bar_chart', label: 'Statistik', path: '/admin/reports' },
  ];

  return (
    <div className="h-screen w-full bg-[#f4f7f6] flex overflow-hidden selection:bg-[#064E3B]/20 selection:text-[#064E3B]">
      {/* Sidebar - Desktop */}
      <aside className="hidden md:flex flex-col w-[280px] h-full bg-white border-r border-slate-200/80 shadow-sm z-30 overflow-y-auto">
        <div className="p-8 flex items-center gap-3 shrink-0">
          <div className="w-10 h-10 bg-[#064E3B] rounded-xl flex items-center justify-center shadow-md shadow-[#064E3B]/20">
            <span className="material-symbols-outlined text-white font-bold">admin_panel_settings</span>
          </div>
          <div>
            <span className="font-display font-black text-[22px] tracking-tight text-slate-900 block leading-none">EcoKadia</span>
            <span className="text-[11px] font-bold tracking-widest text-[#064E3B] uppercase opacity-90">Admin Console</span>
          </div>
        </div>

        <nav className="flex-1 px-4 mt-2 space-y-1.5">
          {navItems.map((item) => {
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                onClick={() => navigate(item.path)}
                className={`w-full flex items-center gap-4 px-4 py-3.5 rounded-xl transition-all duration-300 font-bold group relative overflow-hidden ${
                  isActive 
                    ? 'bg-[#064E3B] text-white shadow-md shadow-[#064E3B]/20' 
                    : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                {isActive && (
                  <motion.div 
                    layoutId="admin-active-bg"
                    className="absolute inset-0 bg-[#064E3B] rounded-xl"
                    initial={false}
                    transition={{ type: "spring", stiffness: 300, damping: 30 }}
                  />
                )}
                <span className={`material-symbols-outlined relative z-10 transition-transform duration-300 ${isActive ? 'scale-110 text-white' : 'group-hover:scale-110 text-slate-400 group-hover:text-[#064E3B]'}`} style={{ fontVariationSettings: isActive ? "'FILL' 1" : "'FILL' 0" }}>
                  {item.icon}
                </span>
                <span className="relative z-10">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-200/80 shrink-0">
          <div className="flex items-center gap-3 p-4 bg-slate-50 border border-slate-100 rounded-2xl mb-4">
             <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=admin&backgroundColor=e2e8f0`} alt="Admin" className="w-10 h-10 rounded-full bg-slate-200" />
             <div className="flex-1 min-w-0">
               <span className="block font-bold text-[14px] text-slate-900 truncate">{profile?.name || 'Admin'}</span>
               <span className="block text-[11px] font-medium text-slate-500 truncate">Super Admin</span>
             </div>
          </div>
          <button 
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 py-3 text-red-600 bg-red-50 hover:bg-red-600 hover:text-white rounded-xl transition-all font-bold"
          >
            <span className="material-symbols-outlined text-[20px]">logout</span>
            Keluar
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col relative h-full overflow-y-auto bg-[#f4f7f6]">
        
        {/* Mobile Header */}
        <header className="md:hidden sticky top-0 bg-white border-b border-slate-200/80 z-40 px-5 py-4 flex items-center justify-between shadow-sm">
          <div className="flex items-center gap-2">
             <div className="w-8 h-8 bg-[#064E3B] rounded-lg flex items-center justify-center shadow-sm">
                <span className="material-symbols-outlined text-white text-[18px]">admin_panel_settings</span>
             </div>
             <span className="font-display font-black text-[18px] text-slate-900">EcoAdmin</span>
          </div>
          <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} className="p-2 text-slate-600 bg-slate-50 rounded-lg hover:bg-slate-100">
            <span className="material-symbols-outlined">{isMobileMenuOpen ? 'close' : 'menu'}</span>
          </button>
        </header>

        {/* Mobile Nav Overlay */}
        <AnimatePresence>
          {isMobileMenuOpen && (
            <motion.div 
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="md:hidden fixed inset-x-0 top-[72px] bottom-0 bg-white z-30 p-5 flex flex-col shadow-xl"
            >
              <nav className="flex-1 space-y-2">
                {navItems.map((item) => {
                  const isActive = activePage === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        navigate(item.path);
                        setIsMobileMenuOpen(false);
                      }}
                      className={`w-full flex items-center gap-4 px-4 py-4 rounded-xl font-bold ${
                        isActive ? 'bg-[#064E3B] text-white shadow-md' : 'text-slate-600 bg-slate-50 border border-slate-100'
                      }`}
                    >
                      <span className="material-symbols-outlined" style={{ fontVariationSettings: isActive ? "'FILL' 1" : "'FILL' 0" }}>
                        {item.icon}
                      </span>
                      {item.label}
                    </button>
                  );
                })}
              </nav>
              <button 
                onClick={handleLogout}
                className="mt-auto w-full flex items-center justify-center gap-2 py-4 text-white bg-red-600 hover:bg-red-700 transition-colors rounded-xl font-bold"
              >
                <span className="material-symbols-outlined">logout</span>
                Keluar
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Page Content */}
        {children}
      </div>
    </div>
  );
};

export default AdminLayout;
