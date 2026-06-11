import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import DashboardLayout from '../components/DashboardLayout';
import api from '../lib/api';
import { useAuth } from '../context/AuthContext';

const Setoran = () => {
  const navigate = useNavigate();
  const { refetchProfile } = useAuth();
  const [wasteTypes, setWasteTypes] = useState([]);
  const [currentStep, setCurrentStep] = useState(1);
  const [selectedTypes, setSelectedTypes] = useState([]);
  const [weights, setWeights] = useState({});
  const [method, setMethod] = useState('pickup');
  const [address, setAddress] = useState('');
  const [date, setDate] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [smartBins, setSmartBins] = useState([]);
  const [selectedSmartBin, setSelectedSmartBin] = useState('');


  useEffect(() => {
    api.get('/deposits/categories')
      .then(res => setWasteTypes(res.data))
      .catch(err => console.error("Gagal load kategori:", err));
    api.get('/locations')
      .then(res => setSmartBins(res.data.filter(l => l.type === 'bank_sampah')))
      .catch(err => console.error("Gagal load bank sampah:", err));
  }, []);

  const toggleType = (id) => {
    if (selectedTypes.includes(id)) {
      setSelectedTypes(selectedTypes.filter(t => t !== id));
      const newWeights = { ...weights };
      delete newWeights[id];
      setWeights(newWeights);
    } else {
      setSelectedTypes([...selectedTypes, id]);
      setWeights({ ...weights, [id]: '' });
    }
  };

  const handleWeightChange = (id, value) => {
    setWeights({ ...weights, [id]: value });
  };

  const handleNext = () => {
    if (currentStep < 3) setCurrentStep(currentStep + 1);
  };

  const handlePrev = () => {
    if (currentStep > 1) setCurrentStep(currentStep - 1);
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      const items = selectedTypes.map(id => ({
        categoryId: id,
        weightKg: parseFloat(weights[id]) || 0
      }));

      await api.post('/deposits', {
        method,
        pickupDate: date || null,
        pickupTime: 'Pagi',
        pickupAddress: address,
        paymentMethod,
        items,
        smartBinId: undefined // Bank Sampah tidak mempengaruhi kapasitas Smart Bin
      });

      await refetchProfile();
      setIsSuccess(true);
      setTimeout(() => {
        navigate('/dashboard');
      }, 3000);
    } catch (err) {
      console.error("Gagal submit setoran:", err);
      alert("Terjadi kesalahan saat mensubmit setoran.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const calculateTotalPoints = () => {
    let total = 0;
    selectedTypes.forEach(id => {
      const type = wasteTypes.find(t => t.id === id);
      const weight = parseFloat(weights[id]) || 0;
      total += weight * (type?.pointsPerKg || 0);
    });
    
    if (method === 'pickup' && paymentMethod === 'poin') {
      total -= 1500;
    }
    
    return Math.floor(total);
  };
  
  const calculateTotalWeight = () => {
    let total = 0;
    selectedTypes.forEach(id => {
      total += parseFloat(weights[id]) || 0;
    });
    return total.toFixed(1);
  };

  const renderStepIndicator = () => (
    <div className="mb-xl flex justify-center w-full relative z-20 px-6 sm:px-8 md:px-0">
      <div className="flex items-center w-full max-w-2xl">
        {/* Step 1 */}
        <div className="flex flex-col items-center relative z-10 cursor-pointer" onClick={() => currentStep > 1 && setCurrentStep(1)}>
          <div className={`w-10 h-10 rounded-full flex items-center justify-center font-headline-sm text-headline-sm shadow-md transition-colors ${currentStep >= 1 ? 'bg-primary text-on-primary' : 'bg-surface-container-high text-on-surface-variant'}`}>
            {currentStep > 1 ? <span className="material-symbols-outlined font-label-md text-label-md">check</span> : '1'}
          </div>
          <span className={`font-label-sm text-label-sm mt-2 absolute top-12 whitespace-nowrap ${currentStep >= 1 ? 'text-primary font-bold' : 'text-on-surface-variant'}`}>Pilih Jenis</span>
        </div>
        
        <div className={`flex-1 h-1 mx-2 rounded-full transition-colors ${currentStep >= 2 ? 'bg-primary' : 'bg-surface-variant'}`}></div>
        
        {/* Step 2 */}
        <div className="flex flex-col items-center relative z-10 cursor-pointer" onClick={() => currentStep > 2 && setCurrentStep(2)}>
          <div className={`w-10 h-10 rounded-full flex items-center justify-center font-headline-sm text-headline-sm transition-colors ${currentStep >= 2 ? 'bg-primary text-on-primary shadow-[0_0_0_4px_rgba(0,107,44,0.2)]' : 'bg-surface-container-high text-on-surface-variant'}`}>
            {currentStep > 2 ? <span className="material-symbols-outlined font-label-md text-label-md">check</span> : '2'}
          </div>
          <span className={`font-label-sm text-label-sm mt-2 absolute top-12 whitespace-nowrap ${currentStep === 2 ? 'text-primary font-bold' : currentStep > 2 ? 'text-primary' : 'text-on-surface-variant'}`}>Estimasi & Metode</span>
        </div>
        
        <div className={`flex-1 h-1 mx-2 rounded-full transition-colors ${currentStep >= 3 ? 'bg-primary' : 'bg-surface-variant'}`}></div>
        
        {/* Step 3 */}
        <div className="flex flex-col items-center relative z-10">
          <div className={`w-10 h-10 rounded-full flex items-center justify-center font-headline-sm text-headline-sm transition-colors ${currentStep >= 3 ? 'bg-primary text-on-primary shadow-[0_0_0_4px_rgba(0,107,44,0.2)]' : 'bg-surface-container-high text-on-surface-variant'}`}>
            3
          </div>
          <span className={`font-label-sm text-label-sm mt-2 absolute top-12 whitespace-nowrap ${currentStep >= 3 ? 'text-primary font-bold' : 'text-on-surface-variant'}`}>Konfirmasi</span>
        </div>
      </div>
    </div>
  );

  return (
    <DashboardLayout activePage="setoran">
      <main className="flex-1 px-margin-mobile md:px-margin-desktop py-28 md:py-32 pb-24 md:pb-xl w-full max-w-7xl mx-auto">
        <div className="mb-16">
          <h1 className="font-headline-md text-[32px] leading-[40px] font-extrabold text-on-surface mb-2">Setoran Sampah</h1>
          <p className="font-body-md text-body-md text-on-surface-variant">Ikuti langkah-langkah untuk menyetor sampah Anda dengan mudah dan dapatkan rewardnya.</p>
        </div>

        {renderStepIndicator()}

        <div className="mt-20 flex flex-col lg:flex-row gap-lg items-start relative z-10">
          
          {/* Main Form Area */}
          <div className="w-full lg:w-2/3 flex flex-col gap-lg min-h-[400px]">
            <AnimatePresence mode="wait">
              {/* STEP 1: Pilih Jenis */}
              {currentStep === 1 && (
                <motion.div
                  key="step1"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  transition={{ duration: 0.3 }}
                  className="bg-surface-container-lowest rounded-3xl shadow-[0_4px_20px_-2px_rgba(22,163,74,0.08)] border border-outline-variant/10 p-lg md:p-xl"
                >
                  <h2 className="font-headline-md text-[24px] font-bold text-on-surface mb-2">Pilih Jenis Sampah</h2>
                  <p className="font-body-md text-body-md text-on-surface-variant mb-xl">Pilih satu atau lebih kategori sampah yang ingin Anda setorkan hari ini.</p>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {wasteTypes.map((type) => {
                      const isSelected = selectedTypes.includes(type.id);
                      // Fallback color and icon for dynamic categories
                      const color = type.slug === 'plastik' || type.slug === 'logam' ? 'secondary' : 
                                    type.slug === 'kertas' ? 'tertiary' : 
                                    type.slug === 'b3' ? 'error' : 'primary';
                      return (
                        <div 
                          key={type.id}
                          onClick={() => toggleType(type.id)}
                          className={`relative flex items-start gap-4 p-5 rounded-2xl cursor-pointer border-2 transition-all duration-200 group ${isSelected ? 'border-primary bg-primary/5 shadow-md shadow-primary/5' : 'border-outline-variant/30 bg-surface hover:border-primary/50'}`}
                        >
                          <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 transition-colors ${isSelected ? 'bg-primary text-on-primary' : `bg-${color}-container/20 text-${color}`}`}>
                            <span className="material-symbols-outlined icon-fill text-2xl">{type.icon || 'recycling'}</span>
                          </div>
                          <div className="flex-1 pr-6">
                            <h3 className="font-label-md text-[16px] font-bold text-on-surface">{type.name}</h3>
                            <p className="font-body-sm text-sm text-on-surface-variant mt-1 leading-snug">{type.pointsPerKg} Poin/kg</p>
                          </div>
                          <div className="absolute top-5 right-5">
                            <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors ${isSelected ? 'border-primary bg-primary text-on-primary' : 'border-outline-variant/50 group-hover:border-primary/50'}`}>
                              {isSelected && <span className="material-symbols-outlined text-[16px] font-bold">check</span>}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </motion.div>
              )}

              {/* STEP 2: Estimasi & Metode */}
              {currentStep === 2 && (
                <motion.div
                  key="step2"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  transition={{ duration: 0.3 }}
                  className="flex flex-col gap-lg"
                >
                  <section className="bg-surface-container-lowest rounded-3xl shadow-[0_4px_20px_-2px_rgba(22,163,74,0.08)] border border-outline-variant/10 p-lg md:p-xl">
                    <h2 className="font-headline-md text-[24px] font-bold text-on-surface mb-2">Estimasi Berat</h2>
                    <p className="font-body-md text-body-md text-on-surface-variant mb-lg">Masukkan perkiraan berat (kg) untuk setiap jenis sampah yang telah Anda pilih.</p>
                    
                    <div className="flex flex-col gap-sm">
                      {selectedTypes.map(id => {
                        const type = wasteTypes.find(t => t.id === id);
                        if (!type) return null;
                        const color = type.slug === 'plastik' || type.slug === 'logam' ? 'secondary' : type.slug === 'kertas' ? 'tertiary' : type.slug === 'b3' ? 'error' : 'primary';
                        
                        return (
                          <div key={id} className="flex items-center justify-between p-4 md:p-5 bg-surface-container-low rounded-2xl border border-outline-variant/30">
                            <div className="flex items-center gap-4">
                              <div className={`w-12 h-12 rounded-xl bg-${color}-container/20 flex items-center justify-center text-${color}`}>
                                <span className="material-symbols-outlined icon-fill text-2xl">{type.icon || 'recycling'}</span>
                              </div>
                              <div>
                                <h3 className="font-label-md text-[16px] font-bold text-on-surface">{type.name}</h3>
                                <p className="font-label-sm text-[13px] text-on-surface-variant font-normal">{type.pointsPerKg} Poin/kg</p>
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              <div className="relative w-28">
                                <input 
                                  className="w-full bg-surface-container-lowest border-2 border-outline-variant/50 rounded-xl px-4 py-3 font-body-md text-body-md font-bold text-on-surface focus:border-primary focus:ring-4 focus:ring-primary/20 outline-none transition-all text-right pr-10" 
                                  placeholder="0.0" 
                                  type="number" 
                                  min="0"
                                  step="0.1"
                                  value={weights[id] || ''}
                                  onChange={(e) => handleWeightChange(id, e.target.value)}
                                />
                                <span className="absolute right-4 top-1/2 -translate-y-1/2 font-label-md text-label-md font-bold text-on-surface-variant">kg</span>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                      
                      <button 
                        onClick={() => setCurrentStep(1)}
                        className="font-label-md text-label-md text-primary font-bold flex items-center justify-center gap-2 hover:bg-primary/10 px-4 py-4 rounded-2xl transition-colors border-2 border-dashed border-primary/30 mt-2"
                      >
                        <span className="material-symbols-outlined text-[20px]">add</span> Tambah Kategori Lain
                      </button>
                    </div>
                  </section>

                  <section className="bg-surface-container-lowest rounded-3xl shadow-[0_4px_20px_-2px_rgba(22,163,74,0.08)] border border-outline-variant/10 p-lg md:p-xl">
                    <h2 className="font-headline-md text-[24px] font-bold text-on-surface mb-2">Metode Penyetoran</h2>
                    <p className="font-body-md text-body-md text-on-surface-variant mb-lg">Pilih cara Anda ingin menyerahkan sampah ini.</p>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <label className={`relative flex flex-col p-6 rounded-2xl border-2 cursor-pointer transition-colors group ${method === 'pickup' ? 'border-primary bg-primary/5 shadow-md' : 'border-outline-variant/30 bg-surface hover:bg-surface-container-low'}`}>
                        <input 
                          type="radio" 
                          name="method" 
                          value="pickup" 
                          checked={method === 'pickup'} 
                          onChange={(e) => setMethod(e.target.value)}
                          className="sr-only" 
                        />
                        <div className={`absolute top-6 right-6 ${method === 'pickup' ? 'text-primary' : 'text-outline-variant'}`}>
                          <span className={`material-symbols-outlined ${method === 'pickup' ? 'icon-fill' : ''}`}>{method === 'pickup' ? 'check_circle' : 'radio_button_unchecked'}</span>
                        </div>
                        <div className={`w-14 h-14 rounded-xl flex items-center justify-center mb-4 shadow-sm transition-transform ${method === 'pickup' ? 'bg-primary text-on-primary' : 'bg-surface-container-highest text-on-surface-variant'}`}>
                          <span className="material-symbols-outlined icon-fill text-3xl">local_shipping</span>
                        </div>
                        <h3 className="font-headline-sm text-[18px] font-bold text-on-surface mb-1">Pick-up Layanan Truk</h3>
                        <p className="font-label-sm text-[13px] text-on-surface-variant flex-1 font-normal leading-relaxed">Truk kami akan menjemput sampah sesuai jadwal di lokasi Anda.</p>
                      </label>
                      
                      <label className={`relative flex flex-col p-6 rounded-2xl border-2 cursor-pointer transition-colors group ${method === 'dropoff' ? 'border-primary bg-primary/5 shadow-md' : 'border-outline-variant/30 bg-surface hover:bg-surface-container-low'}`}>
                        <input 
                          type="radio" 
                          name="method" 
                          value="dropoff" 
                          checked={method === 'dropoff'} 
                          onChange={(e) => setMethod(e.target.value)}
                          className="sr-only" 
                        />
                        <div className={`absolute top-6 right-6 ${method === 'dropoff' ? 'text-primary' : 'text-outline-variant'}`}>
                          <span className={`material-symbols-outlined ${method === 'dropoff' ? 'icon-fill' : ''}`}>{method === 'dropoff' ? 'check_circle' : 'radio_button_unchecked'}</span>
                        </div>
                        <div className={`w-14 h-14 rounded-xl flex items-center justify-center mb-4 shadow-sm transition-transform ${method === 'dropoff' ? 'bg-primary text-on-primary' : 'bg-surface-container-highest text-on-surface-variant'}`}>
                          <span className="material-symbols-outlined icon-fill text-3xl">store</span>
                        </div>
                        <h3 className="font-headline-sm text-[18px] font-bold text-on-surface mb-1">Drop-off Bank Sampah</h3>
                        <p className="font-label-sm text-[13px] text-on-surface-variant flex-1 font-normal leading-relaxed">Anda mengantar langsung sampah ke lokasi Bank Sampah terdekat.</p>
                      </label>
                    </div>
                  </section>

                  {/* Bank Sampah Selector (dropoff only) */}
                  {method === 'dropoff' && smartBins.length > 0 && (
                    <section className="bg-surface-container-lowest rounded-3xl shadow-[0_4px_20px_-2px_rgba(22,163,74,0.08)] border border-outline-variant/10 p-lg md:p-xl">
                      <h2 className="font-headline-md text-[24px] font-bold text-on-surface mb-2">Pilih Bank Sampah Tujuan</h2>
                      <p className="font-body-md text-body-md text-on-surface-variant mb-lg">Pilih Bank Sampah tempat Anda akan menyetor sampah secara langsung.</p>
                      <div className="flex flex-col gap-3">
                        {smartBins.map(bin => (
                          <label key={bin.id} className={`relative flex items-center gap-4 p-4 rounded-2xl border-2 cursor-pointer transition-all ${
                            selectedSmartBin === bin.id ? 'border-primary bg-primary/5 shadow-md' : 'border-outline-variant/30 bg-surface hover:border-primary/50'
                          }`}>
                            <input type="radio" name="banksampah" value={bin.id} checked={selectedSmartBin === bin.id} onChange={() => setSelectedSmartBin(bin.id)} className="sr-only" />
                            <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${selectedSmartBin === bin.id ? 'bg-primary text-on-primary' : 'bg-blue-50 text-blue-600'}`}>
                              <span className="material-symbols-outlined icon-fill text-2xl">storefront</span>
                            </div>
                            <div className="flex-1">
                              <p className="font-bold text-on-surface text-[15px]">{bin.name}</p>
                              <p className="text-[12px] text-on-surface-variant mt-0.5">{bin.address}</p>
                              {bin.operatingHours && (
                                <div className="flex items-center gap-1 mt-1">
                                  <span className="material-symbols-outlined text-[#064E3B] text-[14px]">schedule</span>
                                  <span className="text-[12px] text-[#064E3B] font-medium">{bin.operatingHours}</span>
                                </div>
                              )}
                            </div>
                            <span className={`material-symbols-outlined text-[20px] ${ selectedSmartBin === bin.id ? 'text-primary icon-fill' : 'text-outline-variant' }`}>
                              {selectedSmartBin === bin.id ? 'check_circle' : 'radio_button_unchecked'}
                            </span>
                          </label>
                        ))}
                      </div>
                    </section>
                  )}
                </motion.div>
              )}

              {/* STEP 3: Konfirmasi */}
              {currentStep === 3 && (
                <motion.div
                  key="step3"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  transition={{ duration: 0.3 }}
                  className="bg-surface-container-lowest rounded-3xl shadow-[0_4px_20px_-2px_rgba(22,163,74,0.08)] border border-outline-variant/10 overflow-hidden"
                >
                  <div className="bg-primary/10 p-6 md:p-8 border-b border-primary/20 flex gap-4 items-center">
                    <div className="w-16 h-16 bg-primary text-on-primary rounded-2xl flex items-center justify-center shadow-lg">
                      <span className="material-symbols-outlined icon-fill text-4xl">task_alt</span>
                    </div>
                    <div>
                      <h2 className="font-headline-md text-[24px] font-bold text-on-surface leading-tight">Konfirmasi Setoran</h2>
                      <p className="text-on-surface-variant text-sm mt-1">Periksa kembali detail setoran Anda sebelum menyelesaikan.</p>
                    </div>
                  </div>

                  <div className="p-6 md:p-8 space-y-8">
                    {/* Method Details */}
                    <div>
                      <h3 className="text-label-md font-bold text-on-surface-variant uppercase tracking-wider mb-4 border-b border-outline-variant/20 pb-2">Detail Penyerahan</h3>
                      {method === 'pickup' ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-label-sm font-bold text-on-surface-variant mb-1">Tanggal Penjemputan</label>
                            <input 
                              type="date" 
                              value={date}
                              onChange={(e) => setDate(e.target.value)}
                              className="w-full bg-surface-container-lowest border-2 border-outline-variant/50 rounded-xl px-4 py-3.5 text-body-md text-on-surface focus:border-primary focus:ring-4 focus:ring-primary/20 outline-none transition-all"
                            />
                          </div>
                          <div>
                            <label className="block text-label-sm font-bold text-on-surface-variant mb-1">Waktu</label>
                            <select className="w-full bg-surface-container-lowest border-2 border-outline-variant/50 rounded-xl px-4 py-3.5 text-body-md text-on-surface focus:border-primary focus:ring-4 focus:ring-primary/20 outline-none transition-all">
                              <option>Pagi (08:00 - 12:00)</option>
                              <option>Siang (13:00 - 16:00)</option>
                            </select>
                          </div>
                          <div className="md:col-span-2">
                            <label className="block text-label-sm font-bold text-on-surface-variant mb-1">Alamat Penjemputan</label>
                            <textarea 
                              rows="3"
                              value={address}
                              onChange={(e) => setAddress(e.target.value)}
                              placeholder="Masukkan alamat lengkap..."
                              className="w-full bg-surface-container-lowest border-2 border-outline-variant/50 rounded-xl px-4 py-3.5 text-body-md text-on-surface focus:border-primary focus:ring-4 focus:ring-primary/20 outline-none transition-all resize-none"
                            ></textarea>
                          </div>
                        </div>
                      ) : (
                        <div className="bg-surface-container-low p-5 rounded-2xl border border-outline-variant/30 flex items-start gap-4">
                          <div className="text-primary bg-primary-container/20 p-2.5 rounded-xl shrink-0">
                            <span className="material-symbols-outlined icon-fill">location_on</span>
                          </div>
                          <div>
                            <strong className="block text-on-surface font-bold text-[16px] mb-1">Lokasi Drop-off Terdekat</strong>
                            <p className="text-on-surface-variant text-sm leading-relaxed">Bank Sampah EcoKadia Pusat<br/>Jl. Bunga Melati No. 45, Kendari<br/>Buka: 08:00 - 16:00 WITA</p>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Summary Items */}
                    <div>
                       <h3 className="text-label-md font-bold text-on-surface-variant uppercase tracking-wider mb-4 border-b border-outline-variant/20 pb-2">Rincian Sampah</h3>
                       <div className="bg-surface-container-low rounded-2xl border border-outline-variant/30 overflow-hidden">
                          {selectedTypes.map((id, index) => {
                            const type = wasteTypes.find(t => t.id === id);
                            if (!type) return null;
                            const weight = parseFloat(weights[id]) || 0;
                            const pts = weight * (type.pointsPerKg || 0);
                            const color = type.slug === 'plastik' || type.slug === 'logam' ? 'secondary' : type.slug === 'kertas' ? 'tertiary' : type.slug === 'b3' ? 'error' : 'primary';

                            return (
                              <div key={id} className={`flex justify-between items-center p-4 md:p-5 ${index !== selectedTypes.length - 1 ? 'border-b border-outline-variant/20' : ''}`}>
                                <div className="flex items-center gap-3">
                                  <div className={`text-${color}`}><span className="material-symbols-outlined icon-fill text-[24px]">{type.icon || 'recycling'}</span></div>
                                  <span className="font-bold text-on-surface">{type.name}</span>
                                </div>
                                <div className="text-right">
                                  <div className="font-bold text-on-surface">{weight} kg</div>
                                  <div className="text-sm text-primary font-bold">+{Math.floor(pts)} Pts</div>
                                </div>
                              </div>
                            )
                          })}
                       </div>
                    </div>

                    {/* Payment Section (Only for Pickup) */}
                    {method === 'pickup' && (
                      <div>
                        <h3 className="text-label-md font-bold text-on-surface-variant uppercase tracking-wider mb-4 border-b border-outline-variant/20 pb-2">Metode Pembayaran (Biaya Penjemputan)</h3>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                          <label className={`relative flex flex-col p-4 rounded-xl border-2 cursor-pointer transition-colors ${paymentMethod === 'cod' ? 'border-primary bg-primary/5 shadow-sm' : 'border-outline-variant/30 bg-surface hover:bg-surface-container-low'}`}>
                            <input type="radio" name="payment" value="cod" checked={paymentMethod === 'cod'} onChange={(e) => setPaymentMethod(e.target.value)} className="sr-only" />
                            <span className="material-symbols-outlined mb-2 text-primary">payments</span>
                            <span className="font-bold text-on-surface text-sm">Tunai (COD)</span>
                          </label>
                          <label className={`relative flex flex-col p-4 rounded-xl border-2 cursor-pointer transition-colors ${paymentMethod === 'ewallet' ? 'border-primary bg-primary/5 shadow-sm' : 'border-outline-variant/30 bg-surface hover:bg-surface-container-low'}`}>
                            <input type="radio" name="payment" value="ewallet" checked={paymentMethod === 'ewallet'} onChange={(e) => setPaymentMethod(e.target.value)} className="sr-only" />
                            <span className="material-symbols-outlined mb-2 text-primary">account_balance_wallet</span>
                            <span className="font-bold text-on-surface text-sm">E-Wallet (Qris)</span>
                          </label>
                          <label className={`relative flex flex-col p-4 rounded-xl border-2 cursor-pointer transition-colors ${paymentMethod === 'poin' ? 'border-primary bg-primary/5 shadow-sm' : 'border-outline-variant/30 bg-surface hover:bg-surface-container-low'}`}>
                            <input type="radio" name="payment" value="poin" checked={paymentMethod === 'poin'} onChange={(e) => setPaymentMethod(e.target.value)} className="sr-only" />
                            <span className="material-symbols-outlined mb-2 text-primary">stars</span>
                            <span className="font-bold text-on-surface text-sm">Potong Poin (1.500 Pts)</span>
                          </label>
                        </div>
                        {paymentMethod === 'poin' && (
                          <p className="text-label-sm text-primary mt-3 flex items-center gap-1">
                            <span className="material-symbols-outlined text-[16px]">info</span>
                            Biaya 1.500 Pts akan dipotong langsung dari estimasi poin setoran Anda.
                          </p>
                        )}
                      </div>
                    )}

                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Sticky Summary Card */}
          <div className="w-full lg:w-1/3 sticky top-24 z-20">
            <div className="bg-surface-container-lowest rounded-3xl shadow-[0_4px_20px_-2px_rgba(22,163,74,0.08)] border border-outline-variant/20 overflow-hidden flex flex-col">
              <div className="bg-primary p-lg md:p-xl text-on-primary relative overflow-hidden">
                <div className="absolute -right-8 -top-8 w-32 h-32 bg-white/10 rounded-full blur-2xl"></div>
                <div className="absolute -left-12 -bottom-12 w-40 h-40 bg-black/10 rounded-full blur-3xl"></div>
                <h2 className="font-headline-md text-[24px] font-extrabold mb-1 relative z-10 flex items-center gap-2">
                  <span className="material-symbols-outlined icon-fill">stars</span>
                  Estimasi Poin
                </h2>
                <p className="font-label-sm text-sm text-on-primary/80 relative z-10 leading-relaxed">Poin ini akan ditambahkan ke saldo Anda setelah setoran divalidasi.</p>
                <div className="mt-6 flex items-baseline gap-2 relative z-10 bg-black/20 w-fit px-5 py-3 rounded-2xl backdrop-blur-md border border-white/10 shadow-inner">
                  <span className="font-display-lg text-[48px] font-black text-secondary-fixed leading-none">{calculateTotalPoints()}</span>
                  <span className="font-label-md text-[16px] font-bold text-on-primary/90">Pts</span>
                </div>
              </div>
              
              <div className="p-lg md:p-xl bg-surface-container-lowest flex-1 flex flex-col">
                <h3 className="font-label-md text-[13px] font-bold text-on-surface-variant mb-4 uppercase tracking-wider">Ringkasan Setoran</h3>
                <div className="flex justify-between items-center mb-4">
                  <span className="text-on-surface text-body-md">Kategori Dipilih</span>
                  <span className="font-bold text-on-surface text-body-md">{selectedTypes.length} Jenis</span>
                </div>
                <div className={`flex justify-between items-center pb-4 border-b border-outline-variant/30 ${method === 'pickup' ? 'mb-4' : 'mb-6'}`}>
                  <span className="text-on-surface text-body-md">Total Berat</span>
                  <span className="font-bold text-primary text-[20px]">{calculateTotalWeight()} kg</span>
                </div>
                
                {method === 'pickup' && (
                  <>
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-on-surface-variant text-sm">Biaya Penjemputan</span>
                      <span className="font-bold text-on-surface text-sm">Rp 15.000</span>
                    </div>
                    <div className="flex justify-between items-center mb-6 pb-4 border-b border-outline-variant/30">
                      <span className="text-on-surface text-body-md">Total Bayar</span>
                      <span className="font-bold text-error text-[18px]">
                        {paymentMethod === 'poin' ? '1.500 Pts' : 'Rp 15.000'}
                      </span>
                    </div>
                  </>
                )}
                
                <div className="mt-auto space-y-3">
                  {currentStep === 1 && (
                    <button 
                      onClick={handleNext}
                      disabled={selectedTypes.length === 0}
                      className="w-full bg-primary disabled:bg-surface-variant disabled:text-on-surface-variant/50 text-on-primary font-bold text-[16px] py-4 rounded-xl shadow-md hover:bg-[#004d22] transition-all active:scale-95 flex items-center justify-center gap-2"
                    >
                      Lanjut ke Estimasi
                      <span className="material-symbols-outlined text-[20px]">arrow_forward</span>
                    </button>
                  )}
                  {currentStep === 2 && (
                    <>
                      <button 
                        onClick={handleNext}
                        className="w-full bg-primary text-on-primary font-bold text-[16px] py-4 rounded-xl shadow-md hover:bg-[#004d22] transition-all active:scale-95 flex items-center justify-center gap-2"
                      >
                        Lanjut ke Konfirmasi
                        <span className="material-symbols-outlined text-[20px]">arrow_forward</span>
                      </button>
                      <button 
                        onClick={handlePrev}
                        className="w-full bg-surface-container-high text-on-surface-variant font-bold text-label-md py-4 rounded-xl hover:bg-surface-container-highest transition-all active:scale-95 flex items-center justify-center gap-2"
                      >
                        Kembali
                      </button>
                    </>
                  )}
                  {currentStep === 3 && (
                    <>
                      <button 
                        onClick={handleSubmit}
                        disabled={(method === 'pickup' && !paymentMethod) || isSubmitting}
                        className="w-full bg-secondary disabled:bg-surface-variant disabled:text-on-surface-variant/50 text-on-secondary font-bold text-[16px] py-4 rounded-xl shadow-lg shadow-secondary/30 disabled:shadow-none hover:bg-[#684000] disabled:hover:bg-surface-variant transition-all active:scale-95 flex items-center justify-center gap-2"
                      >
                        {isSubmitting ? (
                          <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                        ) : (
                          <>
                            <span className="material-symbols-outlined icon-fill text-[24px]">{method === 'pickup' ? 'payments' : 'task_alt'}</span>
                            {method === 'pickup' ? 'Konfirmasi & Bayar' : 'Selesaikan Setoran'}
                          </>
                        )}
                      </button>
                      <button 
                        onClick={handlePrev}
                        className="w-full bg-surface-container-high text-on-surface-variant font-bold text-label-md py-4 rounded-xl hover:bg-surface-container-highest transition-all active:scale-95 flex items-center justify-center gap-2"
                      >
                        Kembali edit detail
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Success Modal Overlay */}
        <AnimatePresence>
          {isSuccess && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
            >
              <motion.div 
                initial={{ scale: 0.8, y: 50 }}
                animate={{ scale: 1, y: 0 }}
                transition={{ type: "spring", damping: 20, stiffness: 300 }}
                className="bg-surface-container-lowest rounded-[32px] p-8 max-w-md w-full text-center shadow-2xl border border-outline-variant/20"
              >
                <div className="w-24 h-24 bg-primary-container text-primary rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner relative">
                   <div className="absolute inset-0 bg-primary/20 rounded-full animate-ping"></div>
                  <span className="material-symbols-outlined icon-fill text-5xl relative z-10">check_circle</span>
                </div>
                <h2 className="text-[32px] font-bold text-on-surface mb-2 font-headline-md">Berhasil!</h2>
                <p className="text-body-md text-on-surface-variant mb-8 leading-relaxed">
                  Permintaan setoran sampah Anda telah berhasil dikirim. Kami akan memprosesnya sesuai metode yang Anda pilih.
                </p>
                <div className="animate-pulse flex items-center justify-center gap-2 text-primary font-bold text-[16px]">
                  <span className="material-symbols-outlined">rotate_right</span>
                  Mengalihkan ke Beranda...
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

      </main>
    </DashboardLayout>
  );
};

export default Setoran;
