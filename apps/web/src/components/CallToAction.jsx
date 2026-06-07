import { motion } from 'framer-motion';

const CallToAction = () => {
  return (
    <section className="relative py-3xl px-margin-mobile md:px-margin-desktop overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-primary via-[#004d22] to-secondary-fixed"></div>
      
      {/* Decorative Orbs */}
      <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-primary-fixed/30 rounded-full blur-[100px] pointer-events-none -translate-y-1/2 translate-x-1/3 animate-pulse"></div>
      <div className="absolute bottom-0 left-0 w-[300px] h-[300px] bg-[#fcd34d]/20 rounded-full blur-[80px] pointer-events-none translate-y-1/3 -translate-x-1/3 animate-float"></div>

      <motion.div 
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        viewport={{ once: true, margin: "-50px" }}
        className="max-w-4xl mx-auto space-y-md text-center relative z-10"
      >
        <h2 className="text-display-lg-mobile md:text-display-lg font-display-lg font-extrabold text-white drop-shadow-lg">
          Siap Berkontribusi?
        </h2>
        <p className="text-body-lg font-body-lg text-white/90 max-w-2xl mx-auto drop-shadow-sm leading-relaxed">
          Mari bergabung bersama kami mewujudkan Kecamatan Kadia yang lebih bersih, hijau, dan lestari. Langkah kecil Anda berdampak besar bagi lingkungan.
        </p>
        <div className="pt-xl">
          <motion.div className="inline-block relative group" whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
            <div className="absolute -inset-1 bg-gradient-to-r from-[#fcd34d] to-white rounded-full blur opacity-50 group-hover:opacity-100 transition duration-500 animate-pulse-glow"></div>
            <button 
              onClick={() => window.location.href = '/register'}
              className="relative bg-white text-primary font-bold transition-colors rounded-full px-10 py-5 text-lg inline-flex items-center justify-center gap-3 shadow-2xl"
            >
              <span>Daftar Sekarang</span>
              <span className="material-symbols-outlined text-[24px]">how_to_reg</span>
            </button>
          </motion.div>
        </div>
      </motion.div>
    </section>
  );
};

export default CallToAction;
