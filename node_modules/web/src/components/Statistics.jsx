import { motion, useMotionValue, useTransform } from 'framer-motion';

// Tilt effect hook wrapper
const TiltCard = ({ children, className }) => {
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const rotateX = useTransform(y, [-100, 100], [10, -10]);
  const rotateY = useTransform(x, [-100, 100], [-10, 10]);

  function handleMouse(event) {
    const rect = event.currentTarget.getBoundingClientRect();
    const width = rect.width;
    const height = rect.height;
    const mouseX = event.clientX - rect.left;
    const mouseY = event.clientY - rect.top;
    const xPct = mouseX / width - 0.5;
    const yPct = mouseY / height - 0.5;
    x.set(xPct * 200);
    y.set(yPct * 200);
  }

  function handleMouseLeave() {
    x.set(0);
    y.set(0);
  }

  return (
    <motion.div
      style={{ rotateX, rotateY, perspective: 1000 }}
      onMouseMove={handleMouse}
      onMouseLeave={handleMouseLeave}
      whileHover={{ scale: 1.02 }}
      className={`relative rounded-3xl ${className}`}
    >
      {children}
    </motion.div>
  );
};

const Statistics = () => {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } },
  };

  return (
    <section className="py-2xl relative z-10" id="statistics">
      <div className="max-w-7xl mx-auto px-margin-mobile md:px-margin-desktop">
        <motion.div 
          className="grid grid-cols-1 md:grid-cols-3 gap-lg"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-50px" }}
        >
          {/* Stat 1 */}
          <motion.div variants={itemVariants}>
            <TiltCard className="glass-card p-xl text-center flex flex-col items-center group cursor-default">
              <div className="absolute inset-0 bg-gradient-to-br from-primary-fixed/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary-fixed to-[#34d399] flex items-center justify-center mb-md text-on-primary-fixed shadow-[0_0_20px_rgba(119,251,152,0.4)] group-hover:scale-110 transition-transform duration-300">
                <span className="material-symbols-outlined text-[32px]" style={{ fontVariationSettings: "'FILL' 1" }}>weight</span>
              </div>
              <h3 className="text-display-lg-mobile font-display-lg-mobile mb-2 text-gradient from-primary to-[#004d22] drop-shadow-sm">12.5</h3>
              <p className="text-label-md font-label-md text-on-surface-variant font-bold uppercase tracking-[0.1em]">Ton Sampah Dikelola</p>
            </TiltCard>
          </motion.div>
          
          {/* Stat 2 */}
          <motion.div variants={itemVariants}>
            <TiltCard className="glass-card p-xl text-center flex flex-col items-center group cursor-default">
              <div className="absolute inset-0 bg-gradient-to-br from-secondary-fixed/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-secondary-fixed to-[#fcd34d] flex items-center justify-center mb-md text-on-secondary-fixed shadow-[0_0_20px_rgba(212,232,208,0.4)] group-hover:scale-110 transition-transform duration-300">
                <span className="material-symbols-outlined text-[32px]" style={{ fontVariationSettings: "'FILL' 1" }}>group</span>
              </div>
              <h3 className="text-display-lg-mobile font-display-lg-mobile mb-2 text-gradient from-secondary to-[#3a4a3b] drop-shadow-sm">5,200</h3>
              <p className="text-label-md font-label-md text-on-surface-variant font-bold uppercase tracking-[0.1em]">Warga Aktif</p>
            </TiltCard>
          </motion.div>
          
          {/* Stat 3 */}
          <motion.div variants={itemVariants}>
            <TiltCard className="glass-card p-xl text-center flex flex-col items-center group cursor-default">
              <div className="absolute inset-0 bg-gradient-to-br from-tertiary-fixed/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-tertiary-fixed to-[#fb7185] flex items-center justify-center mb-md text-on-tertiary-fixed shadow-[0_0_20px_rgba(255,223,142,0.4)] group-hover:scale-110 transition-transform duration-300">
                <span className="material-symbols-outlined text-[32px]" style={{ fontVariationSettings: "'FILL' 1" }}>sync_alt</span>
              </div>
              <h3 className="text-display-lg-mobile font-display-lg-mobile mb-2 text-gradient from-tertiary to-[#544600] drop-shadow-sm">15,000</h3>
              <p className="text-label-md font-label-md text-on-surface-variant font-bold uppercase tracking-[0.1em]">Total Transaksi</p>
            </TiltCard>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
};

export default Statistics;
