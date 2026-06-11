import { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import DashboardLayout from '../components/DashboardLayout';
import api from '../lib/api';

const Klasifikasi = () => {
  const [isScanning, setIsScanning] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [scanResult, setScanResult] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [selectedCategoryDetail, setSelectedCategoryDetail] = useState(null);
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    return () => {
      if (videoRef.current && videoRef.current.srcObject) {
        videoRef.current.srcObject.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  const startCamera = async () => {
    try {
      setImagePreview(null);
      setScanResult(null);
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setIsScanning(true);
    } catch (err) {
      console.error("Error accessing camera:", err);
      alert("Tidak dapat mengakses kamera. Pastikan perangkat memiliki kamera dan izin telah diberikan.");
    }
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      videoRef.current.srcObject.getTracks().forEach(track => track.stop());
    }
    setIsScanning(false);
  };

  const processImage = async (base64Image) => {
    setIsProcessing(true);
    setScanResult(null);
    try {
      const response = await api.post('/classify', { image: base64Image });
      setScanResult(response.data);
    } catch (err) {
      console.error(err);
      alert('Gagal mengklasifikasikan gambar. Silakan coba lagi.');
    } finally {
      setIsProcessing(false);
    }
  };

  const captureImage = async () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const base64Image = canvas.toDataURL('image/jpeg');
      
      setImagePreview(base64Image);
      stopCamera();
      await processImage(base64Image);
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (file) {
      if (isScanning) stopCamera();
      
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64Image = reader.result;
        setImagePreview(base64Image);
        await processImage(base64Image);
      };
      reader.readAsDataURL(file);
    }
  };
  return (
    <DashboardLayout activePage="klasifikasi">
      {/* Main Content Area */}
      <main className="flex-1 px-margin-mobile md:px-margin-desktop py-28 md:py-32 pb-24 md:pb-xl w-full max-w-7xl mx-auto">
        {/* Header Section */}
        <section className="mb-xl max-w-2xl">
          <h1 className="font-headline-md text-[32px] leading-[40px] font-extrabold text-on-surface mb-sm">Panduan Klasifikasi Sampah</h1>
          <p className="font-body-md text-body-md text-on-surface-variant">
            Kenali jenis sampahmu dan jadilah bagian dari ekosistem EcoKadia yang bersih. Pemilahan yang cerdas dimulai dari rumah, mendukung daur ulang yang lebih efisien dan lingkungan yang lebih sehat.
          </p>
        </section>

        {/* AI Scan Mockup Section */}
        <section className="mb-2xl">
          <div className="bg-surface rounded-3xl shadow-[0_4px_20px_-2px_rgba(22,163,74,0.08)] border border-outline-variant/20 overflow-hidden flex flex-col md:flex-row relative">
            <div className="p-lg md:p-xl md:w-[40%] flex flex-col justify-center bg-surface-container-lowest z-10">
              <div className="flex items-center gap-sm mb-md text-primary">
                <span className="material-symbols-outlined icon-fill text-2xl">center_focus_strong</span>
                <h2 className="font-headline-sm text-headline-sm font-bold">Cek Sampah via AI</h2>
              </div>
              <p className="font-body-md text-body-md text-on-surface-variant mb-xl">
                Ragu masuk kategori mana? Gunakan kamera untuk memindai sampah secara instan dan dapatkan panduan pemilahan yang akurat.
              </p>
              {isScanning ? (
                <div className="flex flex-col gap-2 mt-auto">
                  <button 
                    onClick={captureImage}
                    disabled={isProcessing}
                    className="text-on-primary font-label-md text-label-md py-4 px-6 rounded-xl bg-primary hover:bg-[#004d22] shadow-md transition-colors active:scale-95 duration-200 flex items-center justify-center gap-sm font-bold disabled:opacity-50"
                  >
                    <span className="material-symbols-outlined">camera</span>
                    Ambil Foto
                  </button>
                  <button 
                    onClick={stopCamera}
                    disabled={isProcessing}
                    className="text-error font-label-md text-label-md py-3 px-6 rounded-xl bg-error/10 hover:bg-error/20 transition-colors active:scale-95 duration-200 flex items-center justify-center gap-sm font-bold disabled:opacity-50"
                  >
                    Batal
                  </button>
                </div>
              ) : (
                <div className="flex flex-col gap-2 mt-auto">
                  <button 
                    onClick={startCamera}
                    disabled={isProcessing}
                    className="text-on-primary font-label-md text-label-md py-4 px-6 rounded-xl bg-primary hover:bg-[#004d22] shadow-md transition-colors active:scale-95 duration-200 flex items-center justify-center gap-sm font-bold disabled:opacity-50"
                  >
                    <span className="material-symbols-outlined">photo_camera</span>
                    Buka Kamera
                  </button>
                  <button 
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isProcessing}
                    className="text-primary border-2 border-primary font-label-md text-label-md py-3 px-6 rounded-xl hover:bg-primary/5 transition-colors active:scale-95 duration-200 flex items-center justify-center gap-sm font-bold disabled:opacity-50"
                  >
                    <span className="material-symbols-outlined">upload_file</span>
                    Unggah Foto
                  </button>
                  <input type="file" accept="image/*" ref={fileInputRef} onChange={handleFileUpload} className="hidden" />
                </div>
              )}
            </div>
            
            <div className="relative md:w-[60%] min-h-[300px] md:min-h-[400px] bg-surface-container-high overflow-hidden">
              {/* Camera Feed or Simulated Background */}
              <canvas ref={canvasRef} className="hidden" />
              {isScanning ? (
                <video 
                  ref={videoRef}
                  autoPlay 
                  playsInline 
                  muted
                  className="absolute inset-0 w-full h-full object-cover bg-black"
                />
              ) : imagePreview ? (
                <div className="absolute inset-0 bg-contain bg-center bg-no-repeat bg-black/90" style={{ backgroundImage: `url(${imagePreview})` }} />
              ) : (
                <div 
                  className="absolute inset-0 bg-cover bg-center opacity-80 mix-blend-multiply transition-transform duration-700 hover:scale-105" 
                  style={{ backgroundImage: "url('https://lh3.googleusercontent.com/aida-public/AB6AXuBCiWteiUpFvwE5UfZ7JEn6e3cbcAEzPMs5DUYQPLVyqLWcRgFHpUvRpIxwopcQ2Wqi9vgp-TAiz_tOLdHIWEEW0XcJmgrYZcepQkU4ynMN_lYkqayAZRC7ZnBlLwCnF4ByZZD51f-K6c3lTRIihb1-CsZLOl05O2s8LO0TcVncxc3DqOwORyidqM37zXiVAqhl8lUmJYdNblJBRzlRnXXhW5XrUUoVxYPamfwoUV-z2MseyISPJRalEgIHcV54FrQ8tx8DJUKjPDk')" }}
                ></div>
              )}

              {/* Processing Overlay */}
              {isProcessing && (
                <div className="absolute inset-0 bg-black/60 backdrop-blur-sm flex flex-col items-center justify-center z-20">
                  <span className="material-symbols-outlined animate-spin text-primary text-5xl mb-4">progress_activity</span>
                  <p className="text-white font-bold animate-pulse">AI sedang menganalisis...</p>
                </div>
              )}
              
              {/* Viewfinder Overlay */}
              {isScanning && (
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none p-xl z-10">
                  <div className="viewfinder w-full max-w-[250px] aspect-square relative">
                    <div className="viewfinder-inner w-full h-full absolute inset-0"></div>
                    <div className="absolute top-0 left-0 w-full h-1 bg-primary-fixed/80 shadow-[0_0_15px_rgba(127,252,151,0.8)] animate-[scan_3s_ease-in-out_infinite]"></div>
                  </div>
                </div>
              )}
              
              {/* AI Result Overlay */}
              {scanResult && !isScanning && !isProcessing && (
                <div className="absolute bottom-md left-md right-md md:left-auto md:right-md md:w-80 bg-surface/95 backdrop-blur-md border border-white/40 rounded-2xl p-md shadow-lg transform opacity-100 transition-all duration-500 z-20">
                  <div className="flex items-start gap-md">
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center shrink-0 ${
                      scanResult.category?.toLowerCase() === 'organik' ? 'bg-primary/20 text-primary' :
                      scanResult.category?.toLowerCase() === 'anorganik' ? 'bg-secondary/20 text-secondary' :
                      'bg-error/20 text-error'
                    }`}>
                      <span className="material-symbols-outlined icon-fill">
                        {scanResult.category?.toLowerCase() === 'organik' ? 'compost' :
                         scanResult.category?.toLowerCase() === 'anorganik' ? 'recycling' : 'warning'}
                      </span>
                    </div>
                    <div className="w-full">
                      <h3 className="font-label-md text-label-md text-on-surface font-bold">{scanResult.name}</h3>
                      <p className="font-body-md text-body-md text-on-surface-variant text-sm mt-1 capitalize">Kategori: {scanResult.category}</p>
                      <div className="flex items-center gap-sm mt-3 w-full">
                        <div className="h-1.5 flex-1 bg-surface-variant rounded-full overflow-hidden">
                          <div className="h-full bg-primary rounded-full transition-all duration-1000" style={{ width: `${scanResult.confidence}%` }}></div>
                        </div>
                        <span className="font-label-sm text-[11px] text-primary shrink-0 font-bold">{scanResult.confidence}% Akurat</span>
                      </div>
                      {scanResult.description && (
                        <p className="text-[12px] text-on-surface-variant mt-3 leading-relaxed border-t border-outline-variant/20 pt-2">
                          {scanResult.description}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Visual Category Grid */}
        <section className="mb-2xl">
          <h2 className="font-headline-sm text-[24px] font-bold text-on-surface mb-lg">Kategori Sampah Utama</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-lg">
            {/* Organik */}
            <div className="bg-surface rounded-3xl p-lg shadow-[0_4px_20px_-2px_rgba(22,163,74,0.08)] border border-outline-variant/10 flex flex-col h-full hover:-translate-y-2 transition-all duration-300">
              <div className="w-14 h-14 rounded-full bg-primary-container text-primary flex items-center justify-center mb-md shadow-sm">
                <span className="material-symbols-outlined icon-fill text-3xl">compost</span>
              </div>
              <h3 className="font-headline-sm text-headline-sm font-bold text-on-surface mb-xs">Organik</h3>
              <p className="font-body-md text-body-md text-on-surface-variant mb-md flex-1">
                Sampah yang mudah membusuk secara alami.
              </p>
              <ul className="space-y-sm mb-lg">
                <li className="flex items-center gap-sm font-label-md text-label-md text-on-surface-variant">
                  <span className="material-symbols-outlined text-primary text-sm">check_circle</span> Sisa Makanan
                </li>
                <li className="flex items-center gap-sm font-label-md text-label-md text-on-surface-variant">
                  <span className="material-symbols-outlined text-primary text-sm">check_circle</span> Daun & Ranting
                </li>
                <li className="flex items-center gap-sm font-label-md text-label-md text-on-surface-variant">
                  <span className="material-symbols-outlined text-primary text-sm">check_circle</span> Ampas Kopi/Teh
                </li>
              </ul>
              <button 
                onClick={() => setSelectedCategoryDetail('organik')}
                className="w-full py-2.5 px-4 rounded-xl border-2 border-primary text-primary font-label-md font-bold text-label-md hover:bg-primary/5 transition-colors active:scale-95 duration-200"
              >
                Lihat Detail
              </button>
            </div>

            {/* Anorganik */}
            <div className="bg-surface rounded-3xl p-lg shadow-[0_4px_20px_-2px_rgba(22,163,74,0.08)] border border-outline-variant/10 flex flex-col h-full hover:-translate-y-2 transition-all duration-300">
              <div className="w-14 h-14 rounded-full bg-secondary-container/50 text-secondary flex items-center justify-center mb-md shadow-sm">
                <span className="material-symbols-outlined icon-fill text-3xl">recycling</span>
              </div>
              <h3 className="font-headline-sm text-headline-sm font-bold text-on-surface mb-xs">Anorganik</h3>
              <p className="font-body-md text-body-md text-on-surface-variant mb-md flex-1">
                Sampah kering yang sulit atau butuh waktu lama terurai.
              </p>
              <ul className="space-y-sm mb-lg">
                <li className="flex items-center gap-sm font-label-md text-label-md text-on-surface-variant">
                  <span className="material-symbols-outlined text-secondary text-sm">check_circle</span> Plastik & Botol
                </li>
                <li className="flex items-center gap-sm font-label-md text-label-md text-on-surface-variant">
                  <span className="material-symbols-outlined text-secondary text-sm">check_circle</span> Kertas & Kardus
                </li>
                <li className="flex items-center gap-sm font-label-md text-label-md text-on-surface-variant">
                  <span className="material-symbols-outlined text-secondary text-sm">check_circle</span> Logam & Kaca
                </li>
              </ul>
              <button 
                onClick={() => setSelectedCategoryDetail('anorganik')}
                className="w-full py-2.5 px-4 rounded-xl border-2 border-primary text-primary font-label-md font-bold text-label-md hover:bg-primary/5 transition-colors active:scale-95 duration-200"
              >
                Lihat Detail
              </button>
            </div>

            {/* B3/Berbahaya */}
            <div className="bg-surface rounded-3xl p-lg shadow-[0_4px_20px_-2px_rgba(22,163,74,0.08)] border border-outline-variant/10 flex flex-col h-full hover:-translate-y-2 transition-all duration-300">
              <div className="w-14 h-14 rounded-full bg-error-container text-error flex items-center justify-center mb-md shadow-sm">
                <span className="material-symbols-outlined icon-fill text-3xl">warning</span>
              </div>
              <h3 className="font-headline-sm text-headline-sm font-bold text-on-surface mb-xs">B3 / Berbahaya</h3>
              <p className="font-body-md text-body-md text-on-surface-variant mb-md flex-1">
                Bahan Berbahaya dan Beracun yang butuh penanganan khusus.
              </p>
              <ul className="space-y-sm mb-lg">
                <li className="flex items-center gap-sm font-label-md text-label-md text-on-surface-variant">
                  <span className="material-symbols-outlined text-error text-sm">check_circle</span> Baterai & Elektronik
                </li>
                <li className="flex items-center gap-sm font-label-md text-label-md text-on-surface-variant">
                  <span className="material-symbols-outlined text-error text-sm">check_circle</span> Lampu TL/Neon
                </li>
                <li className="flex items-center gap-sm font-label-md text-label-md text-on-surface-variant">
                  <span className="material-symbols-outlined text-error text-sm">check_circle</span> Obat Kadaluarsa
                </li>
              </ul>
              <button 
                onClick={() => setSelectedCategoryDetail('b3')}
                className="w-full py-2.5 px-4 rounded-xl border-2 border-primary text-primary font-label-md font-bold text-label-md hover:bg-primary/5 transition-colors active:scale-95 duration-200"
              >
                Lihat Detail
              </button>
            </div>
          </div>
        </section>

        {/* Tips Section */}
        <section>
          <div className="bg-surface-container-low rounded-3xl p-lg md:p-xl flex flex-col md:flex-row gap-xl items-center relative overflow-hidden border border-outline-variant/20 shadow-sm">
            <div className="absolute -right-20 -bottom-20 w-64 h-64 bg-primary/10 rounded-full blur-3xl pointer-events-none"></div>
            <div className="flex-1 z-10">
              <div className="flex items-center gap-sm mb-md">
                <span className="material-symbols-outlined icon-fill text-primary">lightbulb</span>
                <h2 className="font-headline-sm text-headline-sm font-bold text-on-surface">Tips Mengolah Sampah di Rumah</h2>
              </div>
              <ul className="space-y-lg">
                <li className="flex items-start gap-md">
                  <div className="w-8 h-8 rounded-full bg-primary text-on-primary flex items-center justify-center shrink-0 mt-1 shadow-sm">
                    <span className="font-label-md text-label-md font-bold">1</span>
                  </div>
                  <div>
                    <h4 className="font-label-md text-[16px] text-on-surface font-bold">Siapkan Tempat Berbeda</h4>
                    <p className="font-body-md text-body-md text-on-surface-variant mt-1">Gunakan minimal 2 tempat sampah di dapur: satu untuk organik (sisa makanan) dan satu untuk anorganik (kemasan).</p>
                  </div>
                </li>
                <li className="flex items-start gap-md">
                  <div className="w-8 h-8 rounded-full bg-primary text-on-primary flex items-center justify-center shrink-0 mt-1 shadow-sm">
                    <span className="font-label-md text-label-md font-bold">2</span>
                  </div>
                  <div>
                    <h4 className="font-label-md text-[16px] text-on-surface font-bold">Bersihkan Sebelum Dibuang</h4>
                    <p className="font-body-md text-body-md text-on-surface-variant mt-1">Bilas botol plastik atau kaleng dari sisa cairan/makanan agar tidak mengundang semut dan memudahkan daur ulang.</p>
                  </div>
                </li>
                <li className="flex items-start gap-md">
                  <div className="w-8 h-8 rounded-full bg-primary text-on-primary flex items-center justify-center shrink-0 mt-1 shadow-sm">
                    <span className="font-label-md text-label-md font-bold">3</span>
                  </div>
                  <div>
                    <h4 className="font-label-md text-[16px] text-on-surface font-bold">Kumpulkan Minyak Jelantah</h4>
                    <p className="font-body-md text-body-md text-on-surface-variant mt-1">Jangan buang minyak bekas ke wastafel. Simpan dalam wadah tertutup dan setorkan ke bank sampah terdekat.</p>
                  </div>
                </li>
              </ul>
            </div>
            
            <div className="w-full md:w-1/3 aspect-square max-w-[280px] bg-surface rounded-[32px] shadow-lg border border-outline-variant/30 flex items-center justify-center relative z-10 overflow-hidden transform hover:scale-105 transition-transform duration-500">
              <div 
                className="absolute inset-0 bg-cover bg-center" 
                style={{ backgroundImage: "url('https://lh3.googleusercontent.com/aida-public/AB6AXuB9178yuIbaxkueMresd1ivB3p5LI92IUWXCqwYZpCHcTRFzc00K_giRc7Z6T-LRex61FreTslsQqvuTTmfo20tWU28-qgzo4ppM7RQNVKbZm7PC11xF1YXuoB-0_M2L2b1cgPYqGnAaj2NdydRCFexXQA72n-v-Z9rac4ABI2FaINk_Hg1YCL7T1acJEJ933FKzw6n3AynE6h_rhzZCp-qwXzVGVE76StuD3sWt8Q7VaMrQILhnlgWZnJZrDGrpsyQYmO9mzG6_xk')" }}
              ></div>
            </div>
          </div>
        </section>

        {/* Category Detail Modal */}
        <AnimatePresence>
          {selectedCategoryDetail && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
              <motion.div 
                initial={{ opacity: 0 }} 
                animate={{ opacity: 1 }} 
                exit={{ opacity: 0 }} 
                className="absolute inset-0 bg-black/40 backdrop-blur-sm"
                onClick={() => setSelectedCategoryDetail(null)}
              />
              <motion.div 
                initial={{ opacity: 0, scale: 0.9, y: 30 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: 30 }}
                transition={{ type: "spring", damping: 25, stiffness: 300 }}
                className="bg-surface-container-lowest rounded-[32px] w-full max-w-lg shadow-2xl relative z-10 overflow-hidden border border-outline-variant/20 flex flex-col"
              >
                {/* Decorative Header Background */}
                <div className={`h-40 w-full absolute top-0 left-0 opacity-20 blur-xl ${
                  selectedCategoryDetail === 'organik' ? 'bg-gradient-to-br from-primary to-transparent' :
                  selectedCategoryDetail === 'anorganik' ? 'bg-gradient-to-br from-secondary to-transparent' :
                  'bg-gradient-to-br from-error to-transparent'
                }`}></div>

                {/* Header Content */}
                <div className="flex justify-between items-start p-6 md:p-8 pb-4 relative z-10">
                  <div className="flex items-center gap-4">
                    <div className={`w-14 h-14 flex items-center justify-center rounded-2xl shadow-lg ${
                      selectedCategoryDetail === 'organik' ? 'bg-primary text-on-primary shadow-primary/30' :
                      selectedCategoryDetail === 'anorganik' ? 'bg-secondary text-on-secondary shadow-secondary/30' :
                      'bg-error text-on-error shadow-error/30'
                    }`}>
                      <span className="material-symbols-outlined icon-fill text-3xl">
                        {selectedCategoryDetail === 'organik' ? 'compost' : selectedCategoryDetail === 'anorganik' ? 'recycling' : 'warning'}
                      </span>
                    </div>
                    <div>
                      <h2 className="text-[24px] font-headline-sm font-extrabold text-on-surface capitalize leading-tight mb-1">
                        {selectedCategoryDetail === 'b3' ? 'B3 / Berbahaya' : selectedCategoryDetail}
                      </h2>
                      <p className="text-body-sm font-label-md text-on-surface-variant/80">Panduan Penanganan</p>
                    </div>
                  </div>
                  <button onClick={() => setSelectedCategoryDetail(null)} className="text-on-surface-variant hover:text-error transition-colors p-2 rounded-full hover:bg-error/10 bg-surface-variant/50 backdrop-blur-sm">
                    <span className="material-symbols-outlined">close</span>
                  </button>
                </div>
                
                {/* Body Content */}
                <div className="p-6 md:p-8 pt-0 space-y-4 relative z-10">
                  {selectedCategoryDetail === 'organik' && (
                    <>
                      <div className="bg-surface-container-low rounded-2xl p-4 md:p-5 border border-outline-variant/30 flex gap-4 items-start group hover:border-primary/30 transition-colors">
                        <div className="text-primary bg-primary-container p-2.5 rounded-xl shrink-0"><span className="material-symbols-outlined icon-fill">grocery</span></div>
                        <div>
                          <strong className="block text-label-md font-bold text-on-surface mb-1">Contoh Sampah</strong>
                          <p className="text-body-md text-on-surface-variant leading-relaxed">Sisa makanan, sayuran busuk, kulit buah, dedaunan, ranting kecil, dan ampas kopi/teh.</p>
                        </div>
                      </div>
                      <div className="bg-primary/5 rounded-2xl p-4 md:p-5 border border-primary/20 flex gap-4 items-start group hover:bg-primary/10 transition-colors">
                        <div className="text-primary bg-white p-2.5 rounded-xl shrink-0 shadow-sm"><span className="material-symbols-outlined icon-fill">check_circle</span></div>
                        <div>
                          <strong className="block text-label-md font-bold text-primary mb-1">Cara Penanganan</strong>
                          <p className="text-body-md text-on-surface-variant leading-relaxed">Tiriskan sisa airnya, pisahkan dari plastik pembungkus, dan masukkan ke dalam wadah kedap udara atau langsung ke komposter untuk diolah menjadi pupuk.</p>
                        </div>
                      </div>
                    </>
                  )}
                  {selectedCategoryDetail === 'anorganik' && (
                    <>
                      <div className="bg-surface-container-low rounded-2xl p-4 md:p-5 border border-outline-variant/30 flex gap-4 items-start group hover:border-secondary/30 transition-colors">
                        <div className="text-secondary bg-secondary-container/50 p-2.5 rounded-xl shrink-0"><span className="material-symbols-outlined icon-fill">takeout_dining</span></div>
                        <div>
                          <strong className="block text-label-md font-bold text-on-surface mb-1">Contoh Sampah</strong>
                          <p className="text-body-md text-on-surface-variant leading-relaxed">Botol plastik, kemasan sachet, kertas HVS, kardus, kaleng minuman, dan pecahan kaca.</p>
                        </div>
                      </div>
                      <div className="bg-secondary/10 rounded-2xl p-4 md:p-5 border border-secondary/20 flex gap-4 items-start group hover:bg-secondary/20 transition-colors">
                        <div className="text-secondary bg-white p-2.5 rounded-xl shrink-0 shadow-sm"><span className="material-symbols-outlined icon-fill">cleaning_services</span></div>
                        <div>
                          <strong className="block text-label-md font-bold text-secondary mb-1">Cara Penanganan</strong>
                          <p className="text-body-md text-on-surface-variant leading-relaxed">Pastikan bersih dari sisa makanan/minuman. Keringkan, remukkan botol untuk menghemat ruang, lipat kardus menjadi pipih, dan kelompokkan sesuai jenisnya.</p>
                        </div>
                      </div>
                    </>
                  )}
                  {selectedCategoryDetail === 'b3' && (
                    <>
                      <div className="bg-surface-container-low rounded-2xl p-4 md:p-5 border border-outline-variant/30 flex gap-4 items-start group hover:border-error/30 transition-colors">
                        <div className="text-error bg-error-container p-2.5 rounded-xl shrink-0"><span className="material-symbols-outlined icon-fill">battery_charging_full</span></div>
                        <div>
                          <strong className="block text-label-md font-bold text-on-surface mb-1">Contoh Sampah</strong>
                          <p className="text-body-md text-on-surface-variant leading-relaxed">Baterai bekas, lampu TL/Neon, obat kadaluarsa, botol pestisida, dan kaleng aerosol.</p>
                        </div>
                      </div>
                      <div className="bg-error/5 rounded-2xl p-4 md:p-5 border border-error/20 flex gap-4 items-start group hover:bg-error/10 transition-colors">
                        <div className="text-error bg-white p-2.5 rounded-xl shrink-0 shadow-sm"><span className="material-symbols-outlined icon-fill">gpp_maybe</span></div>
                        <div>
                          <strong className="block text-label-md font-bold text-error mb-1">Cara Penanganan</strong>
                          <p className="text-body-md text-on-surface-variant leading-relaxed">Jangan pernah mencampurnya dengan sampah lain! Masukkan ke dalam wadah tertutup yang aman dan serahkan langsung ke titik kumpul / Dropbox B3 terdekat.</p>
                        </div>
                      </div>
                    </>
                  )}
                  
                  <div className="pt-2 mt-2">
                    <button onClick={() => setSelectedCategoryDetail(null)} className="w-full bg-surface-container-highest text-on-surface font-label-md font-bold py-4 rounded-xl hover:bg-outline-variant/40 active:scale-95 transition-all duration-200 shadow-sm flex justify-center items-center gap-2">
                      <span className="material-symbols-outlined text-[20px]">check</span>
                      Mengerti
                    </button>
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

export default Klasifikasi;
