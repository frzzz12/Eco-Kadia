import { motion } from 'framer-motion';

const OurImpact = () => {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1 },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, scale: 0.9 },
    visible: { opacity: 1, scale: 1, transition: { duration: 0.5, ease: "easeOut" } },
  };

  return (
    <section className="py-24 px-margin-mobile md:px-margin-desktop bg-primary relative overflow-hidden" id="our-impact">
      {/* Background Decor */}
      <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>
      <div className="absolute top-0 right-1/4 w-[400px] h-[400px] bg-white/5 rounded-full blur-[100px] pointer-events-none animate-pulse"></div>
      <div className="absolute bottom-0 left-1/4 w-[300px] h-[300px] bg-white/5 rounded-full blur-[80px] pointer-events-none animate-float"></div>

      <div className="max-w-7xl mx-auto relative z-10">
        <div className="text-center mb-16">
          <h2 className="text-headline-md font-headline-md font-bold mb-4 text-white">Dampak Kami</h2>
          <p className="text-body-md font-body-md text-white/80 max-w-2xl mx-auto">Bersama-sama kita telah memberikan kontribusi nyata bagi lingkungan Kadia.</p>
        </div>
        
        <motion.div 
          className="grid grid-cols-2 md:grid-cols-4 gap-md md:gap-lg"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-50px" }}
        >
          <motion.div variants={itemVariants} className="text-center p-8 relative group">
            <div className="w-16 h-16 mx-auto bg-white/10 text-white rounded-full flex items-center justify-center mb-6 group-hover:-translate-y-2 group-hover:bg-white/20 transition-all duration-300">
              <span className="material-symbols-outlined text-[32px]">delete_sweep</span>
            </div>
            <h3 className="text-display-lg-mobile font-display-lg mb-2 text-white font-extrabold group-hover:scale-105 transition-transform duration-300">15+</h3>
            <p className="text-label-sm font-label-md text-white/80 uppercase tracking-[0.15em] font-bold">Ton Sampah</p>
            {/* Divider for desktop */}
            <div className="hidden md:block absolute top-1/2 right-0 w-px h-1/2 -translate-y-1/2 bg-white/10"></div>
          </motion.div>
          
          <motion.div variants={itemVariants} className="text-center p-8 relative group">
            <div className="w-16 h-16 mx-auto bg-white/10 text-[#fcd34d] rounded-full flex items-center justify-center mb-6 group-hover:-translate-y-2 group-hover:bg-white/20 transition-all duration-300">
              <span className="material-symbols-outlined text-[32px]">group</span>
            </div>
            <h3 className="text-display-lg-mobile font-display-lg mb-2 text-white font-extrabold group-hover:scale-105 transition-transform duration-300">2,000+</h3>
            <p className="text-label-sm font-label-md text-white/80 uppercase tracking-[0.15em] font-bold">Warga Aktif</p>
            {/* Divider for desktop */}
            <div className="hidden md:block absolute top-1/2 right-0 w-px h-1/2 -translate-y-1/2 bg-white/10"></div>
          </motion.div>
          
          <motion.div variants={itemVariants} className="text-center p-8 relative group">
            <div className="w-16 h-16 mx-auto bg-white/10 text-[#fb7185] rounded-full flex items-center justify-center mb-6 group-hover:-translate-y-2 group-hover:bg-white/20 transition-all duration-300">
              <span className="material-symbols-outlined text-[32px]">account_balance</span>
            </div>
            <h3 className="text-display-lg-mobile font-display-lg mb-2 text-white font-extrabold group-hover:scale-105 transition-transform duration-300">50+</h3>
            <p className="text-label-sm font-label-md text-white/80 uppercase tracking-[0.15em] font-bold">Bank Sampah</p>
            {/* Divider for desktop */}
            <div className="hidden md:block absolute top-1/2 right-0 w-px h-1/2 -translate-y-1/2 bg-white/10"></div>
          </motion.div>
          
          <motion.div variants={itemVariants} className="text-center p-8 relative group">
            <div className="w-16 h-16 mx-auto bg-white/10 text-[#6ee7b7] rounded-full flex items-center justify-center mb-6 group-hover:-translate-y-2 group-hover:bg-white/20 transition-all duration-300">
              <span className="material-symbols-outlined text-[32px]">park</span>
            </div>
            <h3 className="text-display-lg-mobile font-display-lg mb-2 text-white font-extrabold group-hover:scale-105 transition-transform duration-300">5,000+</h3>
            <p className="text-label-sm font-label-md text-white/80 uppercase tracking-[0.15em] font-bold">Pohon Selamat</p>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
};

export default OurImpact;
