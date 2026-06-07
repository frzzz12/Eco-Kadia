import { motion } from 'framer-motion';

const Hero = () => {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.6, ease: "easeOut" }
    },
  };

  return (
    <section className="relative h-screen min-h-[600px] flex items-center justify-center px-margin-mobile md:px-margin-desktop" id="hero">
      {/* Background Image */}
      <div className="absolute inset-0 z-0 overflow-hidden">
        <motion.img 
          initial={{ scale: 1.1 }}
          animate={{ scale: 1 }}
          transition={{ duration: 1.5, ease: "easeOut" }}
          alt="Clean smart urban park in Kadia" 
          className="w-full h-full object-cover" 
          src="https://lh3.googleusercontent.com/aida-public/AB6AXuDswRug5i_E5zXwF1RYSB4caVhKtFKqVlKEG899kB-rIgmvoYE7lRdspv8o1ntQJJtqhkQR9o_RH5VZLEwLmBN_wvt6KVlWHtcTYHeSXSi1oISBLA26Iyd7NXXVs8eo9-sbu80t36MzmLK-27BxmxgXNsyhyeNV0mv3o7cnHUjIXe1dVC2X5hvSfo4MXdAC5Gm5C0obyRjSSde1u4cS9gNzOv75pH7gXsvFfHMh8FWsnHdbpSqQWK00oT8Yhan3RuYg6HYBvzetj6c"
        />
        {/* Overlay */}
        <div className="absolute inset-0 bg-primary-fixed-variant/50 mix-blend-multiply"></div>
        <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/40 to-background"></div>
      </div>
      
      {/* Content */}
      <motion.div 
        className="relative z-10 w-full max-w-4xl mx-auto text-center space-y-lg flex flex-col items-center"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        <motion.div variants={itemVariants} className="inline-flex items-center gap-2 bg-white/10 text-white px-5 py-2 rounded-full text-label-sm font-label-sm backdrop-blur-md border border-white/20 shadow-[0_0_15px_rgba(255,255,255,0.1)]">
          <span className="material-symbols-outlined text-[16px] text-primary-fixed animate-pulse">eco</span>
          <span className="tracking-wide">PLATFORM PENGELOLAAN SAMPAH CERDAS</span>
        </motion.div>
        
        <motion.h1 variants={itemVariants} className="text-display-lg-mobile md:text-display-lg font-display-lg text-white font-extrabold drop-shadow-2xl">
          Kadia Bersih,<br/>
          <span className="text-gradient from-primary-fixed via-primary-fixed-dim to-[#34d399]">Kadia Cerdas.</span>
        </motion.h1>
        
        <motion.p variants={itemVariants} className="text-body-lg md:text-body-lg font-body-lg text-white/90 max-w-2xl mx-auto drop-shadow-md leading-relaxed">
          Ubah sampah menjadi berkah. Bergabunglah dengan ribuan warga Kecamatan Kadia dalam mewujudkan lingkungan yang lebih bersih, sehat, dan menguntungkan.
        </motion.p>
        
        <motion.div variants={itemVariants} className="flex flex-col sm:flex-row gap-lg justify-center pt-md w-full sm:w-auto">
          {/* Glowing Primary Button */}
          <motion.div className="relative group" whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
            <div className="absolute -inset-1 bg-gradient-to-r from-primary-fixed to-[#34d399] rounded-full blur opacity-40 group-hover:opacity-100 transition duration-500 group-hover:duration-200 animate-pulse-glow"></div>
            <button 
              onClick={() => window.location.href = '/register'}
              className="relative w-full bg-primary-container text-white border border-white/20 transition-all duration-300 rounded-full px-8 py-4 text-label-md font-label-md flex items-center justify-center gap-2 shadow-2xl backdrop-blur-sm"
            >
              <span className="font-bold tracking-wide">Mulai Sekarang</span>
              <span className="material-symbols-outlined text-[20px] group-hover:translate-x-1 transition-transform">arrow_forward</span>
            </button>
          </motion.div>
          
          <motion.button 
            onClick={() => document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' })}
            whileHover={{ scale: 1.05, backgroundColor: "rgba(255,255,255,0.1)" }}
            whileTap={{ scale: 0.95 }}
            className="bg-transparent border-2 border-white/50 text-white transition-all duration-300 rounded-full px-8 py-4 text-label-md font-label-md flex items-center justify-center gap-2 backdrop-blur-sm shadow-xl"
          >
            <span className="font-bold tracking-wide">Pelajari Lebih Lanjut</span>
          </motion.button>
        </motion.div>
      </motion.div>
    </section>
  );
};

export default Hero;
