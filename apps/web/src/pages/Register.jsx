import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { signUp } from '../lib/auth-client';
import api from '../lib/api';

const Register = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
    email: '',
    password: '',
    district: '',
    village: '',
    address: ''
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleNextStep = async (e) => {
    e.preventDefault();
    setError('');
    
    if (step === 1) {
      setStep(2);
    } else {
      // Final Submit
      setIsLoading(true);
      try {
        const { data, error: authError } = await signUp.email({
          email: formData.email,
          password: formData.password,
          name: formData.fullName,
        });

        if (authError) {
          setError(authError.message || 'Pendaftaran gagal.');
          setIsLoading(false);
          return;
        }

        // Wait a bit to ensure session is created, then update profile
        // In a real robust app, you might want to create profile automatically in DB on user creation
        // But for now, we just update via PUT /api/users/me since the token is stored in cookies
        await api.put('/users/me', {
          phone: formData.phone,
          district: formData.district,
          village: formData.village,
          address: formData.address,
        });

        setIsLoading(false);
        setShowSuccessModal(true);
      } catch (err) {
        console.error("Sign up error:", err);
        setError(err.response?.data?.error || err.message || 'Terjadi kesalahan jaringan.');
        setIsLoading(false);
      }
    }
  };

  const slideVariants = {
    hidden: { x: 50, opacity: 0 },
    visible: { x: 0, opacity: 1, transition: { type: 'spring', stiffness: 300, damping: 30 } },
    exit: { x: -50, opacity: 0, transition: { duration: 0.2 } }
  };

  return (
    <div className="min-h-screen relative flex flex-col items-center justify-center p-4 overflow-hidden">
      {/* Animated Background Gradients */}
      <div className="absolute inset-0 bg-[#f4fcf0] -z-20"></div>
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-primary/10 blur-[120px] -z-10 animate-pulse-slow"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-secondary-container/20 blur-[120px] -z-10"></div>
      
      {/* Header Text */}
      <div className="text-center mb-8 mt-8 z-10">
        <Link to="/" className="inline-block">
          <h1 className="text-[40px] md:text-[48px] font-black text-primary tracking-tight mb-2">EcoKadia</h1>
        </Link>
        <p className="text-[15px] md:text-[16px] text-on-surface-variant font-medium">Bergabung untuk lingkungan Kadia yang lebih bersih.</p>
      </div>

      {/* Main Card */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-[480px] bg-white/80 backdrop-blur-xl rounded-[32px] shadow-[0_20px_60px_-15px_rgba(0,107,44,0.1)] border border-white p-8 md:p-10 z-10 relative overflow-hidden"
      >
        {/* Step Progress Indicator */}
        <div className="mb-10 relative">
          <div className="flex justify-between items-center relative z-10">
            <div className="flex flex-col items-center gap-2">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-[14px] transition-colors duration-500 ${step >= 1 ? 'bg-primary text-white shadow-md shadow-primary/30' : 'bg-surface-variant text-on-surface-variant'}`}>1</div>
              <span className={`text-[12px] font-bold ${step >= 1 ? 'text-primary' : 'text-on-surface-variant'}`}>Data Diri</span>
            </div>
            <div className="flex flex-col items-center gap-2">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-[14px] transition-colors duration-500 ${step >= 2 ? 'bg-primary text-white shadow-md shadow-primary/30' : 'bg-surface-variant text-on-surface-variant'}`}>2</div>
              <span className={`text-[12px] font-bold ${step >= 2 ? 'text-primary' : 'text-on-surface-variant'}`}>Alamat</span>
            </div>
          </div>
          {/* Progress Bar Background */}
          <div className="absolute top-4 left-0 w-full h-[2px] bg-surface-variant -z-0"></div>
          {/* Progress Bar Fill */}
          <motion.div 
            className="absolute top-4 left-0 h-[2px] bg-primary -z-0"
            initial={{ width: "0%" }}
            animate={{ width: step === 1 ? "0%" : "100%" }}
            transition={{ duration: 0.5, ease: "easeInOut" }}
          ></motion.div>
        </div>

        {/* Forms */}
        <form onSubmit={handleNextStep}>
          <AnimatePresence mode="wait">
            {step === 1 && (
              <motion.div 
                key="step1"
                variants={slideVariants}
                initial="hidden"
                animate="visible"
                exit="exit"
                className="flex flex-col gap-5"
              >
                <h2 className="text-[22px] font-bold text-on-surface mb-2">Informasi Pribadi</h2>
                {error && (
                  <div className="bg-red-50 text-red-600 p-3 rounded-xl text-sm font-medium border border-red-100">
                    {error}
                  </div>
                )}
                
                <div className="flex flex-col gap-1.5">
                  <label className="text-[14px] font-bold text-on-surface">Nama Lengkap</label>
                  <input 
                    type="text" 
                    name="fullName"
                    required
                    value={formData.fullName}
                    onChange={handleChange}
                    placeholder="Masukkan nama lengkap"
                    className="w-full px-4 py-3.5 rounded-xl border border-outline-variant/60 bg-surface/50 text-on-surface text-[15px] focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all placeholder:text-on-surface-variant/40"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[14px] font-bold text-on-surface">No. Handphone</label>
                  <input 
                    type="tel" 
                    name="phone"
                    required
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="08xxxxxxxxxx"
                    className="w-full px-4 py-3.5 rounded-xl border border-outline-variant/60 bg-surface/50 text-on-surface text-[15px] focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all placeholder:text-on-surface-variant/40"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[14px] font-bold text-on-surface">Email</label>
                  <input 
                    type="email" 
                    name="email"
                    required
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="email@contoh.com"
                    className="w-full px-4 py-3.5 rounded-xl border border-outline-variant/60 bg-surface/50 text-on-surface text-[15px] focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all placeholder:text-on-surface-variant/40"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[14px] font-bold text-on-surface">Password</label>
                  <div className="relative">
                    <input 
                      type={showPassword ? "text" : "password"} 
                      name="password"
                      required
                      value={formData.password}
                      onChange={handleChange}
                      placeholder="Minimal 8 karakter"
                      className="w-full pl-4 pr-12 py-3.5 rounded-xl border border-outline-variant/60 bg-surface/50 text-on-surface text-[15px] focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all placeholder:text-on-surface-variant/40"
                    />
                    <button 
                      type="button" 
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-on-surface-variant/60 hover:text-primary transition-colors z-10"
                    >
                      <span className="material-symbols-outlined text-[20px]">
                        {showPassword ? 'visibility_off' : 'visibility'}
                      </span>
                    </button>
                  </div>
                </div>

              </motion.div>
            )}

            {step === 2 && (
              <motion.div 
                key="step2"
                variants={slideVariants}
                initial="hidden"
                animate="visible"
                exit="exit"
                className="flex flex-col gap-5"
              >
                <div className="flex items-center gap-3 mb-2">
                  <button 
                    type="button" 
                    onClick={() => setStep(1)}
                    className="w-8 h-8 rounded-full bg-surface-container flex items-center justify-center hover:bg-surface-variant transition-colors text-on-surface"
                  >
                    <span className="material-symbols-outlined text-[18px]">arrow_back</span>
                  </button>
                  <h2 className="text-[22px] font-bold text-on-surface">Detail Alamat</h2>
                </div>
                {error && (
                  <div className="bg-red-50 text-red-600 p-3 rounded-xl text-sm font-medium border border-red-100 -mt-2">
                    {error}
                  </div>
                )}
                
                <div className="flex flex-col gap-1.5">
                  <label className="text-[14px] font-bold text-on-surface">Kecamatan</label>
                  <select 
                    name="district"
                    required
                    value={formData.district}
                    onChange={handleChange}
                    className="w-full px-4 py-3.5 rounded-xl border border-outline-variant/60 bg-surface/50 text-on-surface text-[15px] focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all appearance-none"
                  >
                    <option value="" disabled>Pilih Kecamatan</option>
                    <option value="Kadia">Kadia</option>
                    <option value="Mandonga">Mandonga</option>
                    <option value="Baruga">Baruga</option>
                  </select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[14px] font-bold text-on-surface">Kelurahan</label>
                  <select 
                    name="village"
                    required
                    value={formData.village}
                    onChange={handleChange}
                    className="w-full px-4 py-3.5 rounded-xl border border-outline-variant/60 bg-surface/50 text-on-surface text-[15px] focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all appearance-none"
                  >
                    <option value="" disabled>Pilih Kelurahan</option>
                    <option value="Bende">Bende</option>
                    <option value="Pondambea">Pondambea</option>
                    <option value="Kadia">Kadia</option>
                  </select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[14px] font-bold text-on-surface">Alamat Lengkap (Jalan, RT/RW)</label>
                  <textarea 
                    name="address"
                    required
                    value={formData.address}
                    onChange={handleChange}
                    placeholder="Contoh: Jl. Boulevard No. 123, RT 01/RW 02"
                    rows="3"
                    className="w-full px-4 py-3.5 rounded-xl border border-outline-variant/60 bg-surface/50 text-on-surface text-[15px] focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all placeholder:text-on-surface-variant/40 resize-none"
                  ></textarea>
                </div>

              </motion.div>
            )}
          </AnimatePresence>

          <div className="mt-8">
            <button 
              type="submit" 
              disabled={isLoading}
              className="w-full py-4 rounded-xl bg-primary text-white font-bold text-[16px] shadow-[0_8px_20px_rgba(0,107,44,0.2)] hover:shadow-[0_10px_25px_rgba(0,107,44,0.3)] hover:-translate-y-0.5 active:translate-y-0 transition-all flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
              ) : (
                <>
                  {step === 1 ? 'Lanjut' : 'Daftar Sekarang'}
                  {step === 1 && <span className="material-symbols-outlined text-[20px]">arrow_forward</span>}
                </>
              )}
            </button>
          </div>

          <div className="mt-8 text-center">
            <p className="text-[14px] font-medium text-on-surface-variant">
              Sudah punya akun? <Link to="/login" className="text-primary font-bold hover:underline">Masuk di sini</Link>
            </p>
          </div>
        </form>
      </motion.div>

      {/* Success Modal */}
      <AnimatePresence>
        {showSuccessModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              className="bg-white w-full max-w-sm rounded-[32px] p-8 flex flex-col items-center text-center shadow-2xl relative z-10 border border-white"
            >
              <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mb-6">
                <span className="material-symbols-outlined text-[40px] text-primary" style={{ fontVariationSettings: "'FILL' 1" }}>check_circle</span>
              </div>
              <h3 className="text-[24px] font-bold text-on-surface mb-2 tracking-tight">Pendaftaran Berhasil!</h3>
              <p className="text-[15px] text-on-surface-variant mb-8 leading-relaxed">
                Akun EcoKadia Anda telah siap digunakan. Mari mulai perjalanan Anda mewujudkan lingkungan yang lebih bersih.
              </p>
              <button 
                onClick={() => navigate('/login')}
                className="w-full py-4 rounded-xl font-bold text-white bg-primary hover:bg-primary/90 shadow-[0_8px_20px_rgba(0,107,44,0.2)] transition-all hover:-translate-y-0.5 active:translate-y-0 flex items-center justify-center gap-2"
              >
                Lanjut ke Login
                <span className="material-symbols-outlined text-[20px]">arrow_forward</span>
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
};

export default Register;
