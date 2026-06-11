import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import DashboardLayout from '../components/DashboardLayout';
import api from '../lib/api';

const Lapor = () => {
  const [activeCategory, setActiveCategory] = useState('Tumpukan Liar');
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('Jl. Boulevard Kendari, Kadia');
  const [mapQuery, setMapQuery] = useState('Jl. Boulevard Kendari, Kadia');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [isDetecting, setIsDetecting] = useState(false);
  const [isMapOpen, setIsMapOpen] = useState(false);
  const [photos, setPhotos] = useState([]);
  const fileInputRef = useRef(null);

  const categories = [
    'Tumpukan Liar', 
    'Tempat Sampah Penuh', 
    'Fasilitas Rusak', 
    'Lainnya'
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (photos.length === 0) {
      alert("Harap unggah setidaknya 1 foto bukti.");
      return;
    }
    setIsSubmitting(true);
    try {
      await api.post('/reports', {
        category: activeCategory,
        description,
        location,
        latitude: -3.9788, // Default Kendari lat
        longitude: 122.5149, // Default Kendari lng
        photos: photos
      });
      setShowSuccess(true);
      setPhotos([]);
      setDescription('');
      setTimeout(() => setShowSuccess(false), 3000);
    } catch (err) {
      console.error("Failed to submit report:", err);
      alert("Gagal mengirim laporan. Coba lagi.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDetectLocation = () => {
    setIsDetecting(true);
    setTimeout(() => {
      const detectedLoc = "Tugu Religi Sultra, Kendari";
      setLocation(detectedLoc);
      setMapQuery(detectedLoc);
      setIsDetecting(false);
    }, 1500);
  };

  const handleFileSelect = async (e) => {
    const files = Array.from(e.target.files);
    if (photos.length + files.length > 3) {
      alert("Maksimal hanya 3 foto yang diperbolehkan.");
      return;
    }
    
    const filePromises = files.map(file => {
      return new Promise((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result);
        reader.readAsDataURL(file);
      });
    });
    
    const base64Photos = await Promise.all(filePromises);
    setPhotos(prev => [...prev, ...base64Photos]);
  };

  const removePhoto = (indexToRemove) => {
    setPhotos(photos.filter((_, index) => index !== indexToRemove));
  };

  return (
    <DashboardLayout activePage="lapor">
      {/* Eye-catching Animated Background Decor */}
      <div className="fixed inset-0 md:ml-64 pointer-events-none overflow-hidden z-0">
        <div className="absolute top-[-10%] left-[-10%] w-[50vw] h-[50vw] bg-primary/10 rounded-full blur-[100px] animate-pulse-slow"></div>
        <div className="absolute bottom-[10%] right-[-10%] w-[40vw] h-[40vw] bg-[#fcd34d]/15 rounded-full blur-[100px] animate-pulse"></div>
        <div className="absolute top-[40%] left-[30%] w-[30vw] h-[30vw] bg-[#34d399]/10 rounded-full blur-[100px]"></div>
      </div>

      <main className="flex-1 w-full pb-12 pt-24 md:pt-28 px-4 md:px-8 max-w-[1200px] mx-auto relative z-10">
        <div className="mb-8 md:mb-10">
          <h1 className="text-[32px] md:text-[48px] font-bold text-on-surface mb-3 tracking-tight">Bantu Jaga Kebersihan Kadia</h1>
          <p className="text-[16px] md:text-[18px] text-on-surface-variant max-w-2xl leading-relaxed">
            Laporkan tumpukan sampah liar, fasilitas yang rusak, atau masalah kebersihan lainnya di lingkungan Anda. Laporan Anda langsung diteruskan ke petugas terkait.
          </p>
        </div>

        {showSuccess && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8 p-4 bg-primary/10 border border-primary/20 rounded-xl flex items-center gap-3 text-primary font-medium"
          >
            <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>check_circle</span>
            Laporan Anda berhasil dikirim! Terima kasih atas kepedulian Anda.
          </motion.div>
        )}

        <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">
          
          {/* Kiri: Detail & Lokasi */}
          <div className="lg:col-span-7 flex flex-col gap-6 lg:gap-8">
            
            {/* Kategori & Deskripsi */}
            <div className="bg-white/70 backdrop-blur-2xl rounded-3xl shadow-[0_8px_32px_rgba(0,107,44,0.05)] p-5 sm:p-6 md:p-8 border border-white">
              <h3 className="text-[20px] font-bold text-on-surface mb-5">Kategori Masalah</h3>
              
              <div className="flex flex-wrap gap-3 mb-8">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setActiveCategory(cat)}
                    className={`px-5 py-2.5 rounded-full border text-[14px] font-bold transition-all ${
                      activeCategory === cat 
                        ? 'bg-primary border-primary text-white shadow-md shadow-primary/20 scale-105' 
                        : 'bg-surface border-outline-variant/50 text-on-surface-variant hover:bg-surface-variant/50 hover:border-outline-variant'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <div className="mb-2">
                <label className="block text-[14px] font-bold text-on-surface mb-2">Deskripsi Laporan</label>
                <textarea 
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full bg-surface border border-outline-variant/50 rounded-xl p-4 text-[15px] text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all resize-none placeholder:text-on-surface-variant/50" 
                  placeholder="Jelaskan detail lokasi dan kondisi masalah secara singkat..." 
                  rows="4"
                ></textarea>
              </div>
            </div>

            {/* Lokasi Kejadian */}
            <div className="bg-white/70 backdrop-blur-2xl rounded-3xl shadow-[0_8px_32px_rgba(0,107,44,0.05)] p-5 sm:p-6 md:p-8 border border-white">
              <h3 className="text-[20px] font-bold text-on-surface mb-2">Lokasi Kejadian</h3>
              <p className="text-[15px] text-on-surface-variant mb-5">Pilih lokasi spesifik agar petugas mudah menemukan titik permasalahan.</p>
              
              <div className="flex gap-3 mb-5 relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-on-surface-variant">
                  <span className="material-symbols-outlined text-[20px]">location_on</span>
                </div>
                <input 
                  required
                  className="w-full bg-surface border border-outline-variant/50 rounded-xl py-3.5 pl-12 pr-4 text-[15px] font-medium text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all placeholder:text-on-surface-variant/50" 
                  type="text" 
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  onBlur={() => setMapQuery(location || 'Kendari')}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      setMapQuery(location || 'Kendari');
                    }
                  }}
                />
                <button 
                  type="button" 
                  onClick={handleDetectLocation}
                  disabled={isDetecting}
                  className="flex-shrink-0 bg-surface-container text-primary hover:bg-primary/10 px-5 py-3.5 rounded-xl font-bold text-[14px] transition-colors flex items-center gap-2 border border-outline-variant/50 disabled:opacity-50"
                >
                  {isDetecting ? (
                    <div className="w-4 h-4 border-2 border-primary/30 border-t-primary rounded-full animate-spin"></div>
                  ) : (
                    <span className="material-symbols-outlined text-[18px]">my_location</span>
                  )}
                  <span className="hidden sm:inline">{isDetecting ? 'Mendeteksi...' : 'Deteksi'}</span>
                </button>
              </div>

              <div className="w-full h-56 bg-surface-variant rounded-2xl overflow-hidden relative border border-outline-variant/50 group">
                <div className="absolute inset-0 bg-white/10 backdrop-blur-[1px] z-10 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <button 
                    type="button" 
                    onClick={() => setIsMapOpen(true)}
                    className="bg-white text-on-surface px-5 py-2.5 rounded-full shadow-lg font-bold text-[14px] border border-outline-variant/30 hover:scale-105 transition-all flex items-center gap-2"
                  >
                    <span className="material-symbols-outlined text-[18px]">zoom_out_map</span>
                    Perbesar Peta
                  </button>
                </div>
                <iframe 
                  src={`https://maps.google.com/maps?q=${encodeURIComponent(mapQuery)}&t=&z=16&ie=UTF8&iwloc=&output=embed`} 
                  width="100%" 
                  height="100%" 
                  style={{ border: 0, pointerEvents: 'none' }} 
                  allowFullScreen="" 
                  loading="lazy" 
                  referrerPolicy="no-referrer-when-downgrade"
                  title="Peta Kadia Mini"
                ></iframe>
              </div>
            </div>

          </div>

          {/* Kanan: Bukti Foto & Submit */}
          <div className="lg:col-span-5 flex flex-col gap-6 lg:gap-8">
            <div className="bg-white/70 backdrop-blur-2xl rounded-3xl shadow-[0_8px_32px_rgba(0,107,44,0.05)] p-5 sm:p-6 md:p-8 border border-white h-full flex flex-col">
              <h3 className="text-[20px] font-bold text-on-surface mb-2">Bukti Foto</h3>
              <p className="text-[15px] text-on-surface-variant mb-6">Unggah foto kondisi terkini (Maks. 3 foto, 5MB/foto).</p>
              
              {/* Hidden File Input */}
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleFileSelect} 
                accept="image/*" 
                multiple 
                className="hidden" 
              />

              {photos.length > 0 ? (
                <div className="flex-1 mb-8">
                  <div className="grid grid-cols-2 gap-4">
                    {photos.map((photoUrl, idx) => (
                      <div key={idx} className="relative aspect-video rounded-xl overflow-hidden border border-outline-variant/50 group shadow-sm">
                        <img src={photoUrl} alt={`Bukti ${idx}`} className="w-full h-full object-cover" />
                        <button 
                          type="button"
                          onClick={() => removePhoto(idx)}
                          className="absolute top-2 right-2 w-8 h-8 bg-error/90 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-md hover:bg-error"
                        >
                          <span className="material-symbols-outlined text-[16px]">close</span>
                        </button>
                      </div>
                    ))}
                    {photos.length < 3 && (
                      <div 
                        onClick={() => fileInputRef.current?.click()}
                        className="aspect-video rounded-xl border-2 border-dashed border-outline-variant/60 flex flex-col items-center justify-center cursor-pointer hover:bg-surface-variant/30 transition-colors text-primary"
                      >
                        <span className="material-symbols-outlined mb-1">add</span>
                        <span className="text-[12px] font-bold">Tambah</span>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div 
                  onClick={() => fileInputRef.current?.click()}
                  className="flex-1 min-h-[250px] border-2 border-dashed border-outline-variant/60 rounded-2xl bg-surface hover:bg-surface-variant/30 hover:border-primary/50 transition-colors flex flex-col items-center justify-center p-8 cursor-pointer group mb-8"
                >
                  <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center text-primary mb-4 group-hover:scale-110 group-hover:bg-primary/20 transition-all">
                    <span className="material-symbols-outlined text-[32px]">add_a_photo</span>
                  </div>
                  <span className="text-[15px] text-primary font-bold mb-1">Klik untuk unggah foto</span>
                  <span className="text-[13px] text-on-surface-variant text-center">atau tarik dan lepas file di sini</span>
                </div>
              )}
              
              <div className="mt-auto">
                <button 
                  type="submit" 
                  disabled={isSubmitting}
                  className="w-full bg-primary hover:bg-primary/90 text-white py-4 rounded-xl font-bold text-[16px] shadow-[0_8px_20px_rgba(0,107,44,0.2)] hover:-translate-y-0.5 active:translate-y-0 transition-all flex items-center justify-center gap-2"
                >
                  {isSubmitting ? (
                    <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                  ) : (
                    <>
                      <span className="material-symbols-outlined text-[20px]">send</span>
                      Kirim Laporan
                    </>
                  )}
                </button>
                <p className="text-[13px] text-on-surface-variant text-center mt-4 flex items-center justify-center gap-1.5 font-medium">
                  <span className="material-symbols-outlined text-[16px] text-primary">shield</span>
                  Identitas pelapor dijaga kerahasiaannya
                </p>
              </div>
            </div>
          </div>

        </form>
      </main>

      {/* Map Modal */}
      <AnimatePresence>
        {isMapOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              exit={{ opacity: 0 }}
              onClick={() => setIsMapOpen(false)}
              className="absolute inset-0 bg-black/50 backdrop-blur-sm cursor-pointer"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-white w-full max-w-4xl rounded-3xl overflow-hidden shadow-2xl relative z-10 flex flex-col"
            >
              <div className="p-4 border-b border-outline-variant/30 flex justify-between items-center bg-surface-container-lowest">
                <h3 className="font-bold text-[18px] text-on-surface flex items-center gap-2">
                  <span className="material-symbols-outlined text-primary">map</span>
                  Pilih Lokasi di Peta
                </h3>
                <button 
                  onClick={() => setIsMapOpen(false)}
                  className="w-8 h-8 rounded-full hover:bg-surface-variant flex items-center justify-center transition-colors"
                >
                  <span className="material-symbols-outlined">close</span>
                </button>
              </div>
              {/* Embed Google Maps tracking the search query */}
              <div className="w-full h-[60vh] bg-surface-variant relative">
                <iframe 
                  src={`https://maps.google.com/maps?q=${encodeURIComponent(mapQuery)}&t=&z=17&ie=UTF8&iwloc=&output=embed`} 
                  width="100%" 
                  height="100%" 
                  style={{ border: 0 }} 
                  allowFullScreen="" 
                  loading="lazy" 
                  referrerPolicy="no-referrer-when-downgrade"
                  title="Peta Interaktif Lapor"
                ></iframe>
              </div>
              <div className="p-4 bg-surface-container-lowest border-t border-outline-variant/30 flex justify-end gap-3">
                <button 
                  onClick={() => setIsMapOpen(false)}
                  className="px-6 py-2.5 rounded-full font-bold text-on-surface hover:bg-surface-variant transition-colors"
                >
                  Batal
                </button>
                <button 
                  onClick={() => setIsMapOpen(false)}
                  className="px-6 py-2.5 rounded-full font-bold text-white bg-primary hover:bg-primary-container shadow-md transition-colors"
                >
                  Pilih Lokasi Ini
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </DashboardLayout>
  );
};

export default Lapor;
