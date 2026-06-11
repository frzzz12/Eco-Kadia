import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { signIn } from '../lib/auth-client';

const Login = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ identifier: '', password: '' });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      const { data, error } = await signIn.email({
        email: formData.identifier,
        password: formData.password,
      });

      if (error) {
        setError(error.message || 'Login gagal. Periksa kembali email dan password Anda.');
      } else {
        const role = data?.user?.role;
        if (role === 'admin') {
          window.location.href = '/admin';
        } else if (role === 'petugas') {
          window.location.href = '/petugas';
        } else if (role === 'mitra') {
          window.location.href = '/mitra';
        } else {
          window.location.href = '/dashboard';
        }
      }
    } catch (err) {
      setError('Terjadi kesalahan jaringan.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-surface min-h-screen flex items-center justify-center p-margin-mobile md:p-margin-desktop font-body-md text-on-surface antialiased w-full relative overflow-hidden">
      {/* Background Decor */}
      <div className="absolute top-[-10%] left-[-10%] w-[60vw] h-[60vw] md:w-[40vw] md:h-[40vw] bg-gradient-to-br from-primary-fixed/60 to-[#34d399]/40 rounded-full blur-[100px] animate-float-slow pointer-events-none"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[60vw] h-[60vw] md:w-[40vw] md:h-[40vw] bg-gradient-to-tl from-secondary-fixed/60 to-[#fcd34d]/40 rounded-full blur-[100px] animate-float pointer-events-none"></div>
      <div className="absolute top-[30%] left-[40%] w-[50vw] h-[50vw] md:w-[30vw] md:h-[30vw] bg-tertiary-fixed/50 rounded-full blur-[100px] animate-pulse-glow pointer-events-none"></div>

      {/* Main Card Container */}
      <motion.main 
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="w-full max-w-[1024px] bg-surface-container-lowest rounded-[24px] shadow-[0_20px_40px_-10px_rgba(22,163,74,0.1)] flex flex-col md:flex-row overflow-hidden border border-outline-variant/30 relative z-10"
      >
        {/* Back button overlay for smaller screens */}
        <Link 
          to="/" 
          className="md:hidden absolute top-4 left-4 p-2 bg-surface/80 rounded-full text-on-surface-variant hover:text-primary backdrop-blur z-30 transition-colors"
          aria-label="Kembali ke Beranda"
        >
          <span className="material-symbols-outlined">arrow_back</span>
        </Link>
        
        {/* Left Side: Illustration (Desktop Only) */}
        <div className="hidden md:block md:w-1/2 relative bg-surface-container-low overflow-hidden group">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-transparent z-10 pointer-events-none mix-blend-multiply"></div>
          
          <Link to="/" className="absolute top-lg left-lg z-30 text-primary hover:text-primary-container transition-all hover:-translate-x-1 flex items-center gap-2 bg-surface/80 px-4 py-2 rounded-full backdrop-blur-md shadow-sm">
            <span className="material-symbols-outlined">arrow_back</span>
            <span className="text-label-md font-label-md font-bold">Kembali</span>
          </Link>
          
          <motion.img
            animate={{ scale: [1, 1.05, 1] }}
            transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
            className="w-full h-full object-cover"
            alt="Eco-friendly environment illustration"
            src="https://lh3.googleusercontent.com/aida-public/AB6AXuCskas24dW4uTjBzt0Dg6kSd302MvLKXTzBxHQiY10xls_nEPeSrzSE_5R7Qr1x7jTbTHvTY5-ifAAZYptiWiksuGjGj0jCYMp-YldFvMiRyXMhz_zz1K_xG5q1-jteJqkAlxvpG2EPuQs6ao-AGhREosBYLXeE9cnCKjdTaiQb8fUN5uuGut6cWrwYHWIlQNUycWqOe8h0LfGQ0QxiqwNOofNONvCKm4irIjaZhgHHqVIvs_jyNu_8QamNSFh0_ZYhA6aCBXfKyk4"
          />
          
          {/* Decorative glass overlay element */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.6 }}
            className="absolute bottom-xl left-xl right-xl p-lg rounded-[16px] bg-surface/60 backdrop-blur-lg border border-white/40 shadow-lg z-20 group-hover:bg-surface/70 transition-all duration-500"
          >
            <p className="text-headline-sm font-headline-sm text-primary-container mb-xs font-bold">
              Membangun Ekosistem
            </p>
            <p className="text-body-md font-body-md text-on-surface-variant font-medium">
              Kadia yang lebih bersih dan berkelanjutan.
            </p>
          </motion.div>
        </div>

        {/* Right Side: Login Form */}
        <div className="w-full md:w-1/2 p-lg md:p-2xl flex flex-col justify-center bg-surface/80 backdrop-blur-2xl border-l border-white/20 relative">
          <div className="absolute inset-0 bg-gradient-to-br from-white/40 to-transparent pointer-events-none"></div>
          {/* Header */}
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2, duration: 0.5 }}
            className="mb-xl text-center md:text-left mt-8 md:mt-0"
          >
            <div className="flex items-center justify-center md:justify-start gap-sm mb-lg">
              <span
                className="material-symbols-outlined text-primary text-[36px]"
                style={{ fontVariationSettings: "'FILL' 1" }}
              >
                eco
              </span>
              <h1 className="text-headline-md font-headline-md font-extrabold text-primary tracking-tight">
                EcoKadia
              </h1>
            </div>
            <h2 className="text-[28px] leading-[36px] font-headline-md font-bold text-on-surface mb-2">
              Selamat Datang Kembali
            </h2>
            <p className="text-body-md font-body-md text-on-surface-variant">
              Silakan masuk ke akun Anda untuk melanjutkan.
            </p>
          </motion.div>

          {/* Form */}
          <motion.form 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.5 }}
            onSubmit={handleSubmit}
            className="space-y-lg" 
          >
            {error && (
              <div className="bg-red-50 text-red-600 p-4 rounded-xl text-sm font-medium border border-red-100">
                {error}
              </div>
            )}
            {/* Email/HP Input */}
            <div className="relative group">
              <label
                className="sr-only text-label-md font-label-md"
                htmlFor="identifier"
              >
                Email atau Nomor HP
              </label>
              <div className="absolute inset-y-0 left-0 pl-md flex items-center pointer-events-none text-outline group-focus-within:text-primary transition-colors">
                <span className="material-symbols-outlined">
                  person
                </span>
              </div>
              <input
                className="w-full pl-3xl pr-md py-[16px] rounded-xl border border-outline-variant bg-surface text-body-md font-body-md text-on-surface placeholder:text-outline focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all duration-300"
                id="identifier"
                name="identifier"
                value={formData.identifier}
                onChange={(e) => setFormData({...formData, identifier: e.target.value})}
                placeholder="Email atau Nomor HP"
                required=""
                type="text"
              />
            </div>

            {/* Password Input */}
            <div className="relative group">
              <label
                className="sr-only text-label-md font-label-md"
                htmlFor="password"
              >
                Kata Sandi
              </label>
              <div className="absolute inset-y-0 left-0 pl-md flex items-center pointer-events-none text-outline group-focus-within:text-primary transition-colors">
                <span className="material-symbols-outlined">
                  lock
                </span>
              </div>
              <input
                className="w-full pl-3xl pr-md py-[16px] rounded-xl border border-outline-variant bg-surface text-body-md font-body-md text-on-surface placeholder:text-outline focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all duration-300"
                id="password"
                name="password"
                value={formData.password}
                onChange={(e) => setFormData({...formData, password: e.target.value})}
                placeholder="Kata Sandi"
                required=""
                type="password"
              />
            </div>
            
            <div className="flex justify-end -mt-2">
              <a href="#" className="text-label-md font-label-md text-primary hover:text-primary-container font-semibold transition-colors">Lupa Kata Sandi?</a>
            </div>

            {/* Submit Button */}
            <motion.div className="relative group mt-xl" whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
              <div className="absolute -inset-1 bg-gradient-to-r from-primary-fixed to-[#34d399] rounded-xl blur opacity-40 group-hover:opacity-100 transition duration-500 animate-pulse-glow"></div>
              <button
                disabled={isLoading}
                className="relative w-full py-[16px] px-lg rounded-xl bg-primary hover:bg-[#004d22] text-white font-bold shadow-xl transition-all duration-300 flex items-center justify-center gap-sm border border-white/10"
                type="submit"
              >
                {isLoading ? (
                  <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                ) : (
                  <>
                    <span className="text-[16px] tracking-wide">Masuk ke Akun</span>
                    <span className="material-symbols-outlined text-[20px] group-hover:translate-x-1 transition-transform">
                      arrow_forward
                    </span>
                  </>
                )}
              </button>
            </motion.div>
          </motion.form>

          {/* Footer Link */}
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5, duration: 0.5 }}
            className="mt-xl text-center"
          >
            <p className="text-label-md font-label-md text-on-surface-variant">
              Belum punya akun?{' '}
              <Link
                className="text-primary hover:text-primary-container font-bold transition-colors underline-offset-4 hover:underline"
                to="/register"
              >
                Daftar di sini
              </Link>
            </p>
          </motion.div>
        </div>
      </motion.main>
    </div>
  );
};

export default Login;
