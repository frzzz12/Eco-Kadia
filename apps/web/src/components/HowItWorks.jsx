import { motion, useScroll, useTransform } from 'framer-motion';
import { useRef } from 'react';

const HowItWorks = () => {
  const containerRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start center", "end center"]
  });

  const lineWidth = useTransform(scrollYProgress, [0, 0.8], ["0%", "100%"]);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.2 },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 40 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } },
  };

  return (
    <section className="py-24 px-margin-mobile md:px-margin-desktop bg-surface relative overflow-hidden scroll-mt-20 md:scroll-mt-24" id="how-it-works" ref={containerRef}>
      {/* Background Blobs */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-primary-fixed/20 rounded-full blur-[100px] pointer-events-none animate-float-slow"></div>
      <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-tertiary-fixed/20 rounded-full blur-[120px] pointer-events-none animate-float"></div>

      <div className="max-w-7xl mx-auto relative z-10">
        <div className="text-center mb-16">
          <h2 className="text-headline-md font-headline-md font-bold mb-4 text-gradient from-primary to-[#004d22]">Cara Kerja</h2>
          <p className="text-body-md font-body-md text-on-surface-variant max-w-2xl mx-auto">Tiga langkah mudah untuk mulai mengelola sampah dan mendapatkan keuntungan.</p>
        </div>
        
        <motion.div 
          className="grid grid-cols-1 md:grid-cols-3 gap-12 relative"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
        >
          {/* Connecting Line for Desktop */}
          <div className="hidden md:block absolute top-[48px] left-[16.6%] right-[16.6%] h-1 bg-surface-variant rounded-full overflow-hidden z-0">
            <motion.div 
              className="h-full bg-gradient-to-r from-primary-fixed to-primary"
              style={{ width: lineWidth }}
            ></motion.div>
          </div>
          
          {/* Step 1 */}
          <motion.div variants={itemVariants} className="relative z-10 flex flex-col items-center text-center group">
            <div className="absolute -top-4 -right-2 md:right-4 w-10 h-10 bg-gradient-to-br from-[#fcd34d] to-[#f59e0b] text-white font-bold rounded-full flex items-center justify-center shadow-lg z-20 group-hover:scale-125 transition-transform duration-300">1</div>
            <div className="glass-card w-full p-8 pt-10 rounded-3xl transition-all duration-300 group-hover:-translate-y-2 group-hover:shadow-[0_20px_40px_rgb(0,0,0,0.08)]">
              <div className="w-24 h-24 rounded-full bg-surface text-primary flex items-center justify-center mb-6 mx-auto shadow-inner border-4 border-surface-container relative overflow-hidden group-hover:border-primary-fixed/50 transition-colors duration-300">
                <div className="absolute inset-0 bg-primary/10 scale-0 group-hover:scale-100 transition-transform duration-500 rounded-full"></div>
                <span className="material-symbols-outlined text-4xl relative z-10">delete_sweep</span>
              </div>
              <h3 className="text-headline-sm font-headline-sm text-on-surface mb-3">Pilah Sampah</h3>
              <p className="text-body-sm font-body-sm text-on-surface-variant leading-relaxed">Pisahkan sampah organik dan anorganik di rumah Anda sesuai kategori dengan tepat.</p>
            </div>
          </motion.div>
          
          {/* Step 2 */}
          <motion.div variants={itemVariants} className="relative z-10 flex flex-col items-center text-center group">
            <div className="absolute -top-4 -right-2 md:right-4 w-10 h-10 bg-gradient-to-br from-primary-fixed to-primary text-white font-bold rounded-full flex items-center justify-center shadow-lg z-20 group-hover:scale-125 transition-transform duration-300">2</div>
            <div className="glass-card w-full p-8 pt-10 rounded-3xl transition-all duration-300 group-hover:-translate-y-2 group-hover:shadow-[0_20px_40px_rgb(0,0,0,0.08)]">
              <div className="w-20 h-20 rounded-full bg-surface text-primary flex items-center justify-center mb-6 mx-auto shadow-inner border-4 border-surface-container relative overflow-hidden group-hover:border-primary-fixed/50 transition-colors duration-300">
                <div className="absolute inset-0 bg-primary/10 scale-0 group-hover:scale-100 transition-transform duration-500 rounded-full"></div>
                <span className="material-symbols-outlined text-3xl relative z-10">local_shipping</span>
              </div>
              <h3 className="text-headline-sm font-headline-sm text-on-surface mb-3">Setor ke Petugas</h3>
              <p className="text-body-sm font-body-sm text-on-surface-variant leading-relaxed">Serahkan sampah ke petugas kebersihan atau drop di tempat sampah pintar terdekat kami.</p>
            </div>
          </motion.div>
          
          {/* Step 3 */}
          <motion.div variants={itemVariants} className="relative z-10 flex flex-col items-center text-center group">
            <div className="absolute -top-4 -right-2 md:right-4 w-10 h-10 bg-gradient-to-br from-[#60a5fa] to-[#3b82f6] text-white font-bold rounded-full flex items-center justify-center shadow-lg z-20 group-hover:scale-125 transition-transform duration-300">3</div>
            <div className="glass-card w-full p-8 pt-10 rounded-3xl transition-all duration-300 group-hover:-translate-y-2 group-hover:shadow-[0_20px_40px_rgb(0,0,0,0.08)]">
              <div className="w-20 h-20 rounded-full bg-surface text-primary flex items-center justify-center mb-6 mx-auto shadow-inner border-4 border-surface-container relative overflow-hidden group-hover:border-primary-fixed/50 transition-colors duration-300">
                <div className="absolute inset-0 bg-primary/10 scale-0 group-hover:scale-100 transition-transform duration-500 rounded-full"></div>
                <span className="material-symbols-outlined text-3xl relative z-10">redeem</span>
              </div>
              <h3 className="text-headline-sm font-headline-sm text-on-surface mb-3">Dapatkan Reward</h3>
              <p className="text-body-sm font-body-sm text-on-surface-variant leading-relaxed">Kumpulkan koin dari setiap setoran dan tukarkan dengan berbagai hadiah menarik.</p>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
};

export default HowItWorks;
