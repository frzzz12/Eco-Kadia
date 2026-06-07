import { motion } from 'framer-motion';

const Testimonials = () => {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.2 },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, x: -30, rotate: -2 },
    visible: { opacity: 1, x: 0, rotate: 0, transition: { duration: 0.7, ease: "easeOut" } },
  };

  return (
    <section className="py-24 px-margin-mobile md:px-margin-desktop bg-surface-container-low relative overflow-hidden" id="testimonials">
      {/* Background Blobs */}
      <div className="absolute top-1/2 left-1/4 w-[800px] h-[800px] bg-secondary-fixed/30 rounded-[40%_60%_70%_30%] blur-[120px] pointer-events-none -translate-y-1/2 animate-float"></div>

      <div className="max-w-7xl mx-auto relative z-10">
        <div className="text-center mb-16">
          <h2 className="text-headline-md font-headline-md font-bold mb-4 text-gradient from-primary to-[#004d22]">Apa Kata Mereka</h2>
          <p className="text-body-md font-body-md text-on-surface-variant max-w-2xl mx-auto">Kisah sukses warga Kadia yang telah bergabung dengan EcoKadia.</p>
        </div>
        
        <motion.div 
          className="grid grid-cols-1 md:grid-cols-3 gap-8"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-50px" }}
        >
          {/* Testimonial 1 */}
          <motion.div variants={itemVariants} className="glass-card p-10 rounded-[2rem] hover:-translate-y-2 transition-transform duration-300">
            <span className="material-symbols-outlined absolute top-6 right-6 text-[80px] text-primary/10 -rotate-12 pointer-events-none">format_quote</span>
            <p className="text-body-md font-body-md text-on-surface-variant italic mb-8 relative z-10 leading-relaxed">"Sejak menggunakan EcoKadia, lingkungan rumah jadi lebih bersih dan saya bisa menukar poin dengan kebutuhan dapur. Sangat membantu!"</p>
            <div className="flex items-center gap-4 mt-auto">
              <div className="w-12 h-12 rounded-full bg-surface-container-high overflow-hidden border-2 border-primary-fixed p-1 shadow-sm">
                <img alt="Ibu Siti" className="w-full h-full object-cover rounded-full" src="https://lh3.googleusercontent.com/aida-public/AB6AXuD7wJBheB7C2KeSlyK4BGw5h6sGbmi4urtKNvHH9yfkjL8U-uj2cq3QcgkTXwsU4K4ayorPSQiR0pYLzj9D5-qYPlCvPupTF6beHukfk9DeoZyL2t7EPPNn295RhEHS0wptTqoRdvrGmuxFtOhDRoBuRCsg_geki_ejGhYFoaExFt8wOGJi4vGQZOKEEqCE0lgGWqvKUGywvjfBRUaJ9EsPmamHoYdr1zMIikbiv503WW8OF12hF92kYex9PPQAqguzz_2xCjKhGz4"/>
              </div>
              <div>
                <h4 className="text-label-md font-label-md font-bold text-on-surface">Ibu Siti</h4>
                <p className="text-label-sm text-primary tracking-wide">Warga Kelurahan Kadia</p>
              </div>
            </div>
          </motion.div>
          
          {/* Testimonial 2 */}
          <motion.div variants={itemVariants} className="glass-card p-10 rounded-[2rem] hover:-translate-y-2 transition-transform duration-300">
            <span className="material-symbols-outlined absolute top-6 right-6 text-[80px] text-primary/10 -rotate-12 pointer-events-none">format_quote</span>
            <p className="text-body-md font-body-md text-on-surface-variant italic mb-8 relative z-10 leading-relaxed">"Aplikasi yang sangat mudah digunakan. Petugas selalu tepat waktu mengambil sampah yang sudah dipilah. Anak-anak juga jadi rajin mengumpulkan botol plastik."</p>
            <div className="flex items-center gap-4 mt-auto">
              <div className="w-12 h-12 rounded-full bg-surface-container-high overflow-hidden border-2 border-primary-fixed p-1 shadow-sm">
                <img alt="Bapak Budi" className="w-full h-full object-cover rounded-full" src="https://lh3.googleusercontent.com/aida-public/AB6AXuDvPMFYcoQKA044uXHg9yX-zwFq7Ntem_KlyMh0RsXcbdZx7t93RMyD5Bv0FzjtCZWwURmxAHkp4xPJcQtdjiPu9kKCQHbWn-RTjhrCBJvbZy5rD9IZSWzJj6hZ6K0V6rNzf0emDTHBpMK_UuXpg3eV814kfrUHUXLh9ODkEPcGtIJU9TPWkQeyhNru3ISj5lB9RWMRwyWMVdZfIpgjpPE3RYDoozIj8qfeACLLVoU3jij2Vec7oQu_yucGk0xCSSXNqLFLRoUb0rE"/>
              </div>
              <div>
                <h4 className="text-label-md font-label-md font-bold text-on-surface">Bapak Budi</h4>
                <p className="text-label-sm text-primary tracking-wide">Ketua RT 03</p>
              </div>
            </div>
          </motion.div>
          
          {/* Testimonial 3 */}
          <motion.div variants={itemVariants} className="glass-card p-10 rounded-[2rem] hover:-translate-y-2 transition-transform duration-300">
            <span className="material-symbols-outlined absolute top-6 right-6 text-[80px] text-primary/10 -rotate-12 pointer-events-none">format_quote</span>
            <p className="text-body-md font-body-md text-on-surface-variant italic mb-8 relative z-10 leading-relaxed">"Sistem rewardnya bagus banget. Kami di Karang Taruna bisa kumpul dana tambahan dari hasil pilah sampah bersama."</p>
            <div className="flex items-center gap-4 mt-auto">
              <div className="w-12 h-12 rounded-full bg-surface-container-high overflow-hidden border-2 border-primary-fixed p-1 shadow-sm">
                <img alt="Rina" className="w-full h-full object-cover rounded-full" src="https://lh3.googleusercontent.com/aida-public/AB6AXuBBLlatWKHc94EdSksua7Fd1rLqeP0mfdsxcKbnluPeAdpkSCUMFIqqltyr72a6v8a3OJC7TiuSUxgcfXagoj1_vvRBTiVkgCUndojGWIwx69tmZp4MXw-XAyrLrvp9ghwG14rfwolBazH5GcGEcsvTCSXj_c0fxxT4wAm0ybbske5bqvZ4AAqP_xli6M5JS01XwJQJhzv1Ct7K78ROZsCGsGWvZfJyq9pFxlAdYWQ9AQfa86C7PmFWH5IRrW59PobeGWQ8WPektEU"/>
              </div>
              <div>
                <h4 className="text-label-md font-label-md font-bold text-on-surface">Rina</h4>
                <p className="text-label-sm text-primary tracking-wide">Anggota Karang Taruna</p>
              </div>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
};

export default Testimonials;
