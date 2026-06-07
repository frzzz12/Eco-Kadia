import { motion } from 'framer-motion';

const WasteCategories = () => {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.15 },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 30, scale: 0.95 },
    visible: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.5, ease: "easeOut" } },
  };

  return (
    <section className="py-24 px-margin-mobile md:px-margin-desktop bg-surface scroll-mt-20 md:scroll-mt-24" id="waste-categories">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-headline-md font-headline-md font-bold mb-4 text-gradient from-primary to-[#004d22]">Kategori Sampah</h2>
          <p className="text-body-md font-body-md text-on-surface-variant max-w-2xl mx-auto">Kami membantu mengelola berbagai jenis sampah untuk didaur ulang secara tepat dan bertanggung jawab.</p>
        </div>
        
        <motion.div 
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-50px" }}
        >
          {/* Category 1 */}
          <motion.div variants={itemVariants} className="group relative">
            <div className="absolute -inset-0.5 bg-gradient-to-r from-green-400 to-green-600 rounded-3xl blur opacity-0 group-hover:opacity-30 transition duration-500"></div>
            <div className="glass-card h-full p-8 rounded-3xl text-center group-hover:-translate-y-1 transition-transform duration-300">
              <div className="w-16 h-16 rounded-2xl bg-green-100 text-green-600 flex items-center justify-center mb-6 mx-auto group-hover:rotate-12 transition-transform duration-300">
                <span className="material-symbols-outlined text-3xl">compost</span>
              </div>
              <h3 className="text-headline-sm font-headline-sm text-on-surface mb-2">Sampah Organik</h3>
              <p className="text-body-sm font-body-sm text-on-surface-variant">Sisa makanan, dedaunan, dan limbah dapur.</p>
            </div>
          </motion.div>
          
          {/* Category 2 */}
          <motion.div variants={itemVariants} className="group relative">
            <div className="absolute -inset-0.5 bg-gradient-to-r from-blue-400 to-blue-600 rounded-3xl blur opacity-0 group-hover:opacity-30 transition duration-500"></div>
            <div className="glass-card h-full p-8 rounded-3xl text-center group-hover:-translate-y-1 transition-transform duration-300">
              <div className="w-16 h-16 rounded-2xl bg-blue-100 text-blue-600 flex items-center justify-center mb-6 mx-auto group-hover:-rotate-12 transition-transform duration-300">
                <span className="material-symbols-outlined text-3xl">category</span>
              </div>
              <h3 className="text-headline-sm font-headline-sm text-on-surface mb-2">Sampah Anorganik</h3>
              <p className="text-body-sm font-body-sm text-on-surface-variant">Plastik, kertas, logam, dan kaca.</p>
            </div>
          </motion.div>
          
          {/* Category 3 */}
          <motion.div variants={itemVariants} className="group relative">
            <div className="absolute -inset-0.5 bg-gradient-to-r from-red-400 to-red-600 rounded-3xl blur opacity-0 group-hover:opacity-30 transition duration-500"></div>
            <div className="glass-card h-full p-8 rounded-3xl text-center group-hover:-translate-y-1 transition-transform duration-300">
              <div className="w-16 h-16 rounded-2xl bg-red-100 text-red-600 flex items-center justify-center mb-6 mx-auto group-hover:rotate-12 transition-transform duration-300">
                <span className="material-symbols-outlined text-3xl">dangerous</span>
              </div>
              <h3 className="text-headline-sm font-headline-sm text-on-surface mb-2">Sampah B3</h3>
              <p className="text-body-sm font-body-sm text-on-surface-variant">Baterai, lampu, dan limbah bahan kimia berbahaya.</p>
            </div>
          </motion.div>
          
          {/* Category 4 */}
          <motion.div variants={itemVariants} className="group relative">
            <div className="absolute -inset-0.5 bg-gradient-to-r from-amber-400 to-amber-600 rounded-3xl blur opacity-0 group-hover:opacity-30 transition duration-500"></div>
            <div className="glass-card h-full p-8 rounded-3xl text-center group-hover:-translate-y-1 transition-transform duration-300">
              <div className="w-16 h-16 rounded-2xl bg-amber-100 text-amber-600 flex items-center justify-center mb-6 mx-auto group-hover:-rotate-12 transition-transform duration-300">
                <span className="material-symbols-outlined text-3xl">devices</span>
              </div>
              <h3 className="text-headline-sm font-headline-sm text-on-surface mb-2">Sampah Elektronik</h3>
              <p className="text-body-sm font-body-sm text-on-surface-variant">Perangkat elektronik bekas dan komponen kabel.</p>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
};

export default WasteCategories;
