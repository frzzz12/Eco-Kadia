import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import DashboardLayout from '../components/DashboardLayout';

const FEATURED = {
  title: "Panduan Lengkap Membuat Kompos di Rumah",
  desc: "Pelajari cara mudah mengolah sisa makanan organik menjadi pupuk yang subur untuk tanaman Anda. Langkah demi langkah untuk pemula.",
  tag: "Artikel Unggulan",
  time: "5 min baca",
  img: "https://lh3.googleusercontent.com/aida-public/AB6AXuA4354qjfwdh3Yx3Rw1pbYZILF6QeFbmTyiGVITDOiyFyf7IXHKnRag8bC39esHUuQP3Wz8JC8by-ads01lp_yifs8azrLCW59G06My0uvyvxkPRazFW85S0uUPGS6EOEosdaMJ8E0KrBSBHdKKaL9am1lc5dZbCq6ch2nkV0UU3kry5s_ClpYauCSfvy7P8Bmrk_Ijg3sgawVW0SiuXRUqaa7vbquc6G_lqHcqEAGjcNZCTjNyrypApvw4oEd4H9TqaMU3kAlnus0"
};

const ARTICLES = [
  {
    id: 1,
    title: "Cara Memilah Sampah Plastik yang Benar",
    desc: "Tidak semua plastik sama. Panduan ringkas ini membantu Anda mengidentifikasi jenis plastik dan cara memilahnya sebelum disetor.",
    tag: "Beginner Guide",
    tagColor: "bg-secondary-container/90 text-on-secondary-container",
    date: "12 Okt 2023",
    time: "3 min",
    img: "https://lh3.googleusercontent.com/aida-public/AB6AXuDqT_kB1QpX3A5-t2ow3qpcVYsAuHIgqx9MhnpfJ6-ZXeNib1k2OgRjYcwPK4BPuZ8IWKHRYBCEn9p3qrV4bd0UAf9mvgc8rxp7BoNvBrB1vKow8-fPt3yvYolGuap0WRLXC4P4htoQ1GnIa2m7onOgXc7rysb4sMcC71f8hq6ZI_AwSAXWv532FPT4qv7Xp4UGlvx1OdIFrviLQHgIJTpFKI_zJt-BU6WZjX9baKRIiigTSlm_6puhWCRJ3XXP2k_Qxvcc5UFgWSY",
    span: 1
  },
  {
    id: 2,
    title: "5 Langkah Memulai Gaya Hidup Zero Waste",
    desc: "Kurangi produksi sampah harian Anda dengan perubahan kecil. Dari membawa tas belanja hingga menghindari plastik sekali pakai.",
    tag: "Sustainability Tips",
    tagColor: "bg-tertiary-container/90 text-on-tertiary-container",
    date: "10 Okt 2023",
    time: "4 min",
    img: "https://lh3.googleusercontent.com/aida-public/AB6AXuD3uiFxclzlEt91YsXqjr--hlYQ0kZ8AEgU3s90hxq6lfkzowv6lLQof528cYO7kG3qVuI8nxcpd9YbkSgHqdoTtBzU7XBXUBGdQIqkivHWV8APr04FXwItdI0TeFaLlyCQV5_8Qyjts7Iu4-FVw5ue20E0b2gTaJRtR5IMZuROElRwGrUw1cfdJ3az7EgCCkFzBt3z45DM1u5dnIFJgPqSQD02Cg1WO430ZurEtRDDB6tWqvqKhw3tb9W1ZMjDDD-a8gGzpKoVpKQ",
    span: 1
  },
  {
    id: 3,
    title: "Warga Kadia Berhasil Mengumpulkan 1 Ton Sampah Plastik",
    desc: "Pencapaian luar biasa dari program bank sampah lingkungan bulan ini. Lihat bagaimana kontribusi Anda membuat perubahan nyata.",
    tag: "Local News",
    tagColor: "bg-primary/90 text-white",
    date: "08 Okt 2023",
    time: "2 min",
    img: "https://lh3.googleusercontent.com/aida-public/AB6AXuAewU3ohvfWNY1b-MVhfYkm4LtAEF1SzTmclrBbxK9TuuHtUmoxdg-V6GVySq0wfAD0veJavY0eIWnzEqnbzOGWJ8mSmWZ8_VqTTuJJmX0JFsXjh-BOgWrHJeqJ-HjfoKcrJejZDhTy2MWwuKfWpY9HtAle3agQK38UMJT4uez1FmDMmOTAl3yj2Z0DJXgjRhsVG1TvGmT95jl1cv_nI0SwilVpN2HYwJHhE3S9MkDeXBh5Cy8Y9W5Wz3AcpmrLD2PMRkS0l70o9yA",
    span: 1
  },
  {
    id: 4,
    title: "E-Waste: Apa Itu dan Bagaimana Cara Mengelolanya?",
    desc: "Sampah elektronik mengandung bahan berbahaya jika tidak ditangani dengan benar. Pelajari titik pengumpulan aman di EcoKadia dan cara mendaur ulang gadget lama Anda dengan aman.",
    tag: "Beginner Guide",
    tagColor: "bg-secondary-container/90 text-on-secondary-container",
    date: "05 Okt 2023",
    time: "6 min",
    img: "https://lh3.googleusercontent.com/aida-public/AB6AXuANRPZxtGhQP-BwroIlMe6NfECFVpk15BXh1X2m04bakXxOqHjyfEKSnTWHqL1S2JS0iC9U1lgMlYAw0toxbn3plwSVHrougx7O_vpTLrOnjue9Mz7KBKjs0GZTymiKkVtShsgNTjhUiRS7F86-mFdyjV44BPOwiJBzm24n4bJlqgTyoOzLcsX39MSFTtaL5YWV6fpAbHTZr37jPo__MwZ8AiEo4oM3jxU8nYKd-T7Ob2eOiaPsvlk4YMGg5zifmDIwhTt3SNBLw3g",
    span: 1
  }
];

const CATEGORIES = ["Semua", "Beginner Guide", "Sustainability Tips", "Local News"];

const Edukasi = () => {
  const [activeCategory, setActiveCategory] = useState("Semua");

  const filteredArticles = ARTICLES.filter(
    article => activeCategory === "Semua" || article.tag === activeCategory
  );

  return (
    <DashboardLayout activePage="edukasi">
      <main className="flex-1 px-4 md:px-8 lg:px-12 py-24 md:py-28 pb-32 md:pb-16 w-full max-w-[1400px] mx-auto flex flex-col gap-8">
        
        {/* Search Bar */}
        <div className="relative group w-full mb-2">
          <span className="material-symbols-outlined absolute left-5 top-1/2 -translate-y-1/2 text-on-surface-variant group-focus-within:text-primary transition-colors text-[22px] pointer-events-none">search</span>
          <input 
            className="w-full bg-white border-2 border-outline-variant/40 hover:border-primary/50 focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 text-on-surface rounded-full py-4 pl-14 pr-6 text-[16px] font-bold transition-all shadow-[0_8px_30px_rgba(0,0,0,0.06)] placeholder:text-on-surface-variant/60" 
            placeholder="Cari artikel edukasi..." 
            type="text"
          />
        </div>

        {/* Hero Section: Featured Article */}
        <motion.section 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative rounded-3xl overflow-hidden shadow-[0_8px_30px_rgb(0,0,0,0.08)] bg-surface border border-outline-variant/30 group cursor-pointer"
        >
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent z-10"></div>
          <div 
            className="w-full h-[350px] md:h-[450px] bg-surface-container-highest bg-cover bg-center transition-transform duration-700 ease-out group-hover:scale-105" 
            style={{ backgroundImage: `url('${FEATURED.img}')` }}
          ></div>
          
          <div className="absolute bottom-0 left-0 p-6 md:p-10 w-full z-20 flex flex-col gap-4">
            <div className="flex items-center gap-3">
              <span className="bg-primary/90 backdrop-blur-md text-white px-4 py-1.5 rounded-full text-[12px] font-bold uppercase tracking-widest shadow-sm">
                {FEATURED.tag}
              </span>
              <span className="text-white/90 text-[13px] font-bold flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[16px]">schedule</span> 
                {FEATURED.time}
              </span>
            </div>
            <h2 className="text-white text-[32px] md:text-[48px] font-black leading-tight drop-shadow-lg max-w-3xl">
              {FEATURED.title}
            </h2>
            <p className="text-white/90 text-[16px] md:text-[18px] font-medium line-clamp-2 md:w-2/3 drop-shadow-md">
              {FEATURED.desc}
            </p>
            <button className="mt-2 w-max bg-white text-primary px-8 py-3.5 rounded-xl text-[15px] font-black hover:bg-surface-container-low active:scale-95 transition-all shadow-[0_4px_15px_rgb(0,0,0,0.2)] flex items-center gap-2 group/btn">
              Baca Sekarang 
              <span className="material-symbols-outlined text-[20px] group-hover/btn:translate-x-1 transition-transform">arrow_forward</span>
            </button>
          </div>
        </motion.section>

        {/* Category Filters */}
        <section className="flex overflow-x-auto pb-4 -mx-4 px-4 md:mx-0 md:px-0 gap-3 hide-scrollbar" style={{ scrollbarWidth: 'none' }}>
          {CATEGORIES.map(category => (
            <button 
              key={category}
              onClick={() => setActiveCategory(category)}
              className={`whitespace-nowrap px-6 py-2.5 rounded-full font-bold text-[14px] transition-all border ${
                activeCategory === category 
                  ? 'bg-primary text-white border-primary shadow-md' 
                  : 'bg-surface text-on-surface-variant hover:bg-surface-variant/50 border-outline-variant/40'
              }`}
            >
              {category}
            </button>
          ))}
        </section>

        {/* Article Grid */}
        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
          <AnimatePresence mode="popLayout">
            {filteredArticles.map((article, idx) => (
              <motion.article 
                key={article.id}
                layout
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.3, delay: idx * 0.05 }}
                className={`bg-white rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] overflow-hidden flex flex-col md:flex-row lg:flex-col hover:shadow-[0_15px_40px_rgba(0,107,44,0.12)] hover:-translate-y-1 transition-all duration-300 border border-outline-variant/20 group cursor-pointer ${
                  article.span === 2 ? 'md:col-span-2' : ''
                }`}
              >
                <div className={`overflow-hidden relative ${
                  article.span === 2 ? 'h-56 md:h-auto md:w-2/5 lg:w-full lg:h-56' : 'h-56'
                }`}>
                  <div className={`absolute top-4 left-4 z-10 backdrop-blur-md px-3 py-1.5 rounded-lg text-[12px] font-black uppercase tracking-wider shadow-md ${article.tagColor}`}>
                    {article.tag}
                  </div>
                  <img 
                    src={article.img} 
                    alt={article.title} 
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 ease-in-out" 
                  />
                </div>
                
                <div className="p-6 md:p-8 flex flex-col justify-center flex-1 bg-gradient-to-b from-white to-surface-container-lowest">
                  <div className="flex items-center gap-3 text-on-surface-variant/80 text-[13px] font-bold uppercase tracking-widest mb-3">
                    <span className="flex items-center gap-1.5">
                      <span className="material-symbols-outlined text-[16px]">calendar_today</span> 
                      {article.date}
                    </span>
                    <span className="w-1 h-1 rounded-full bg-outline-variant"></span>
                    <span className="flex items-center gap-1.5">
                      <span className="material-symbols-outlined text-[16px]">schedule</span> 
                      {article.time}
                    </span>
                  </div>
                  <h3 className={`font-black text-on-surface mb-3 group-hover:text-primary transition-colors leading-tight ${
                    article.span === 2 ? 'text-[24px] md:text-[28px]' : 'text-[22px] line-clamp-2'
                  }`}>
                    {article.title}
                  </h3>
                  <p className="text-[15px] font-medium text-on-surface-variant line-clamp-3 mb-6 flex-1 leading-relaxed">
                    {article.desc}
                  </p>
                  <div className="text-primary font-black text-[15px] flex items-center gap-1.5 group-hover:text-primary-container transition-colors mt-auto">
                    Baca Selengkapnya 
                    <span className="material-symbols-outlined text-[20px] group-hover:translate-x-1 transition-transform">arrow_right_alt</span>
                  </div>
                </div>
              </motion.article>
            ))}
          </AnimatePresence>
        </section>

        {/* Load More Button */}
        <div className="flex justify-center mt-4 mb-8">
          <button className="bg-white text-primary border-2 border-primary/20 px-8 py-3.5 rounded-2xl text-[15px] font-black hover:bg-primary hover:border-primary hover:text-white hover:shadow-lg active:scale-95 transition-all flex items-center gap-2 group">
            <span className="material-symbols-outlined group-hover:-rotate-180 transition-transform duration-500">refresh</span> 
            Muat Lebih Banyak
          </button>
        </div>

      </main>
    </DashboardLayout>
  );
};

export default Edukasi;
