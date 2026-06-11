import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../components/DashboardLayout';
import { useAuth } from '../context/AuthContext';
import { signOut, authClient } from '../lib/auth-client';
import api from '../lib/api';

const DEFAULT_AVATARS = [
  "https://api.dicebear.com/7.x/avataaars/svg?seed=Siti&backgroundColor=c0aede,ffdfbf,d1d4f9",
  "https://api.dicebear.com/7.x/avataaars/svg?seed=Budi&backgroundColor=b6e3f4,c0aede,d1d4f9",
  "https://api.dicebear.com/7.x/avataaars/svg?seed=Nisa&backgroundColor=ffdfbf,ffd5dc,d1d4f9",
  "https://api.dicebear.com/7.x/avataaars/svg?seed=Agus&backgroundColor=d1d4f9,b6e3f4,c0aede",
  "https://api.dicebear.com/7.x/avataaars/svg?seed=Dewi&backgroundColor=ffd5dc,ffdfbf,b6e3f4",
  "https://api.dicebear.com/7.x/avataaars/svg?seed=Ahmad&backgroundColor=c0aede,b6e3f4,d1d4f9"
];

const Profil = () => {
  const navigate = useNavigate();
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isSecurityModalOpen, setIsSecurityModalOpen] = useState(false);
  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false);
  const [isSettingUp2FA, setIsSettingUp2FA] = useState(false);
  const [twoFactorCode, setTwoFactorCode] = useState('');
  const [passwordForm, setPasswordForm] = useState({ current: '', new: '', confirm: '' });
  const [totalWeight, setTotalWeight] = useState(0);
  
  const { user, profile, totalDeposits, refetchProfile } = useAuth();
  const [editForm, setEditForm] = useState({
    name: user?.name || "",
    location: profile?.district ? `Kecamatan ${profile.district}, Kelurahan ${profile.village}` : "Kecamatan Kadia, Kelurahan Bende",
    phone: profile?.phone || "0812-3456-7890",
    address: profile?.address || "Jl. Boulevard No. 123, Kel. Bende",
    avatarUrl: profile?.avatarUrl || DEFAULT_AVATARS[0]
  });

  const joinDate = user?.createdAt 
    ? new Date(user.createdAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })
    : 'Baru saja';

  let currentBadge = null;
  if (totalDeposits >= 5) currentBadge = '/badges/gold.png';
  else if (totalDeposits >= 3) currentBadge = '/badges/silver.png';
  else if (totalDeposits >= 1) currentBadge = '/badges/bronze.png';

  useEffect(() => {
    if (user || profile) {
      setEditForm({
        name: user?.name || "",
        location: profile?.district ? `Kecamatan ${profile.district}, Kelurahan ${profile.village}` : "Kecamatan Kadia, Kelurahan Bende",
        phone: profile?.phone || "0812-3456-7890",
        address: profile?.address || "Jl. Boulevard No. 123, Kel. Bende",
        avatarUrl: profile?.avatarUrl || DEFAULT_AVATARS[0]
      });

      api.get('/deposits')
        .then(res => {
          const weight = res.data.reduce((acc, curr) => acc + Number(curr.totalWeight || 0), 0);
          setTotalWeight(weight);
        })
        .catch(console.error);
    }
  }, [user, profile]);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    try {
      let district = "";
      let village = "";
      const parts = editForm.location.split(',');
      if (parts.length > 0) district = parts[0].replace(/kecamatan/i, '').trim();
      if (parts.length > 1) village = parts[1].replace(/kelurahan/i, '').trim();

      await api.put('/users/me', {
        name: editForm.name,
        phone: editForm.phone,
        address: editForm.address,
        avatarUrl: editForm.avatarUrl,
        district,
        village
      });
      
      // Update session user name directly with better-auth client
      if (editForm.name !== user?.name) {
        await authClient.updateUser({ name: editForm.name });
      }

      await refetchProfile();
      setIsEditModalOpen(false);
    } catch (error) {
      console.error("Gagal update profil:", error);
      alert("Gagal memperbarui profil.");
    }
  };

  const handleLogout = async () => {
    await signOut();
    navigate('/login');
  };

  const handleSaveSecurity = async (e) => {
    e.preventDefault();
    
    if (!passwordForm.current) {
      alert("Masukkan kata sandi saat ini!");
      return;
    }
    if (passwordForm.new && passwordForm.new !== passwordForm.confirm) {
      alert("Kata sandi baru tidak cocok!");
      return;
    }
    if (passwordForm.new && passwordForm.new.length < 8) {
      alert("Kata sandi baru harus minimal 8 karakter!");
      return;
    }

    try {
      const { data, error } = await authClient.changePassword({
        newPassword: passwordForm.new,
        currentPassword: passwordForm.current,
        revokeOtherSessions: true
      });

      if (error) {
        alert(error.message || "Gagal mengubah kata sandi. Periksa kembali kata sandi saat ini.");
        return;
      }

      alert("Kata sandi berhasil diubah!");
      setIsSecurityModalOpen(false);
      setPasswordForm({ current: '', new: '', confirm: '' });
    } catch (err) {
      console.error(err);
      alert("Terjadi kesalahan jaringan saat mengubah sandi.");
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Custom Header for Profile */}
      <header className="fixed top-0 left-0 w-full z-50 flex justify-between items-center px-4 md:px-8 py-4 bg-surface/70 backdrop-blur-xl border-b border-surface-variant shadow-sm">
        <div className="flex items-center gap-4">
          <button 
            onClick={() => navigate(-1)}
            className="w-10 h-10 rounded-full flex items-center justify-center bg-surface-container hover:bg-surface-variant transition-colors"
          >
            <span className="material-symbols-outlined text-on-surface">arrow_back</span>
          </button>
          <h1 className="text-[20px] font-bold text-on-surface">Profil Pengguna</h1>
        </div>
      </header>

      <main className="flex-1 w-full pb-12 pt-24 md:pt-28 px-4 md:px-8 max-w-[1100px] mx-auto">
        <div className="flex flex-col gap-8">
          
          {/* Hero Profile Section */}
          <section className="bg-white/70 backdrop-blur-md rounded-[32px] p-6 md:p-8 flex flex-col md:flex-row items-center md:items-start gap-6 md:gap-8 relative shadow-[0_4px_20px_-2px_rgba(22,163,74,0.08)] border border-white/20">
            <div className="absolute -right-20 -top-20 w-64 h-64 bg-primary/10 rounded-full blur-3xl -z-10 overflow-hidden rounded-[32px]"></div>
            
            <div className="relative shrink-0 flex items-center justify-center w-32 h-32 md:w-40 md:h-40">
              <div className="w-full h-full rounded-full overflow-hidden border-4 border-white shadow-lg relative z-10">
                <img 
                  alt="Foto profil pengguna" 
                  className="w-full h-full object-cover" 
                  src={profile?.avatarUrl || DEFAULT_AVATARS[0]} 
                />
              </div>
              {currentBadge && (
                <div className="absolute inset-0 z-20 pointer-events-none flex items-center justify-center">
                  <img src={currentBadge} alt="User Badge Frame" className="w-full h-full object-contain drop-shadow-lg" style={{ transform: 'scale(1.75)' }} />
                </div>
              )}
              <button 
                onClick={() => { setIsEditModalOpen(true); }}
                className="absolute bottom-1 right-1 md:bottom-2 md:right-2 w-9 h-9 md:w-10 md:h-10 bg-primary text-white rounded-full flex items-center justify-center shadow-lg hover:bg-primary-container hover:text-on-primary-container transition-colors border-2 border-white z-30"
              >
                <span className="material-symbols-outlined text-[16px] md:text-[20px]">edit</span>
              </button>
            </div>
            
            <div className="flex-1 text-center md:text-left flex flex-col justify-center h-full pt-2">
              <div className="inline-flex items-center gap-1.5 bg-surface-container-high px-3 py-1.5 rounded-full text-[12px] font-bold text-on-surface-variant mb-3 w-fit mx-auto md:mx-0">
                <span className="material-symbols-outlined text-[14px] text-primary" style={{ fontVariationSettings: "'FILL' 1" }}>verified</span>
                Warga Terverifikasi
              </div>
              <h1 className="text-[32px] md:text-[48px] font-bold text-on-surface mb-2 leading-none tracking-tight">{user?.name}</h1>
              <p className="text-[16px] md:text-[18px] text-on-surface-variant mb-4 flex items-center justify-center md:justify-start gap-1.5">
                <span className="material-symbols-outlined text-[18px]">location_on</span>
                {profile?.district ? `Kecamatan ${profile.district}, Kelurahan ${profile.village}` : "Kecamatan Kadia, Kelurahan Bende"}
              </p>
              <p className="text-[14px] font-medium text-outline">Bergabung sejak: {joinDate}</p>
            </div>
          </section>

          {/* Impact Bento Grid */}
          <section className="grid grid-cols-1 md:grid-cols-4 gap-6">
            
            {/* Main Impact Card */}
            <div className="md:col-span-2 md:row-span-2 bg-gradient-to-br from-primary-container to-primary text-on-primary-container rounded-[24px] p-8 flex flex-col justify-between shadow-[0_4px_20px_-2px_rgba(22,163,74,0.08)]">
              <div>
                <div className="flex justify-between items-start mb-6">
                  <h3 className="text-[24px] font-bold">Dampak Lingkungan Anda</h3>
                  <span className="material-symbols-outlined text-[32px] opacity-80">globe</span>
                </div>
                <p className="text-[18px] opacity-90 mb-8 md:max-w-[80%] leading-relaxed">
                  Kontribusi Anda sangat berharga dalam menjaga kebersihan lingkungan Kadia.
                </p>
              </div>
              <div className="flex items-end justify-between">
                <div>
                  <p className="text-[40px] md:text-[48px] font-extrabold leading-none">
                    {totalWeight}<span className="text-[18px] md:text-[20px] ml-1 font-semibold">kg</span>
                  </p>
                  <p className="text-[14px] font-medium opacity-80 mt-1">Total Sampah Didaur Ulang</p>
                </div>
                <div className="w-14 h-14 md:w-16 md:h-16 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm shadow-inner shrink-0">
                  <span className="material-symbols-outlined text-[28px] md:text-[32px] text-white" style={{ fontVariationSettings: "'FILL' 1" }}>recycling</span>
                </div>
              </div>
            </div>

            {/* Trees Saved */}
            <div className="md:col-span-1 bg-white rounded-[24px] p-6 flex flex-col items-center justify-center text-center shadow-[0_4px_20px_-2px_rgba(22,163,74,0.08)]">
              <div className="w-12 h-12 bg-surface-container-low text-primary rounded-full flex items-center justify-center mb-3">
                <span className="material-symbols-outlined text-[24px]" style={{ fontVariationSettings: "'FILL' 1" }}>park</span>
              </div>
              <p className="text-[24px] font-bold text-on-surface">{Math.floor(totalWeight / 10)}</p>
              <p className="text-[14px] font-medium text-on-surface-variant">Pohon Diselamatkan</p>
            </div>

            {/* Eco Poin */}
            <div className="md:col-span-1 bg-white rounded-[24px] p-6 flex flex-col items-center justify-center text-center shadow-[0_4px_20px_-2px_rgba(22,163,74,0.08)]">
              <div className="w-12 h-12 bg-secondary-container/20 text-secondary rounded-full flex items-center justify-center mb-3">
                <span className="material-symbols-outlined text-[24px]" style={{ fontVariationSettings: "'FILL' 1" }}>toll</span>
              </div>
              <p className="text-[24px] font-bold text-on-surface">{profile?.totalPoints || 0}</p>
              <p className="text-[14px] font-medium text-on-surface-variant">Eco Poin</p>
            </div>

            {/* Badges */}
            <div className="md:col-span-2 bg-surface rounded-[24px] p-6 flex flex-col shadow-[0_4px_20px_-2px_rgba(22,163,74,0.08)] border border-outline-variant/10">
              <h3 className="text-[20px] font-semibold text-on-surface mb-2">Lencana & Prestasi</h3>
              <p className="text-[13px] text-on-surface-variant mb-5 font-medium leading-relaxed">Kumpulkan lencana eksklusif ini dengan rutin menyetor sampah Anda! Semakin banyak menyetor, semakin tinggi prestasinya.</p>
              
              <div className="flex gap-4 overflow-x-auto pb-2" style={{ scrollbarWidth: 'none' }}>
                
                {/* Bronze Badge */}
                <div className={`flex flex-col items-center min-w-[90px] transition-all duration-300 ${totalDeposits >= 1 ? 'opacity-100 hover:scale-105 cursor-pointer drop-shadow-md' : 'opacity-40 grayscale'}`}>
                  <div className="w-20 h-20 flex items-center justify-center mb-3">
                    <img src="/badges/bronze.png" alt="Bronze Badge" className="w-full h-full object-contain" />
                  </div>
                  <p className={`text-[12px] font-bold text-center ${totalDeposits >= 1 ? 'text-[#B45309]' : 'text-on-surface-variant'}`}>
                    Perunggu<br/>
                    <span className={`text-[10px] ${totalDeposits >= 1 ? 'text-[#D97706]' : 'font-normal'}`}>
                      {totalDeposits >= 1 ? 'Terbuka!' : '(1 Setoran)'}
                    </span>
                  </p>
                </div>
                
                {/* Silver Badge */}
                <div className={`flex flex-col items-center min-w-[90px] transition-all duration-300 ${totalDeposits >= 3 ? 'opacity-100 hover:scale-105 cursor-pointer drop-shadow-md' : 'opacity-40 grayscale'}`}>
                  <div className="w-20 h-20 flex items-center justify-center mb-3">
                    <img src="/badges/silver.png" alt="Silver Badge" className="w-full h-full object-contain" />
                  </div>
                  <p className={`text-[12px] font-bold text-center ${totalDeposits >= 3 ? 'text-[#475569]' : 'text-on-surface-variant'}`}>
                    Perak<br/>
                    <span className={`text-[10px] ${totalDeposits >= 3 ? 'text-[#64748B]' : 'font-normal'}`}>
                      {totalDeposits >= 3 ? 'Terbuka!' : '(3 Setoran)'}
                    </span>
                  </p>
                </div>
                
                {/* Gold Badge */}
                <div className={`flex flex-col items-center min-w-[90px] transition-all duration-300 ${totalDeposits >= 5 ? 'opacity-100 hover:scale-105 cursor-pointer drop-shadow-md' : 'opacity-40 grayscale'}`}>
                  <div className="w-20 h-20 flex items-center justify-center mb-3">
                    <img src="/badges/gold.png" alt="Gold Badge" className="w-full h-full object-contain" />
                  </div>
                  <p className={`text-[12px] font-bold text-center ${totalDeposits >= 5 ? 'text-[#D97706]' : 'text-on-surface-variant'}`}>
                    Emas<br/>
                    <span className={`text-[10px] ${totalDeposits >= 5 ? 'text-[#F59E0B]' : 'font-normal'}`}>
                      {totalDeposits >= 5 ? 'Terbuka!' : '(5 Setoran)'}
                    </span>
                  </p>
                </div>

              </div>
            </div>

          </section>

          {/* Settings & Account Info */}
          <section className="bg-white rounded-3xl p-6 md:p-8 shadow-[0_4px_20px_-2px_rgba(22,163,74,0.08)] mb-8">
            <h3 className="text-[20px] font-semibold text-on-surface mb-6 border-b border-surface-variant pb-4">Pengaturan Akun</h3>
            <div className="flex flex-col gap-2">
              
              <div 
                onClick={() => { setIsEditModalOpen(true); }}
                className="flex items-center justify-between p-4 hover:bg-surface-container-low rounded-xl transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-surface-container-highest flex items-center justify-center text-on-surface-variant">
                    <span className="material-symbols-outlined">person</span>
                  </div>
                  <div>
                    <h4 className="text-[16px] font-semibold text-on-surface">Informasi Pribadi</h4>
                    <p className="text-[14px] text-on-surface-variant font-medium mt-0.5">Perbarui nama, nomor telepon, dan alamat</p>
                  </div>
                </div>
                <button className="text-primary hover:bg-primary/10 w-10 h-10 rounded-full flex items-center justify-center transition-colors">
                  <span className="material-symbols-outlined">chevron_right</span>
                </button>
              </div>

              <div className="flex items-center justify-between p-4 hover:bg-surface-container-low rounded-xl transition-colors cursor-pointer">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-surface-container-highest flex items-center justify-center text-on-surface-variant">
                    <span className="material-symbols-outlined">notifications_active</span>
                  </div>
                  <div>
                    <h4 className="text-[16px] font-semibold text-on-surface">Notifikasi</h4>
                    <p className="text-[14px] text-on-surface-variant font-medium mt-0.5">Kelola pengingat jemput sampah dan info reward</p>
                  </div>
                </div>
                <button 
                  onClick={() => setNotificationsEnabled(!notificationsEnabled)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${notificationsEnabled ? 'bg-primary' : 'bg-surface-variant'}`}
                >
                  <span className={`inline-block h-5 w-5 transform rounded-full bg-white transition-transform ${notificationsEnabled ? 'translate-x-6' : 'translate-x-1'}`} />
                </button>
              </div>

              <div 
                onClick={() => setIsSecurityModalOpen(true)}
                className="flex items-center justify-between p-4 hover:bg-surface-container-low rounded-xl transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-surface-container-highest flex items-center justify-center text-on-surface-variant">
                    <span className="material-symbols-outlined">security</span>
                  </div>
                  <div>
                    <h4 className="text-[16px] font-semibold text-on-surface">Keamanan</h4>
                    <p className="text-[14px] text-on-surface-variant font-medium mt-0.5">Kata sandi dan autentikasi</p>
                  </div>
                </div>
                <button className="text-primary hover:bg-primary/10 w-10 h-10 rounded-full flex items-center justify-center transition-colors">
                  <span className="material-symbols-outlined">chevron_right</span>
                </button>
              </div>

              <div className="mt-4 pt-4 border-t border-surface-variant">
                <button 
                  onClick={() => setIsLogoutModalOpen(true)}
                  className="w-full py-4 text-error font-semibold flex items-center justify-center gap-2 hover:bg-error/10 rounded-xl transition-colors"
                >
                  <span className="material-symbols-outlined">logout</span>
                  Keluar Akun
                </button>
              </div>

            </div>
          </section>

        </div>
      </main>

      {/* Edit Profile Modal */}
      <AnimatePresence>
        {isEditModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              exit={{ opacity: 0 }} 
              onClick={() => setIsEditModalOpen(false)}
              className="absolute inset-0 bg-black/40 backdrop-blur-sm cursor-pointer"
            />
            
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-white w-full max-w-md rounded-[32px] overflow-hidden shadow-[0_20px_60px_-15px_rgba(0,0,0,0.3)] relative z-10"
            >
              <div className="p-6 border-b border-surface-variant flex items-center justify-between bg-surface-container-lowest">
                <h2 className="text-[20px] font-bold text-on-surface">Edit Profil</h2>
                <button 
                  onClick={() => setIsEditModalOpen(false)}
                  className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-surface-container transition-colors"
                >
                  <span className="material-symbols-outlined text-on-surface-variant">close</span>
                </button>
              </div>
              
              <form onSubmit={handleSaveProfile} className="p-6 flex flex-col gap-5 overflow-y-auto max-h-[80vh]">
                
                {/* Avatar Selection */}
                <div>
                  <label className="block text-[13px] font-bold text-on-surface-variant uppercase tracking-wider mb-3">Pilih Avatar</label>
                  <div className="flex gap-3 overflow-x-auto pb-2" style={{ scrollbarWidth: 'none' }}>
                    {DEFAULT_AVATARS.map((url, idx) => (
                      <div 
                        key={idx}
                        onClick={() => setEditForm({...editForm, avatarUrl: url})}
                        className={`w-14 h-14 rounded-full overflow-hidden shrink-0 cursor-pointer border-2 transition-all ${
                          editForm.avatarUrl === url ? 'border-primary scale-110 shadow-md ring-2 ring-primary/20' : 'border-transparent hover:border-outline-variant opacity-70 hover:opacity-100'
                        }`}
                      >
                        <img src={url} alt={`Avatar ${idx+1}`} className="w-full h-full object-cover" />
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-[13px] font-bold text-on-surface-variant uppercase tracking-wider mb-2">Nama Lengkap</label>
                  <input 
                    type="text" 
                    value={editForm.name}
                    onChange={(e) => setEditForm({...editForm, name: e.target.value})}
                    className="w-full bg-surface-container-low border border-outline-variant/50 rounded-xl px-4 py-3 text-[15px] font-medium focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all"
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-[13px] font-bold text-on-surface-variant uppercase tracking-wider mb-2">Nomor Telepon</label>
                  <input 
                    type="tel" 
                    value={editForm.phone}
                    onChange={(e) => setEditForm({...editForm, phone: e.target.value})}
                    className="w-full bg-surface-container-low border border-outline-variant/50 rounded-xl px-4 py-3 text-[15px] font-medium focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all"
                    required
                  />
                </div>

                <div>
                  <label className="block text-[13px] font-bold text-on-surface-variant uppercase tracking-wider mb-2">Lokasi Utama (Kecamatan, Kelurahan)</label>
                  <input 
                    type="text" 
                    value={editForm.location}
                    onChange={(e) => setEditForm({...editForm, location: e.target.value})}
                    className="w-full bg-surface-container-low border border-outline-variant/50 rounded-xl px-4 py-3 text-[15px] font-medium focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all"
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-[13px] font-bold text-on-surface-variant uppercase tracking-wider mb-2">Alamat Detail</label>
                  <textarea 
                    value={editForm.address}
                    onChange={(e) => setEditForm({...editForm, address: e.target.value})}
                    className="w-full bg-surface-container-low border border-outline-variant/50 rounded-xl px-4 py-3 text-[15px] font-medium focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all resize-none h-24"
                    required
                  />
                </div>

                <div className="mt-4 flex gap-3">
                  <button 
                    type="button"
                    onClick={() => setIsEditModalOpen(false)}
                    className="flex-1 py-3.5 rounded-xl font-bold text-on-surface-variant bg-surface hover:bg-surface-variant transition-colors"
                  >
                    Batal
                  </button>
                  <button 
                    type="submit"
                    className="flex-1 py-3.5 rounded-xl font-bold text-white bg-primary hover:bg-primary/90 shadow-md active:scale-95 transition-all"
                  >
                    Simpan Perubahan
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}

        {/* Security Modal */}
        {isSecurityModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              exit={{ opacity: 0 }} 
              onClick={() => setIsSecurityModalOpen(false)}
              className="absolute inset-0 bg-black/40 backdrop-blur-sm cursor-pointer"
            />
            
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-white w-full max-w-md rounded-[32px] overflow-hidden shadow-[0_20px_60px_-15px_rgba(0,0,0,0.3)] relative z-10"
            >
              <div className="p-6 border-b border-surface-variant flex items-center justify-between bg-surface-container-lowest">
                {isSettingUp2FA ? (
                  <div className="flex items-center gap-3">
                    <button 
                      onClick={() => setIsSettingUp2FA(false)}
                      className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-surface-container transition-colors"
                    >
                      <span className="material-symbols-outlined text-on-surface-variant">arrow_back</span>
                    </button>
                    <h2 className="text-[20px] font-bold text-on-surface">Setup Autentikasi</h2>
                  </div>
                ) : (
                  <h2 className="text-[20px] font-bold text-on-surface">Pengaturan Keamanan</h2>
                )}
                <button 
                  onClick={() => { setIsSecurityModalOpen(false); setIsSettingUp2FA(false); }}
                  className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-surface-container transition-colors"
                >
                  <span className="material-symbols-outlined text-on-surface-variant">close</span>
                </button>
              </div>
              
              {isSettingUp2FA ? (
                <div className="p-6 flex flex-col gap-6 overflow-y-auto max-h-[80vh]">
                  <div className="text-center">
                    <h3 className="font-bold text-[18px] text-on-surface mb-2">Scan QR Code</h3>
                    <p className="text-[14px] text-on-surface-variant mb-6">Buka aplikasi Google Authenticator atau Authy di HP Anda, lalu scan QR code di bawah ini.</p>
                    
                    <div className="bg-white p-4 rounded-2xl shadow-sm border border-outline-variant/30 inline-block mb-4">
                      {/* Fake QR Code using dicebear or unplash or just a cool icon grid */}
                      <div className="w-40 h-40 bg-surface-container-high grid grid-cols-5 grid-rows-5 gap-1 p-2">
                        {Array.from({length: 25}).map((_, i) => (
                          <div key={i} className={`bg-on-surface ${[0,4,20,24,2,7,12,17,22].includes(i) ? 'opacity-100' : 'opacity-20 rounded-full'}`}></div>
                        ))}
                      </div>
                    </div>
                    
                    <p className="text-[12px] text-on-surface-variant font-bold uppercase tracking-widest mb-1">Atau masukkan kunci manual:</p>
                    <p className="text-[16px] font-mono font-bold text-primary tracking-widest bg-primary/10 py-2 rounded-lg">ABCD 1234 EFGH 5678</p>
                  </div>

                  <div className="h-px bg-surface-variant w-full my-2"></div>

                  <div>
                    <label className="block text-[13px] font-bold text-on-surface-variant uppercase tracking-wider mb-2">Masukkan 6 Digit Kode</label>
                    <input 
                      type="text" 
                      maxLength="6"
                      value={twoFactorCode}
                      onChange={(e) => setTwoFactorCode(e.target.value.replace(/[^0-9]/g, ''))}
                      className="w-full text-center tracking-[0.5em] font-mono text-[24px] bg-surface-container-lowest border border-outline-variant/50 rounded-xl px-4 py-3 focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all placeholder:text-on-surface-variant/30"
                      placeholder="000000"
                    />
                  </div>

                  <button 
                    onClick={() => {
                      if(twoFactorCode.length === 6) {
                        setTwoFactorEnabled(true);
                        setIsSettingUp2FA(false);
                        setTwoFactorCode('');
                      } else {
                        alert("Masukkan 6 digit kode yang valid!");
                      }
                    }}
                    className={`w-full py-4 rounded-xl font-bold text-white shadow-md active:scale-95 transition-all mt-4 ${twoFactorCode.length === 6 ? 'bg-primary hover:bg-primary/90' : 'bg-surface-variant pointer-events-none'}`}
                  >
                    Verifikasi & Aktifkan
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSaveSecurity} className="p-6 flex flex-col gap-6 overflow-y-auto max-h-[80vh]">
                  
                  {/* 2FA Toggle */}
                  <div className="flex items-center justify-between bg-surface-container-low p-4 rounded-2xl border border-outline-variant/30">
                    <div className="flex gap-3">
                      <span className="material-symbols-outlined text-primary mt-0.5">lock_person</span>
                      <div>
                        <h4 className="font-bold text-[15px] text-on-surface">Autentikasi 2 Langkah</h4>
                        <p className="text-[13px] text-on-surface-variant font-medium leading-snug mt-1">Lindungi akun Anda dengan verifikasi ekstra saat login.</p>
                      </div>
                    </div>
                    <button 
                      type="button"
                      onClick={() => {
                        if (twoFactorEnabled) {
                          setTwoFactorEnabled(false);
                        } else {
                          setIsSettingUp2FA(true);
                        }
                      }}
                      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none shrink-0 ${twoFactorEnabled ? 'bg-primary' : 'bg-surface-variant'}`}
                    >
                      <span className={`inline-block h-5 w-5 transform rounded-full bg-white transition-transform ${twoFactorEnabled ? 'translate-x-6' : 'translate-x-1'}`} />
                    </button>
                  </div>

                <div className="h-px bg-surface-variant w-full my-2"></div>

                {/* Change Password */}
                <div className="flex flex-col gap-4">
                  <h3 className="font-bold text-[16px] text-on-surface">Ubah Kata Sandi</h3>
                  
                  <div>
                    <label className="block text-[13px] font-bold text-on-surface-variant uppercase tracking-wider mb-2">Kata Sandi Saat Ini</label>
                    <input 
                      type="password" 
                      value={passwordForm.current}
                      onChange={(e) => setPasswordForm({...passwordForm, current: e.target.value})}
                      className="w-full bg-surface-container-lowest border border-outline-variant/50 rounded-xl px-4 py-3 text-[15px] font-medium focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all placeholder:text-on-surface-variant/50"
                      placeholder="Masukkan kata sandi lama"
                    />
                  </div>

                  <div>
                    <label className="block text-[13px] font-bold text-on-surface-variant uppercase tracking-wider mb-2">Kata Sandi Baru</label>
                    <input 
                      type="password" 
                      value={passwordForm.new}
                      onChange={(e) => setPasswordForm({...passwordForm, new: e.target.value})}
                      className="w-full bg-surface-container-lowest border border-outline-variant/50 rounded-xl px-4 py-3 text-[15px] font-medium focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all placeholder:text-on-surface-variant/50"
                      placeholder="Minimal 8 karakter"
                    />
                  </div>

                  <div>
                    <label className="block text-[13px] font-bold text-on-surface-variant uppercase tracking-wider mb-2">Konfirmasi Kata Sandi Baru</label>
                    <input 
                      type="password" 
                      value={passwordForm.confirm}
                      onChange={(e) => setPasswordForm({...passwordForm, confirm: e.target.value})}
                      className="w-full bg-surface-container-lowest border border-outline-variant/50 rounded-xl px-4 py-3 text-[15px] font-medium focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all placeholder:text-on-surface-variant/50"
                      placeholder="Ulangi kata sandi baru"
                    />
                  </div>
                </div>

                <div className="mt-4 flex gap-3">
                  <button 
                    type="button"
                    onClick={() => setIsSecurityModalOpen(false)}
                    className="flex-1 py-3.5 rounded-xl font-bold text-on-surface-variant bg-surface hover:bg-surface-variant transition-colors"
                  >
                    Batal
                  </button>
                  <button 
                    type="submit"
                    className="flex-1 py-3.5 rounded-xl font-bold text-white bg-primary hover:bg-primary/90 shadow-md active:scale-95 transition-all"
                  >
                    Simpan
                  </button>
                </div>
              </form>
              )}
            </motion.div>
          </div>
        )}
        {/* Logout Confirmation Modal */}
        {isLogoutModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              exit={{ opacity: 0 }} 
              onClick={() => setIsLogoutModalOpen(false)}
              className="absolute inset-0 bg-black/40 backdrop-blur-sm cursor-pointer"
            />
            
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-white w-full max-w-sm rounded-[32px] overflow-hidden shadow-[0_20px_60px_-15px_rgba(0,0,0,0.3)] relative z-10 text-center p-6 md:p-8"
            >
              <div className="w-20 h-20 bg-error/10 text-error rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner">
                <span className="material-symbols-outlined text-[40px]">logout</span>
              </div>
              <h2 className="text-[24px] font-bold text-on-surface mb-2">Yakin ingin keluar?</h2>
              <p className="text-body-md text-on-surface-variant mb-8">
                Anda harus login kembali untuk mengakses fitur dan Eco Poin Anda.
              </p>
              
              <div className="flex flex-col gap-3">
                <button 
                  onClick={handleLogout}
                  className="w-full py-4 rounded-xl font-bold text-white bg-error hover:bg-[#b3261e] shadow-md shadow-error/20 active:scale-95 transition-all"
                >
                  Ya, Keluar Akun
                </button>
                <button 
                  onClick={() => setIsLogoutModalOpen(false)}
                  className="w-full py-4 rounded-xl font-bold text-on-surface-variant bg-surface-container hover:bg-surface-container-high active:scale-95 transition-all"
                >
                  Batal
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
};

export default Profil;
